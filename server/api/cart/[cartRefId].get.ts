import { eq } from 'drizzle-orm'
import { useDB } from '~~/server/database'
import { pendingCarts } from '~~/server/database/schema'

export default defineEventHandler(async (event) => {
  const cartRefId = getRouterParam(event, 'cartRefId')

  if (!cartRefId) {
    throw createError({
      statusCode: 400,
      message: 'cartRefId is required',
    })
  }

  const db = useDB()
  const row = await db.select()
    .from(pendingCarts)
    .where(eq(pendingCarts.cartRefId, cartRefId))
    .get()

  if (!row) {
    throw createError({
      statusCode: 404,
      message: 'Cart not found',
    })
  }

  return {
    cartItems: JSON.parse(row.cartItems),
    lastUpdatedAt: row.lastUpdatedAt ? Math.floor(row.lastUpdatedAt.getTime() / 1000) : 0,
  }
})
