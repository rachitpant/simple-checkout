import { eq, inArray } from 'drizzle-orm'
import type { BatchItem } from 'drizzle-orm/batch'
import { z } from 'zod'
import { useDB } from '~~/server/database'
import { orders, orderItems, menuItems, orderEvents } from '~~/server/database/schema'
import { requirePosUser } from '~~/server/utils/posAuth'
import { calculateTaxes } from '~~/server/utils/taxCalculation'

// Edit a placed order (POS edit mode → Send to kitchen): change items,
// quantities, notes, and dine-in tables. The item set is diffed against what's
// stored so original lines keep their identity, add-ons are stamped with
// added_at, and every change is recorded on the order_events audit trail. Totals
// recompute server-side (preserving any coupon / service charge / tip) and the
// order re-opens as 'pending'. Gated on `editPlaced`. A POS add-on to an
// already-paid online order raises the total above what was collected, surfacing
// a balance due that the tender screen then collects.
const bodySchema = z.object({
  items: z.array(z.object({
    menuItemId: z.number().int(),
    quantity: z.number().int().positive().max(99),
    specialInstructions: z.string().max(500).optional()
  })).min(1),
  tables: z.array(z.string().max(40)).max(20).default([])
})

const round2 = (n: number) => Math.round(n * 100) / 100

