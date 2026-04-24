import { and, eq, gte, lte, ne } from 'drizzle-orm'
import { useDB } from '~~/server/database'
import { orders, restaurantSettings } from '~~/server/database/schema'
import { requireAdminSession } from '~~/server/utils/auth'

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)

  const query = getQuery(event)
  const year = parseInt(query.year as string) || new Date().getFullYear()

  const start = new Date(Date.UTC(year, 0, 1))
  const end = new Date(Date.UTC(year, 11, 31, 23, 59, 59, 999))

  const db = useDB()

  const [orderRows, settings] = await Promise.all([
    db.select({
      orderTotal: orders.orderTotal,
      originalAmount: orders.originalAmount,
      taxAmount: orders.taxAmount,
      tipTaxAmount: orders.tipTaxAmount,
      serviceChargeTaxAmount: orders.serviceChargeTaxAmount,
      tipAmount: orders.tipAmount,
      serviceChargeAmount: orders.serviceChargeAmount,
      createdAt: orders.createdAt
    })
      .from(orders)
      .where(
        and(
          gte(orders.createdAt, start),
          lte(orders.createdAt, end),
          ne(orders.status, 'cancelled')
        )
      ),
    db.select({ tipLabel: restaurantSettings.tipLabel })
      .from(restaurantSettings)
      .where(eq(restaurantSettings.id, 1))
      .get()
  ])

  const tipLabel = settings?.tipLabel || 'Gratuity'

  const monthData = Array.from({ length: 12 }, (_, i) => ({
    month: i + 1,
    label: new Date(year, i, 1).toLocaleString('en-US', { month: 'long' }),
    orders: 0,
    subtotal: 0,
    taxCollected: 0,
    serviceChargeTotal: 0,
    tipTotal: 0,
    revenue: 0
  }))

  for (const order of orderRows) {
    const ts = order.createdAt instanceof Date
      ? order.createdAt.getTime()
      : (order.createdAt as number) * 1000
    const monthIndex = new Date(ts).getUTCMonth()
    const subtotal = order.originalAmount ?? order.orderTotal
    const tax = (order.taxAmount ?? 0) + (order.tipTaxAmount ?? 0) + (order.serviceChargeTaxAmount ?? 0)

    monthData[monthIndex].orders++
    monthData[monthIndex].subtotal += subtotal
    monthData[monthIndex].taxCollected += tax
    monthData[monthIndex].serviceChargeTotal += order.serviceChargeAmount ?? 0
    monthData[monthIndex].tipTotal += order.tipAmount ?? 0
    monthData[monthIndex].revenue += order.orderTotal
  }

  for (const m of monthData) {
    m.subtotal = Math.round(m.subtotal * 100) / 100
    m.taxCollected = Math.round(m.taxCollected * 100) / 100
    m.serviceChargeTotal = Math.round(m.serviceChargeTotal * 100) / 100
    m.tipTotal = Math.round(m.tipTotal * 100) / 100
    m.revenue = Math.round(m.revenue * 100) / 100
  }

  const totals = monthData.reduce(
    (acc, m) => ({
      orders: acc.orders + m.orders,
      subtotal: Math.round((acc.subtotal + m.subtotal) * 100) / 100,
      taxCollected: Math.round((acc.taxCollected + m.taxCollected) * 100) / 100,
      serviceChargeTotal: Math.round((acc.serviceChargeTotal + m.serviceChargeTotal) * 100) / 100,
      tipTotal: Math.round((acc.tipTotal + m.tipTotal) * 100) / 100,
      revenue: Math.round((acc.revenue + m.revenue) * 100) / 100
    }),
    { orders: 0, subtotal: 0, taxCollected: 0, serviceChargeTotal: 0, tipTotal: 0, revenue: 0 }
  )

  return { data: { year, tipLabel, months: monthData, totals } }
})
