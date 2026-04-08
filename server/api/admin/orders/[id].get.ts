import { eq } from 'drizzle-orm'
import { useDB } from '~~/server/database'
import { orders, orderItems } from '~~/server/database/schema'
import { requireAdminSession } from '~~/server/utils/auth'

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)

  const id = parseInt(event.context.params!.id)
  if (isNaN(id)) {
    throw createError({ statusCode: 400, message: 'Invalid order ID' })
  }

  const db = useDB()

  const order = await db.select().from(orders).where(eq(orders.id, id)).get()
  if (!order) {
    throw createError({ statusCode: 404, message: 'Order not found' })
  }

  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, id)).all()

  return { data: { ...order, items } }
})
