import { eq } from 'drizzle-orm'
import { useDB } from '~~/server/database'
import { orders } from '~~/server/database/schema'
import { requireAdminSession } from '~~/server/utils/auth'

const VALID_STATUSES = ['preparing', 'ready', 'completed'] as const

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)
  const db = useDB()

  const orderId = parseInt(getRouterParam(event, 'id') as string)
  if (!orderId) {
    throw createError({ statusCode: 400, message: 'Invalid order ID' })
  }

  const body = await readBody(event) || {}
  const status = body.status || 'completed'

  if (!VALID_STATUSES.includes(status)) {
    throw createError({ statusCode: 400, message: `Invalid status: ${status}` })
  }

  await db
    .update(orders)
    .set({ status, updatedAt: new Date() })
    .where(eq(orders.id, orderId))

  return { success: true, status }
})
