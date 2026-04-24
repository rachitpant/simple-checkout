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
    tipAmount: orders.tipAmount,
    tipTaxAmount: orders.tipTaxAmount,
    tipTaxDetails: orders.tipTaxDetails,
    serviceChargeAmount: orders.serviceChargeAmount,
    serviceChargeTaxAmount: orders.serviceChargeTaxAmount,
    serviceChargeTaxDetails: orders.serviceChargeTaxDetails,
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

  const categoryMap = new Map<string, TaxReportCategory>()
  let totalOrders = 0
  let totalSubtotal = 0
  let totalTaxCollected = 0
  let totalServiceCharges = 0
  let totalVoluntaryTips = 0
  let totalRevenue = 0

  type DetailRow = { categoryId: number, categoryName: string, rate: number, taxableAmount: number, taxAmount: number }

  function accumulateDetails(details: DetailRow[], suffix: string) {
    for (const detail of details) {
      const key = `${suffix}:${detail.categoryId}`
      const existing = categoryMap.get(key)
      const displayName = suffix ? `${detail.categoryName} (${suffix})` : detail.categoryName
      if (existing) {
        existing.totalTaxableAmount += detail.taxableAmount
        existing.totalTaxCollected += detail.taxAmount
        existing.orderCount++
      }
      else {
        categoryMap.set(key, {
          categoryId: detail.categoryId,
          categoryName: displayName,
          rate: detail.rate,
          totalTaxableAmount: detail.taxableAmount,
          totalTaxCollected: detail.taxAmount,
          orderCount: 1
        })
      }
    }
  }

  for (const order of orderRows) {
    totalOrders++
    const subtotal = order.originalAmount ?? order.orderTotal
    const tax = (order.taxAmount ?? 0) + (order.tipTaxAmount ?? 0) + (order.serviceChargeTaxAmount ?? 0)
    totalSubtotal += subtotal
    totalTaxCollected += tax
    totalServiceCharges += order.serviceChargeAmount ?? 0
    totalVoluntaryTips += order.tipAmount ?? 0
    totalRevenue += order.orderTotal

    try {
      if (order.taxDetails) accumulateDetails(JSON.parse(order.taxDetails), '')
    }
    catch { /* skip malformed */ }

    try {
      if (order.tipTaxDetails) accumulateDetails(JSON.parse(order.tipTaxDetails), 'on tip')
    }
    catch { /* skip malformed */ }

    try {
      if (order.serviceChargeTaxDetails) accumulateDetails(JSON.parse(order.serviceChargeTaxDetails), 'on service charge')
    }
    catch { /* skip malformed */ }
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
    totalServiceCharges: Math.round(totalServiceCharges * 100) / 100,
    totalVoluntaryTips: Math.round(totalVoluntaryTips * 100) / 100,
    totalRevenue: Math.round(totalRevenue * 100) / 100,
    categories
  }

  return { data: summary }
})
