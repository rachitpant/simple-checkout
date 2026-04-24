import { and, gte, lte, ne, sql, or } from 'drizzle-orm'
import { useDB } from '~~/server/database'
import { orders } from '~~/server/database/schema'
import { requireAdminSession } from '~~/server/utils/auth'

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)

  const query = getQuery(event)
  const startDate = query.startDate as string
  const endDate = query.endDate as string

  if (!startDate || !endDate) {
    throw createError({ statusCode: 400, message: 'startDate and endDate are required' })
  }

  const start = new Date(startDate)
  const end = new Date(endDate)
  end.setUTCHours(23, 59, 59, 999)

  const db = useDB()

  const stats = await db.select({
    totalOrders: sql<number>`count(*)`,
    ordersWithTips: sql<number>`sum(case when ${orders.tipAmount} > 0 then 1 else 0 end)`,
    ordersWithServiceCharge: sql<number>`sum(case when ${orders.serviceChargeAmount} > 0 then 1 else 0 end)`,
    totalTips: sql<number>`coalesce(sum(${orders.tipAmount}), 0)`,
    totalServiceCharges: sql<number>`coalesce(sum(${orders.serviceChargeAmount}), 0)`,
    totalRevenue: sql<number>`coalesce(sum(${orders.orderTotal}), 0)`
  })
    .from(orders)
    .where(
      and(
        gte(orders.createdAt, start),
        lte(orders.createdAt, end),
        ne(orders.status, 'cancelled')
      )
    )
    .get()

  const ordersWithGratuity = await db.select({
    id: orders.id,
    displayOrderId: orders.displayOrderId,
    createdAt: orders.createdAt,
    orderTotal: orders.orderTotal,
    tipAmount: orders.tipAmount,
    serviceChargeAmount: orders.serviceChargeAmount,
    name: orders.name
  })
    .from(orders)
    .where(
      and(
        gte(orders.createdAt, start),
        lte(orders.createdAt, end),
        ne(orders.status, 'cancelled'),
        or(
          sql`${orders.tipAmount} > 0`,
          sql`${orders.serviceChargeAmount} > 0`
        )
      )
    )
    .orderBy(orders.createdAt)
    .all()

  return {
    data: {
      totalOrders: stats?.totalOrders ?? 0,
      ordersWithTips: stats?.ordersWithTips ?? 0,
      ordersWithServiceCharge: stats?.ordersWithServiceCharge ?? 0,
      totalTips: Math.round((stats?.totalTips ?? 0) * 100) / 100,
      totalServiceCharges: Math.round((stats?.totalServiceCharges ?? 0) * 100) / 100,
      totalRevenue: Math.round((stats?.totalRevenue ?? 0) * 100) / 100,
      orders: ordersWithGratuity.map(o => ({
        id: o.id,
        displayOrderId: o.displayOrderId,
        createdAt: o.createdAt,
        orderTotal: o.orderTotal,
        tipAmount: o.tipAmount ?? 0,
        serviceChargeAmount: o.serviceChargeAmount ?? 0,
        name: o.name
      }))
    }
  }
})
