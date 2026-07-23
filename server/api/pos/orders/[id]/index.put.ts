import { eq, inArray } from 'drizzle-orm'
import type { BatchItem } from 'drizzle-orm/batch'
import { z } from 'zod'
import { useDB } from '~~/server/database'
import { orders, orderItems, menuItems } from '~~/server/database/schema'
import { requirePosUser } from '~~/server/utils/posAuth'
import { calculateTaxes } from '~~/server/utils/taxCalculation'

// Edit a placed onsite order (POS edit mode → Send to kitchen): change items,
// quantities, notes, and dine-in tables. Totals recompute server-side and the
// order re-opens as 'pending'. Gated on `editPlaced`. Online-order edits (which
// need Stripe refund handling) aren't supported here yet.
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
  const { posUser } = await requirePosUser(event)
  let perms: Record<string, boolean> = {}
  try { perms = JSON.parse(posUser.permissions) } catch { /* empty */ }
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
  if (order.orderType !== 'onsite') {
    throw createError({ statusCode: 409, message: "Online order edits aren't supported on the POS yet" })
  }
  if (order.status === 'completed') {
    throw createError({ statusCode: 409, message: 'Paid orders can no longer be edited' })
  }

  const ids = [...new Set(items.map(i => i.menuItemId))]
  const rows = await db.select().from(menuItems).where(inArray(menuItems.id, ids)).all()
  const byId = new Map(rows.map(r => [r.id, r]))
  for (const line of items) {
    const item = byId.get(line.menuItemId)
    if (!item) throw createError({ statusCode: 400, message: `Item ${line.menuItemId} not found` })
    if (item.hidden || !item.available) throw createError({ statusCode: 409, message: `${item.name} is unavailable (86'd)` })
  }

  const cartForTax = items.map(l => ({ menuItemId: l.menuItemId, unitPrice: byId.get(l.menuItemId)!.price, quantity: l.quantity }))
  const { taxLineItems, itemTaxes, totalTax } = await calculateTaxes(cartForTax)
  const subtotal = round2(cartForTax.reduce((s, l) => s + l.unitPrice * l.quantity, 0))
  const orderTotal = round2(subtotal + totalTax)
  const name = tables.length ? `Table ${tables.join('+')}` : 'Takeout'

  await db.delete(orderItems).where(eq(orderItems.orderId, id)).run()
  const inserts = items.map((line) => {
    const item = byId.get(line.menuItemId)!
    const detail = itemTaxes.get(line.menuItemId)
    return db.insert(orderItems).values({
      orderId: id, menuItemId: item.id, image: item.image, quantity: line.quantity,
      price: item.price, unitPrice: item.price,
      specialInstructions: line.specialInstructions?.trim() || null,
      taxDetails: detail ? JSON.stringify(detail) : null
    }) as BatchItem<'sqlite'>
  })
  await db.batch(inserts as [BatchItem<'sqlite'>, ...BatchItem<'sqlite'>[]])

  await db.update(orders).set({
    status: 'pending',
    orderTotal, originalAmount: subtotal, taxAmount: totalTax, taxDetails: JSON.stringify(taxLineItems),
    name, tables: tables.length ? JSON.stringify(tables) : null,
    isEdited: true, editedAt: new Date(), updatedAt: new Date()
  }).where(eq(orders.id, id)).run()

  return { id, displayId: order.displayOrderId ?? `#${id}`, total: orderTotal, tables, status: 'pending' }
})
