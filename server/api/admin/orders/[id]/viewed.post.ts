import { eq } from 'drizzle-orm'
import { useDB } from '~~/server/database'
import { orders } from '~~/server/database/schema'
import { requireAdminSession } from '~~/server/utils/auth'

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)

  const id = parseInt(event.context.params!.id)
  if (isNaN(id)) {
    throw createError({ statusCode: 400, message: 'Invalid order ID' })
  }

  const db = useDB()
  await db.update(orders)
    .set({ viewed: true })
    .where(eq(orders.id, id))

  return { success: true }
})
