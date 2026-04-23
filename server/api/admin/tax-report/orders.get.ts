import { and, gte, lte, ne } from 'drizzle-orm'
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
  const orderRows = await db.select({
    id: orders.id,
    displayOrderId: orders.displayOrderId,
    createdAt: orders.createdAt,
    orderTotal: orders.orderTotal,
    originalAmount: orders.originalAmount,
    taxAmount: orders.taxAmount,
    taxDetails: orders.taxDetails,
    tipTaxAmount: orders.tipTaxAmount,
    tipTaxDetails: orders.tipTaxDetails,
    serviceChargeTaxAmount: orders.serviceChargeTaxAmount,
    serviceChargeTaxDetails: orders.serviceChargeTaxDetails,
    couponDiscountAmount: orders.couponDiscountAmount,
    status: orders.status
  })
    .from(orders)
    .where(
      and(
        gte(orders.createdAt, start),
        lte(orders.createdAt, end),
        ne(orders.status, 'cancelled')
      )
    )
    .orderBy(orders.createdAt)

  const data = orderRows.map(order => ({
    id: order.id,
    displayOrderId: order.displayOrderId,
    createdAt: order.createdAt,
    status: order.status,
    subtotal: order.originalAmount ?? order.orderTotal,
    couponDiscount: order.couponDiscountAmount ?? 0,
    taxAmount: (order.taxAmount ?? 0) + (order.tipTaxAmount ?? 0) + (order.serviceChargeTaxAmount ?? 0),
    orderTotal: order.orderTotal,
    taxDetails: order.taxDetails ? JSON.parse(order.taxDetails) : [],
    tipTaxDetails: order.tipTaxDetails ? JSON.parse(order.tipTaxDetails) : [],
    serviceChargeTaxDetails: order.serviceChargeTaxDetails ? JSON.parse(order.serviceChargeTaxDetails) : []
  }))

  return { data }
})