export default defineEventHandler(async (event) => {
  const { device, posUser } = await requirePosUser(event)
  let perms: Record<string, boolean> = {}
  try {
    perms = JSON.parse(posUser.permissions)
  }
  catch { /* empty */ }
  if (posUser.role !== 'admin' && !perms.editPlaced) {
    throw createError({ statusCode: 403, message: 'You need the edit-orders permission.' })
  }

  const id = parseInt(event.context.params!.id ?? '', 10)
  if (!Number.isFinite(id)) throw createError({ statusCode: 400, message: 'Bad order id' })

  const parsed = bodySchema.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 400, message: 'Invalid edit: ' + parsed.error.issues[0]?.message })
  const { items, tables } = parsed.data

  const db = useDB()
  const order = await db.select().from(orders).where(eq(orders.id, id)).get()
  if (!order) throw createError({ statusCode: 404, message: 'Order not found' })
  if (order.status === 'completed') {
    throw createError({ statusCode: 409, message: 'Completed orders can no longer be edited' })
  }

  // Current lines, to diff against the incoming set.
  const existing = await db.select().from(orderItems).where(eq(orderItems.orderId, id)).all()
  const existingByItem = new Map(existing.map(r => [r.menuItemId, r]))
  const incomingByItem = new Map(items.map(l => [l.menuItemId, l]))

  // Resolve names/prices for both incoming and removed items (order_items store
  // no name, so removals need the menu row for a readable audit entry).
  const allIds = [...new Set([...items.map(i => i.menuItemId), ...existing.map(e => e.menuItemId)])]
  const rows = await db.select().from(menuItems).where(inArray(menuItems.id, allIds)).all()
  const byId = new Map(rows.map(r => [r.id, r]))
  for (const line of items) {
    const item = byId.get(line.menuItemId)
    if (!item) throw createError({ statusCode: 400, message: `Item ${line.menuItemId} not found` })
    if (item.hidden || !item.available) throw createError({ statusCode: 409, message: `${item.name} is unavailable (86'd)` })
  }

  // Authoritative tax for the whole current cart. pay.post.ts re-confirms this
  // right before collecting, so it doubles as the ticket's live estimate.
  const cartForTax = items.map(l => ({ menuItemId: l.menuItemId, unitPrice: byId.get(l.menuItemId)!.price, quantity: l.quantity }))
  const { taxLineItems, itemTaxes, totalTax } = await calculateTaxes(cartForTax)
  const subtotal = round2(cartForTax.reduce((s, l) => s + l.unitPrice * l.quantity, 0))
  const couponDiscount = order.couponDiscountAmount ?? 0
  // Preserve service charge + tip (e.g. from online checkout) and the coupon so
  // editing items never silently drops them from the total.
  const isOnline = order.orderType === 'online'
  const preservedExtras = round2((order.serviceChargeAmount ?? 0) + (order.serviceChargeTaxAmount ?? 0)
    + (order.tipAmount ?? 0) + (order.tipTaxAmount ?? 0))
  const orderTotal = round2(subtotal - couponDiscount + totalTax + preservedExtras)
  const name = isOnline ? order.name : (tables.length ? `Table ${tables.join('+')}` : 'Takeout')
  // Snapshot the amount already collected (the online charge) the first time a
  // paid order is edited, so the growing total surfaces a real balance due.
  const wasPaid = isOnline || order.amountCollected != null
  const amountCollected = (wasPaid && order.amountCollected == null) ? order.orderTotal : order.amountCollected

  // ── Diff the item set: keep unchanged lines, bump changed quantities, insert
  // new lines stamped with added_at, delete removed ones. Collect the deltas for
  // the audit trail as we go. ────────────────────────────────────────────────
  const now = new Date()
  const ops: BatchItem<'sqlite'>[] = []
  const added: { menuItemId: number, name: string, qty: number, price: number }[] = []
  const removed: { menuItemId: number, name: string, qty: number }[] = []
  const changed: { menuItemId: number, name: string, from: number, to: number }[] = []

  for (const line of items) {
    const item = byId.get(line.menuItemId)!
    const detail = itemTaxes.get(line.menuItemId)
    const notes = line.specialInstructions?.trim() || null
    const prev = existingByItem.get(line.menuItemId)
    if (!prev) {
      ops.push(db.insert(orderItems).values({
        orderId: id, menuItemId: item.id, image: item.image, quantity: line.quantity,
        price: item.price, unitPrice: item.price, specialInstructions: notes,
        taxDetails: detail ? JSON.stringify(detail) : null, addedAt: now
      }) as BatchItem<'sqlite'>)
      added.push({ menuItemId: item.id, name: item.name, qty: line.quantity, price: item.price })
    }
    else {
      const qtyChanged = prev.quantity !== line.quantity
      const notesChanged = (prev.specialInstructions ?? null) !== notes
      if (qtyChanged || notesChanged) {
        ops.push(db.update(orderItems).set({
          quantity: line.quantity, specialInstructions: notes,
          ...(qtyChanged ? { taxDetails: detail ? JSON.stringify(detail) : null } : {}),
          updatedAt: now
        }).where(eq(orderItems.id, prev.id)) as BatchItem<'sqlite'>)
        if (qtyChanged) changed.push({ menuItemId: item.id, name: item.name, from: prev.quantity, to: line.quantity })
      }
    }
  }
  for (const prev of existing) {
    if (!incomingByItem.has(prev.menuItemId)) {
      ops.push(db.delete(orderItems).where(eq(orderItems.id, prev.id)) as BatchItem<'sqlite'>)
      removed.push({ menuItemId: prev.menuItemId, name: byId.get(prev.menuItemId)?.name ?? `Item ${prev.menuItemId}`, qty: prev.quantity })
    }
  }

  // Append audit events for whatever actually changed. actor_name is snapshotted
  // so the trail survives this pos_user later being deactivated/deleted.
  const roleLabel = posUser.role === 'admin' ? 'Admin' : posUser.role.charAt(0).toUpperCase() + posUser.role.slice(1)
  const actor = { actorType: 'pos_user' as const, actorId: posUser.id, actorName: `${posUser.displayName} · ${roleLabel}`, deviceId: device.id }
  if (added.length) ops.push(db.insert(orderEvents).values({
    orderId: id, ...actor, action: 'items_added',
    detail: JSON.stringify({ items: added }), amount: round2(added.reduce((s, a) => s + a.price * a.qty, 0))
  }) as BatchItem<'sqlite'>)
  if (removed.length) ops.push(db.insert(orderEvents).values({
    orderId: id, ...actor, action: 'items_removed',
    detail: JSON.stringify({ items: removed })
  }) as BatchItem<'sqlite'>)
  if (changed.length) ops.push(db.insert(orderEvents).values({
    orderId: id, ...actor, action: 'qty_changed',
    detail: JSON.stringify({ items: changed })
  }) as BatchItem<'sqlite'>)

  if (ops.length) await db.batch(ops as [BatchItem<'sqlite'>, ...BatchItem<'sqlite'>[]])

  await db.update(orders).set({
    status: 'pending',
    orderTotal, originalAmount: subtotal, taxAmount: totalTax, taxDetails: JSON.stringify(taxLineItems),
    name,
    tables: isOnline ? order.tables : (tables.length ? JSON.stringify(tables) : null),
    amountCollected,
    isEdited: true, editedAt: new Date(), updatedAt: new Date()
  }).where(eq(orders.id, id)).run()

  return { id, displayId: order.displayOrderId ?? `#${id}`, total: orderTotal, tables, status: 'pending' }
})
