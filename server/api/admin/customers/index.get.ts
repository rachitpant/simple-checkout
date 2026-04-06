import { desc, sql } from 'drizzle-orm'
import { useDB } from '~~/server/database'
import { users, orders } from '~~/server/database/schema'
import { requireAdminSession } from '~~/server/utils/auth'

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)

  const db = useDB()

  // Fetch all registered users with order stats
  const customersResult = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      phone: users.phone,
      createdAt: users.createdAt
    })
    .from(users)
    .orderBy(desc(users.createdAt))
    .all()

  // Fetch order stats per registered user
  const orderStats = await db
    .select({
      userId: orders.userId,
      orderCount: sql<number>`count(*)`,
      totalSpent: sql<number>`coalesce(sum(${orders.orderTotal}), 0)`,
      lastOrderDate: sql<string>`max(${orders.createdAt})`
    })
    .from(orders)
    .where(sql`${orders.userId} is not null`)
    .groupBy(orders.userId)
    .all()

  const statsMap = new Map(orderStats.map(s => [s.userId, s]))

  const customers = customersResult.map(customer => {
    const stats = statsMap.get(customer.id)
    return {
      id: customer.id,
      name: customer.name || '',
      email: customer.email || '',
      phone: customer.phone || '',
      isGuest: false,
      joinDate: new Date(customer.createdAt).toISOString(),
      orderCount: stats?.orderCount ?? 0,
      totalSpent: stats?.totalSpent ?? 0,
      lastOrderDate: stats?.lastOrderDate ? new Date(stats.lastOrderDate).toISOString() : null
    }
  })

  // Fetch guest customers (orders without userId), grouped by email
  // Use the name from the most recent order for each email
  const guestStats = await db
    .select({
      email: orders.email,
      name: sql<string>`(SELECT o2.name FROM orders o2 WHERE o2.email = ${orders.email} AND o2.user_id IS NULL ORDER BY o2.created_at DESC LIMIT 1)`,
      orderCount: sql<number>`count(*)`,
      totalSpent: sql<number>`coalesce(sum(${orders.orderTotal}), 0)`,
      firstOrderDate: sql<string>`min(${orders.createdAt})`,
      lastOrderDate: sql<string>`max(${orders.createdAt})`
    })
    .from(orders)
    .where(sql`${orders.userId} is null AND ${orders.email} is not null`)
    .groupBy(orders.email)
    .all()

  const guests = guestStats.map((guest, idx) => ({
    id: `guest-${idx}`,
    name: guest.name || '',
    email: guest.email || '',
    phone: '',
    isGuest: true,
    joinDate: guest.firstOrderDate ? new Date(guest.firstOrderDate).toISOString() : '',
    orderCount: guest.orderCount,
    totalSpent: guest.totalSpent,
    lastOrderDate: guest.lastOrderDate ? new Date(guest.lastOrderDate).toISOString() : null
  }))

  return { data: [...customers, ...guests] }
})
