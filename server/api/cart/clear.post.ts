import { eq } from 'drizzle-orm'
import { useDB } from '~~/server/database'
import { pendingCarts } from '~~/server/database/schema'

const CART_REF_COOKIE = 'store_cart_ref'
const CART_UPDATED_COOKIE = 'store_cart_updated'

export default defineEventHandler(async (event) => {
  const cartRefId = getCookie(event, CART_REF_COOKIE)

  if (cartRefId) {
    const db = useDB()
    await db.delete(pendingCarts)
      .where(eq(pendingCarts.cartRefId, cartRefId))
  }

  // Clear cookies
  setCookie(event, CART_REF_COOKIE, '', { maxAge: 0, path: '/' })
  setCookie(event, CART_UPDATED_COOKIE, '', { maxAge: 0, path: '/' })

  return { success: true }
})
