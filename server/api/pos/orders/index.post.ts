import { inArray } from 'drizzle-orm'
import type { BatchItem } from 'drizzle-orm/batch'
import { z } from 'zod'
import { useDB } from '~~/server/database'
import { orders, orderItems, menuItems } from '~~/server/database/schema'
import { requirePosUser } from '~~/server/utils/posAuth'
import { calculateTaxes } from '~~/server/utils/taxCalculation'
import { logOrderEvent, posActor } from '~~/server/utils/orderAudit'

// POS-created onsite orders. Placing an order = it's in the kitchen
// (status 'preparing'); payment happens later at tender. Totals and tax are
// computed server-side (authoritative) from the current menu — the client
// only sends item ids + quantities. See growdaddy-pos/docs/BUILD_CONTRACT.md.
//
// The orders CHECK constraint requires non-empty email/name/phone, so onsite
// orders carry sentinels. orderType is 'onsite' (the only non-online value the
// schema allows); the dine-in/takeout/phone distinction lives in the name.

const bodySchema = z.object({
  service: z.enum(['takeout', 'dinein', 'phone']).default('takeout'),
  tableLabel: z.string().max(40).optional(),
  tables: z.array(z.string().max(40)).max(20).optional(),
  guests: z.number().int().positive().max(99).optional(),
  customerName: z.string().max(120).optional(),
  phoneNumber: z.string().max(40).optional(),
  items: z.array(z.object({
    menuItemId: z.number().int(),
    quantity: z.number().int().positive().max(99),
    specialInstructions: z.string().max(500).optional()
  })).min(1)
})

const round2 = (n: number) => Math.round(n * 100) / 100

export default defineEventHandler(async (event) => {
  const { device, posUser } = await requirePosUser(event)

  const parsed = bodySchema.safeParse(await readBody(event))
  if (!parsed.success) {
    throw createError({ statusCode: 400, message: 'Invalid order: ' + parsed.error.issues[0]?.message })
  }
  const { service, tableLabel, customerName, phoneNumber, items } = parsed.data
  // Dine-in table labels: explicit `tables`, or the single `tableLabel`.
  const tables = parsed.data.tables?.length ? parsed.data.tables : (tableLabel ? [tableLabel] : [])

  const db = useDB()
  const ids = [...new Set(items.map(i => i.menuItemId))]
  const rows = await db.select().from(menuItems).where(inArray(menuItems.id, ids)).all()
  const byId = new Map(rows.map(r => [r.id, r]))

  for (const line of items) {
    const item = byId.get(line.menuItemId)
    if (!item) throw createError({ statusCode: 400, message: `Item ${line.menuItemId} not found` })
    if (item.hidden || !item.available) {
      throw createError({ statusCode: 409, message: `${item.name} is unavailable (86'd)` })
    }
  }

  // Server-authoritative pricing (no modifiers in v1 → unit price = base price).
  const cartForTax = items.map(l => ({
    menuItemId: l.menuItemId,
    unitPrice: byId.get(l.menuItemId)!.price,
    quantity: l.quantity
  }))
  const { taxLineItems, itemTaxes, totalTax } = await calculateTaxes(cartForTax)
  const subtotal = round2(cartForTax.reduce((s, l) => s + l.unitPrice * l.quantity, 0))
  const orderTotal = round2(subtotal + totalTax)

  const isDinein = tables.length > 0
  const name = customerName?.trim()
    || (isDinein ? `Table ${tables.join('+')}` : service === 'phone' ? 'Phone order' : 'Takeout')

  // NOTE: this local D1's valid_order CHECK predates the 'preparing'/'ready'
  // statuses (migration drift), so onsite orders open as 'pending' like online
  // ones. Kitchen state transitions land when the KDS/status flow does.
  const newOrder = await db.insert(orders).values({
    status: 'pending',
    orderTotal,
    originalAmount: subtotal,
    taxAmount: totalTax,
    taxDetails: JSON.stringify(taxLineItems),
    orderType: 'onsite',
    email: 'onsite@pos.local',
    name,
    phoneNumber: phoneNumber?.trim() || 'onsite',
    tables: isDinein ? JSON.stringify(tables) : null,
    guests: isDinein ? (parsed.data.guests ?? 2) : null,
    viewed: true
  }).returning().get()

  const itemInserts = items.map((line) => {
    const item = byId.get(line.menuItemId)!
    const detail = itemTaxes.get(line.menuItemId)
    return db.insert(orderItems).values({
      orderId: newOrder.id,
      menuItemId: item.id,
      image: item.image,
      quantity: line.quantity,
      price: item.price,
      unitPrice: item.price,
      specialInstructions: line.specialInstructions?.trim() || null,
      taxDetails: detail ? JSON.stringify(detail) : null
    }) as BatchItem<'sqlite'>
  })
  await db.batch(itemInserts as [BatchItem<'sqlite'>, ...BatchItem<'sqlite'>[]])

  // Audit: the order enters the kitchen the moment it's placed on the POS.
  await logOrderEvent(db, newOrder.id, posActor(device, posUser), 'placed', {
    detail: {
      service,
      name,
      items: items.map(l => ({ menuItemId: l.menuItemId, name: byId.get(l.menuItemId)!.name, qty: l.quantity, price: byId.get(l.menuItemId)!.price }))
    },
    amount: orderTotal
  })

  return {
    id: newOrder.id,
    displayId: newOrder.displayOrderId ?? `#${newOrder.id}`,
    status: newOrder.status,
    total: orderTotal
  }
})
