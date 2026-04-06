import { and, gte, lte, ne } from 'drizzle-orm'
import { useDB } from '~~/server/database'
import { orders } from '~~/server/database/schema'
import { requireAdminSession } from '~~/server/utils/auth'
import type { TaxReportCategory, TaxReportSummary } from '~~/types'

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
    orderTotal: orders.orderTotal,
    originalAmount: orders.originalAmount,
    taxAmount: orders.taxAmount,
    taxDetails: orders.taxDetails,
    couponDiscountAmount: orders.couponDiscountAmount
  })
    .from(orders)
    .where(
      and(
        gte(orders.createdAt, start),
        lte(orders.createdAt, end),
        ne(orders.status, 'cancelled')
      )
    )

  const categoryMap = new Map<number, TaxReportCategory>()
  let totalOrders = 0
  let totalSubtotal = 0
  let totalTaxCollected = 0
  let totalRevenue = 0

  for (const order of orderRows) {
    totalOrders++
    const subtotal = order.originalAmount ?? order.orderTotal
    const tax = order.taxAmount ?? 0
    totalSubtotal += subtotal
    totalTaxCollected += tax
    totalRevenue += order.orderTotal

    if (order.taxDetails) {
      try {
        const details = JSON.parse(order.taxDetails) as { categoryId: number, categoryName: string, rate: number, taxableAmount: number, taxAmount: number }[]
        for (const detail of details) {
          const existing = categoryMap.get(detail.categoryId)
          if (existing) {
            existing.totalTaxableAmount += detail.taxableAmount
            existing.totalTaxCollected += detail.taxAmount
            existing.orderCount++
          }
          else {
            categoryMap.set(detail.categoryId, {
              categoryId: detail.categoryId,
              categoryName: detail.categoryName,
              rate: detail.rate,
              totalTaxableAmount: detail.taxableAmount,
              totalTaxCollected: detail.taxAmount,
              orderCount: 1
            })
          }
        }
      }
      catch {
        // Skip orders with malformed taxDetails
      }
    }
  }

  // Round all amounts
  const categories = Array.from(categoryMap.values()).map(c => ({
    ...c,
    totalTaxableAmount: Math.round(c.totalTaxableAmount * 100) / 100,
    totalTaxCollected: Math.round(c.totalTaxCollected * 100) / 100
  }))

  const summary: TaxReportSummary = {
    startDate,
    endDate,
    totalOrders,
    totalSubtotal: Math.round(totalSubtotal * 100) / 100,
    totalTaxCollected: Math.round(totalTaxCollected * 100) / 100,
    totalRevenue: Math.round(totalRevenue * 100) / 100,
    categories
  }

  return { data: summary }
})
