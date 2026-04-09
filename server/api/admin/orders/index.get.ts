import { TZDate } from '@date-fns/tz'
import { desc, gte, lte, and, eq, sql } from 'drizzle-orm'
import { useDB } from '~~/server/database'
import { orders, orderItems, restaurantSettings } from '~~/server/database/schema'
import { requireAdminSession } from '~~/server/utils/auth'

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)

  const db = useDB()
  const query = getQuery(event)

  // Get restaurant timezone
  const settings = await db.select({ timezone: restaurantSettings.timezone })
    .from(restaurantSettings)
    .where(eq(restaurantSettings.id, 1))
    .get()
  const tz = settings?.timezone ?? 'America/New_York'

  // Date range filtering
  const range = query.range as string | undefined

  let startDate: Date | undefined
  let endDate: Date | undefined

  if (range === 'today') {
    const now = new TZDate(new Date(), tz)
    startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
  }
  else if (range === 'week') {
    const now = new TZDate(new Date(), tz)
    const dayOfWeek = now.getDay()
    startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - dayOfWeek)
    endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
  }
  else if (range === 'month') {
    const now = new TZDate(new Date(), tz)
    startDate = new Date(now.getFullYear(), now.getMonth(), 1)
    endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
  }
  // 'all-time' or no range = no date filter

  try {
    const conditions = []
    if (startDate) conditions.push(gte(orders.createdAt, startDate))
    if (endDate) conditions.push(lte(orders.createdAt, endDate))

    // Filter by userId (for customer detail page)
    const userIdParam = query.userId as string | undefined
    if (userIdParam) {
      conditions.push(eq(orders.userId, parseInt(userIdParam)))
    }

    // Server-side status filter
    const statusParam = query.status as string | undefined
    if (statusParam && statusParam !== 'all') {
      conditions.push(eq(orders.status, statusParam))
    }

    // Server-side search filter
    const search = query.search as string | undefined
    if (search) {
      const searchLower = `%${search.toLowerCase()}%`
      conditions.push(
        sql`(lower(${orders.name}) LIKE ${searchLower} OR lower(${orders.email}) LIKE ${searchLower} OR ${orders.displayOrderId} LIKE ${searchLower} OR cast(${orders.id} as text) LIKE ${searchLower})`
      )
    }

    // Pagination
    const page = parseInt(query.page as string) || 1
    const limit = Math.min(parseInt(query.limit as string) || 50, 100)
    const offset = (page - 1) * limit

    // Get total count for pagination
    const countResult = await db
      .select({ count: sql<number>`count(*)` })
      .from(orders)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .get()
    const totalCount = countResult?.count ?? 0

    // Fetch orders with pagination
    const ordersResult = await db
      .select({
        id: orders.id,
        userId: orders.userId,
        status: orders.status,
        orderTotal: orders.orderTotal,
        originalAmount: orders.originalAmount,
        couponCode: orders.couponCode,
        couponDiscountAmount: orders.couponDiscountAmount,
        orderType: orders.orderType,
        pickupTime: orders.pickupTime,
        phoneNumber: orders.phoneNumber,
        email: orders.email,
        name: orders.name,
        paymentIntentId: orders.paymentIntentId,
        displayOrderId: orders.displayOrderId,
        errorMessage: orders.errorMessage,
        viewed: orders.viewed,
        taxAmount: orders.taxAmount,
        taxDetails: orders.taxDetails,
        createdAt: orders.createdAt,
        updatedAt: orders.updatedAt
      })
      .from(orders)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(orders.createdAt))
      .limit(limit)
      .offset(offset)
      .all()

    // Batch fetch all order items in one query (fixes N+1)
    let allItems: typeof orderItems.$inferSelect[] = []
    if (ordersResult.length > 0) {
      const orderIds = ordersResult.map(o => o.id)
      allItems = await db
        .select()
        .from(orderItems)
        .where(sql`${orderItems.orderId} IN (${sql.join(orderIds.map(id => sql`${id}`), sql`, `)})`)
        .all()
    }

    // Group items by orderId
    const itemsByOrderId = new Map<number, typeof allItems>()
    for (const item of allItems) {
      const existing = itemsByOrderId.get(item.orderId) || []
      existing.push(item)
      itemsByOrderId.set(item.orderId, existing)
    }

    const ordersWithItems = ordersResult.map(order => ({
      ...order,
      items: itemsByOrderId.get(order.id) || []
    }))

    return {
      data: ordersWithItems,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages: Math.ceil(totalCount / limit)
      }
    }
  }
  catch (error) {
    console.error('Error fetching orders:', error)
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to fetch orders'
    })
  }
})
