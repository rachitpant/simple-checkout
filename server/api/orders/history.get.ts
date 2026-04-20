import { eq, desc } from 'drizzle-orm'
import { useDB } from '~~/server/database'
import { orders, orderItems, users } from '~~/server/database/schema'

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  const userEmail = session.user?.email

  if (!userEmail) {
    throw createError({ statusCode: 401, message: 'Not authenticated' })
  }

  const db = useDB()

  // Find user ID by email
  const user = await db.select({ id: users.id })
    .from(users)
    .where(eq(users.email, userEmail))
    .get()

  if (!user) {
    return { data: [] }
  }

  // Fetch orders for this user
  const userOrders = await db.select({
    id: orders.id,
    displayOrderId: orders.displayOrderId,
    status: orders.status,
    orderTotal: orders.orderTotal,
    originalAmount: orders.originalAmount,
    couponDiscountAmount: orders.couponDiscountAmount,
    taxAmount: orders.taxAmount,
    taxDetails: orders.taxDetails,
    tipAmount: orders.tipAmount,
    pickupTime: orders.pickupTime,
    createdAt: orders.createdAt
  })
    .from(orders)
    .where(eq(orders.userId, user.id))
    .orderBy(desc(orders.createdAt))
    .limit(50)
    .all()

  // Batch fetch items for all orders
  const orderIds = userOrders.map(o => o.id)
  let allItems: typeof orderItems.$inferSelect[] = []
  if (orderIds.length > 0) {
    const { sql } = await import('drizzle-orm')
    allItems = await db.select()
      .from(orderItems)
      .where(sql`${orderItems.orderId} IN (${sql.join(orderIds.map(id => sql`${id}`), sql`, `)})`)
      .all()
  }

  const itemsByOrderId = new Map<number, typeof allItems>()
  for (const item of allItems) {
    const existing = itemsByOrderId.get(item.orderId) || []
    existing.push(item)
    itemsByOrderId.set(item.orderId, existing)
  }

  const result = userOrders.map(order => ({
    ...order,
    taxDetails: order.taxDetails ? JSON.parse(order.taxDetails) : [],
    items: (itemsByOrderId.get(order.id) || []).map(item => ({
      id: item.id,
      menuItemId: item.menuItemId,
      image: item.image,
      quantity: item.quantity,
      price: item.price,
      specialInstructions: item.specialInstructions,
      selectedOptions: item.selectedOptions ? JSON.parse(item.selectedOptions) : []
    }))
  }))

  return { data: result }
})
