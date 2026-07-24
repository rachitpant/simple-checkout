import { and, gte, lt, asc, eq } from 'drizzle-orm'
import { TZDate } from '@date-fns/tz'
import { useDB } from '~~/server/database'
import { orderEvents, orders, restaurantSettings } from '~~/server/database/schema'
import { requireAdminSession } from '~~/server/utils/auth'

// Order audit trail for a single day, grouped by order. Reads the append-only
// order_events written by both the web admin and the POS (see orderAudit.ts), so
// staff can review who changed / paid / refunded which order on a given date.
const pad = (n: number) => String(n).padStart(2, '0')

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)
  const db = useDB()

  const settings = await db.select({ timezone: restaurantSettings.timezone })
    .from(restaurantSettings).where(eq(restaurantSettings.id, 1)).get()
  const tz = settings?.timezone ?? 'America/New_York'

  // Resolve the requested day (YYYY-MM-DD, restaurant-local); default to today.
  const q = getQuery(event)
  let y: number, m: number, d: number
  if (typeof q.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(q.date)) {
    const [yy, mm, dd] = q.date.split('-').map(Number)
    y = yy
    m = mm - 1
    d = dd
  }
  else {
    const now = new TZDate(new Date(), tz)
    y = now.getFullYear()
    m = now.getMonth()
    d = now.getDate()
  }
  const dayStart = new Date(y, m, d)
  const dayEnd = new Date(y, m, d + 1)

  const rows = await db.select({
    eventId: orderEvents.id,
    orderId: orderEvents.orderId,
    actorType: orderEvents.actorType,
    actorName: orderEvents.actorName,
    action: orderEvents.action,
    detail: orderEvents.detail,
    amount: orderEvents.amount,
    createdAt: orderEvents.createdAt,
    displayId: orders.displayOrderId,
    orderType: orders.orderType,
    customerName: orders.name,
    status: orders.status,
    orderTotal: orders.orderTotal
  })
    .from(orderEvents)
    .innerJoin(orders, eq(orderEvents.orderId, orders.id))
    .where(and(gte(orderEvents.createdAt, dayStart), lt(orderEvents.createdAt, dayEnd)))
    .orderBy(asc(orderEvents.orderId), asc(orderEvents.createdAt))
    .all()

  // Group into one entry per order, most recently active order first.
  const byOrder = new Map<number, {
    orderId: number
    displayId: string
    orderType: string
    customerName: string | null
    status: string
    orderTotal: number
    lastAt: number
    events: Array<{ id: number, actorType: string, actorName: string | null, action: string, detail: unknown, amount: number | null, at: number }>
  }>()

  for (const r of rows) {
    const at = new Date(r.createdAt).getTime()
    let g = byOrder.get(r.orderId)
    if (!g) {
      g = {
        orderId: r.orderId,
        displayId: r.displayId ?? `#${r.orderId}`,
        orderType: r.orderType,
        customerName: r.customerName,
        status: r.status,
        orderTotal: r.orderTotal,
        lastAt: at,
        events: []
      }
      byOrder.set(r.orderId, g)
    }
    let parsedDetail: unknown = null
    if (r.detail) {
      try {
        parsedDetail = JSON.parse(r.detail)
      }
      catch {
        parsedDetail = r.detail
      }
    }
    g.events.push({ id: r.eventId, actorType: r.actorType, actorName: r.actorName, action: r.action, detail: parsedDetail, amount: r.amount, at })
    g.lastAt = Math.max(g.lastAt, at)
  }

  const groups = [...byOrder.values()].sort((a, b) => b.lastAt - a.lastAt)

  return {
    date: `${y}-${pad(m + 1)}-${pad(d)}`,
    timezone: tz,
    orderCount: groups.length,
    eventCount: rows.length,
    orders: groups
  }
})
