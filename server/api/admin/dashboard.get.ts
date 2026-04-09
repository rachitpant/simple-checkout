import { desc, gte, lte, and, eq, sql } from 'drizzle-orm'
import { TZDate } from '@date-fns/tz'
import { useDB } from '~~/server/database'
import { orders, restaurantSettings } from '~~/server/database/schema'
import { requireAdminSession } from '~~/server/utils/auth'

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)

  const db = useDB()

  // Get restaurant timezone
  const settings = await db.select({ timezone: restaurantSettings.timezone })
    .from(restaurantSettings)
    .where(eq(restaurantSettings.id, 1))
    .get()
  const tz = settings?.timezone ?? 'America/New_York'

  const now = new TZDate(new Date(), tz)
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const todayEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
  const dayOfWeek = now.getDay()
  const weekStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - dayOfWeek)

  // --- Today's stats ---
  const todayStats = await db
    .select({
      orderCount: sql<number>`count(*)`,
      totalRevenue: sql<number>`coalesce(sum(${orders.orderTotal}), 0)`
    })
    .from(orders)
    .where(and(gte(orders.createdAt, todayStart), lte(orders.createdAt, todayEnd)))
    .get()

  // --- Orders by day of week (for chart) ---
  // Each day's count from week start to today
  const dailyCounts: number[] = []
  for (let d = 0; d <= dayOfWeek; d++) {
    const dayStart = new Date(weekStart.getFullYear(), weekStart.getMonth(), weekStart.getDate() + d)
    const dayEnd = new Date(weekStart.getFullYear(), weekStart.getMonth(), weekStart.getDate() + d + 1)

    const result = await db
      .select({ count: sql<number>`count(*)` })
      .from(orders)
      .where(and(gte(orders.createdAt, dayStart), lte(orders.createdAt, dayEnd)))
      .get()

    dailyCounts.push(result?.count ?? 0)
  }
  // Pad remaining days with 0
  while (dailyCounts.length < 7) {
    dailyCounts.push(0)
  }

  // --- Top customers this week ---
  const topCustomers = await db
    .select({
      name: orders.name,
      email: orders.email,
      totalSpent: sql<number>`sum(${orders.orderTotal})`,
      orderCount: sql<number>`count(*)`
    })
    .from(orders)
    .where(and(gte(orders.createdAt, weekStart), lte(orders.createdAt, todayEnd)))
    .groupBy(orders.email)
    .orderBy(sql`sum(${orders.orderTotal}) DESC`)
    .limit(5)
    .all()

  // --- Latest orders (last 50, no date filter) ---
  const latestOrders = await db
    .select({
      id: orders.id,
      displayOrderId: orders.displayOrderId,
      name: orders.name,
      email: orders.email,
      orderTotal: orders.orderTotal,
      status: orders.status,
      viewed: orders.viewed,
      createdAt: orders.createdAt
    })
    .from(orders)
    .orderBy(desc(orders.createdAt))
    .limit(50)
    .all()

  return {
    data: {
      today: {
        orderCount: todayStats?.orderCount ?? 0,
        totalRevenue: Math.round((todayStats?.totalRevenue ?? 0) * 100) / 100
      },
      weeklyOrdersByDay: dailyCounts,
      topCustomers: topCustomers.map(c => ({
        name: c.name,
        email: c.email,
        totalSpent: Math.round(c.totalSpent * 100) / 100,
        orderCount: c.orderCount
      })),
      latestOrders: latestOrders.map(o => ({
        id: o.id,
        displayOrderId: o.displayOrderId,
        name: o.name,
        email: o.email,
        orderTotal: o.orderTotal,
        status: o.status,
        viewed: o.viewed,
        createdAt: o.createdAt
      }))
    }
  }
})
