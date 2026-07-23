import { and, eq, gte, inArray, ne } from 'drizzle-orm'
import { useDB } from '~~/server/database'
import { orders, orderItems, menuItems } from '~~/server/database/schema'
import { requirePosUser } from '~~/server/utils/posAuth'

// On-floor sales snapshot for today. Gated on the `reports` permission.
// "Paid today" = orders created since local midnight that are online (paid at
// web checkout) or onsite+completed (tendered on the POS). Net = item revenue
// (order total minus tax and tip).
const round2 = (n: number) => Math.round(n * 100) / 100

export default defineEventHandler(async (event) => {
  const { posUser } = await requirePosUser(event)
  let perms: Record<string, boolean> = {}
  try { perms = JSON.parse(posUser.permissions) } catch { /* empty */ }
  if (posUser.role !== 'admin' && !perms.reports) {
    throw createError({ statusCode: 403, message: 'You need the reports permission.' })
  }

  const start = new Date()
  start.setHours(0, 0, 0, 0)

  const db = useDB()
  const rows = await db.select().from(orders)
    .where(and(gte(orders.createdAt, start), ne(orders.status, 'cancelled')))
    .all()

  const paid = rows.filter(o => o.orderType === 'online' || o.status === 'completed')
  const net = (o: typeof paid[number]) => (o.orderTotal ?? 0) - (o.taxAmount ?? 0) - (o.tipAmount ?? 0)

  const netSales = round2(paid.reduce((s, o) => s + net(o), 0))
  const tips = round2(paid.reduce((s, o) => s + (o.tipAmount ?? 0), 0))
  const orderCount = paid.length
  const averageCheck = orderCount ? round2(netSales / orderCount) : 0

  // Sales by local hour (0–23).
  const byHour = new Array(24).fill(0)
  for (const o of paid) byHour[new Date(o.createdAt).getHours()] += net(o)
  const salesByHour = byHour.map((amount, hour) => ({ hour, amount: round2(amount) }))

  // Payments by method (online counts as card).
  const payMap = new Map<string, number>()
  for (const o of paid) {
    const method = o.orderType === 'online' ? 'card' : (o.paymentMethod || 'card')
    payMap.set(method, (payMap.get(method) ?? 0) + net(o))
  }
  const payments = [...payMap.entries()]
    .map(([method, amount]) => ({ method, amount: round2(amount) }))
    .sort((a, b) => b.amount - a.amount)

  // Top items by revenue.
  const ids = paid.map(o => o.id)
  let topItems: { name: string, count: number, revenue: number }[] = []
  if (ids.length > 0) {
    const lines = await db.select({
      name: menuItems.name,
      quantity: orderItems.quantity,
      price: orderItems.price
    })
      .from(orderItems)
      .leftJoin(menuItems, eq(orderItems.menuItemId, menuItems.id))
      .where(inArray(orderItems.orderId, ids))
      .all()
    const agg = new Map<string, { count: number, revenue: number }>()
    for (const r of lines) {
      const name = r.name ?? 'Item'
      const cur = agg.get(name) ?? { count: 0, revenue: 0 }
      cur.count += r.quantity
      cur.revenue += r.price * r.quantity
      agg.set(name, cur)
    }
    topItems = [...agg.entries()]
      .map(([name, v]) => ({ name, count: v.count, revenue: round2(v.revenue) }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 6)
  }

  return { netSales, orders: orderCount, averageCheck, tips, salesByHour, payments, topItems }
})
