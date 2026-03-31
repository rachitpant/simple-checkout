import { eq } from 'drizzle-orm'
import { useDB } from '~~/server/database'
import { pendingCarts } from '~~/server/database/schema'

const CART_REF_COOKIE = 'store_cart_ref'
const CART_UPDATED_COOKIE = 'store_cart_updated'
const COOKIE_MAX_AGE = 2 * 60 * 60 // 2 hours in seconds

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const cartItems = body?.cartItems

  if (!cartItems || !Array.isArray(cartItems)) {
    throw createError({
      statusCode: 400,
      message: 'cartItems array is required',
    })
  }

  let cartRefId = getCookie(event, CART_REF_COOKIE)
  const isNew = !cartRefId

  if (!cartRefId) {
    cartRefId = crypto.randomUUID()
  }

  const userId = await getUserSession(event)
    .then(session => session.user?.id ?? null)
    .catch(() => null)

  const now = new Date()
  const db = useDB()

  await db.insert(pendingCarts).values({
    cartRefId,
    userId,
    cartItems: JSON.stringify(cartItems),
    lastUpdatedAt: now,
  }).onConflictDoUpdate({
    target: pendingCarts.cartRefId,
    set: {
      cartItems: JSON.stringify(cartItems),
      lastUpdatedAt: now,
      ...(userId ? { userId } : {}),
    },
  })

  const lastUpdatedAt = Math.floor(now.getTime() / 1000)

  // Set cookies
  setCookie(event, CART_REF_COOKIE, cartRefId, {
    maxAge: COOKIE_MAX_AGE,
    path: '/',
    sameSite: 'lax',
  })
  setCookie(event, CART_UPDATED_COOKIE, String(lastUpdatedAt), {
    maxAge: COOKIE_MAX_AGE,
    path: '/',
    sameSite: 'lax',
  })

  return { cartRefId, lastUpdatedAt }
})
