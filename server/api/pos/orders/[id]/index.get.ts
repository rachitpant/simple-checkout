import { eq } from 'drizzle-orm'
import { useDB } from '~~/server/database'
import { orders, orderItems, menuItems } from '~~/server/database/schema'
import { requirePosUser } from '~~/server/utils/posAuth'

// Single order detail for the POS order-view screen. Line names come from the
// current menu (order_items store only the id). See docs/BUILD_CONTRACT.md.
const round2 = (n: number) => Math.round(n * 100) / 100

export default defineEventHandler(async (event) => {
  await requirePosUser(event)
  const id = parseInt(event.context.params!.id ?? '', 10)
  if (!Number.isFinite(id)) throw createError({ statusCode: 400, message: 'Bad order id' })

  const db = useDB()
  const order = await db.select().from(orders).where(eq(orders.id, id)).get()
  if (!order) throw createError({ statusCode: 404, message: 'Order not found' })

  const rows = await db.select({
    id: orderItems.id,
    menuItemId: orderItems.menuItemId,
    quantity: orderItems.quantity,
    unitPrice: orderItems.price,
    specialInstructions: orderItems.specialInstructions,
    name: menuItems.name
  })
    .from(orderItems)
    .leftJoin(menuItems, eq(orderItems.menuItemId, menuItems.id))
    .where(eq(orderItems.orderId, id))
    .all()

  const isOnline = order.orderType === 'online'
  const tax = order.taxAmount ?? 0
  const tip = order.tipAmount ?? 0
  const subtotal = order.originalAmount ?? round2(order.orderTotal - tax - tip)
  const pickup = order.pickupTime
    ? new Date(order.pickupTime).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
    : null

  let tables: string[] = []
  try { tables = order.tables ? JSON.parse(order.tables) : [] } catch { tables = [] }
  const service = isOnline ? 'online' : (tables.length > 0 ? 'dinein' : 'takeout')
  const readyInMinutes = isOnline && order.pickupTime
    ? Math.max(0, Math.round((new Date(order.pickupTime).getTime() - Date.now()) / 60000))
    : null

  return {
    id: order.id,
    displayId: order.displayOrderId ?? `#${order.id}`,
    source: isOnline ? (pickup ? `Online · pickup ${pickup}` : 'Online') : (order.name || 'Onsite'),
    status: order.status,
    orderType: order.orderType,
    service,
    isOnline,
    tables,
    guests: order.guests ?? (tables.length > 0 ? 2 : 0),
    readyInMinutes,
    // Online orders are paid at web checkout; onsite orders are paid when completed.
    paidOnline: isOnline ? order.orderTotal : 0,
    paid: order.status === 'completed' || isOnline,
    subtotal,
    tax,
    tip,
    total: order.orderTotal,
    ageMinutes: Math.max(0, Math.round((Date.now() - new Date(order.createdAt).getTime()) / 60000)),
    items: rows.map(r => ({
      id: r.id,
      menuItemId: r.menuItemId,
      name: r.name ?? 'Item',
      quantity: r.quantity,
      unitPrice: r.unitPrice,
      lineTotal: round2(r.unitPrice * r.quantity),
      specialInstructions: r.specialInstructions
    }))
  }
})
