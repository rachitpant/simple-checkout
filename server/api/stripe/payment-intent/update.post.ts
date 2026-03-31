import Stripe from 'stripe'
import { eq } from 'drizzle-orm'
import { calculateCouponDiscount } from '~~/server/utils/couponUtils'
import { useDB } from '~~/server/database'
import { pendingCarts } from '~~/server/database/schema'
import { getValidatedCartFromDb } from '~~/server/utils/cartUtils'

const config = useRuntimeConfig()
const stripe = new Stripe(config.stripeSecretKey, {
  apiVersion: '2025-06-30.basil'
})

const CART_PAYMENT_INTENT_COOKIE_NAME = 'store_payment_intent'
const CART_COUPON_CODE_COOKIE_NAME = 'store_cart_coupon_code'

export default defineEventHandler(async (event) => {
  const body = await readBody(event) || {}
  const pickupTime = body.pickupTime || ''
  const couponCode = getCookie(event, CART_COUPON_CODE_COOKIE_NAME)

  if (getHeader(event, 'referer')?.includes('order-status')) {
    throw createError({
      statusCode: 400,
      statusMessage: 'INVALID_STATE',
      message: 'Payment intent cannot be updated from the order status page'
    })
  }

  const paymentIntentId = getCookie(event, CART_PAYMENT_INTENT_COOKIE_NAME)
  const stripeCustomerId = await getUserSession(event).then(session => session.user?.stripeCustomerId) || undefined

  if (!paymentIntentId || paymentIntentId.length == 0) {
    throw createError({
      statusCode: 400,
      message: 'No active payment intent found'
    })
  }

  const { cartRefId, simplifiedCartItems, amount } = await getValidatedCartFromDb(event)

  let amountInCents = Math.round(amount * 100)
  let couponResult: CouponCalculationResult = {} as CouponCalculationResult
  if (couponCode && couponCode.length > 0) {
    couponResult = await calculateCouponDiscount(couponCode, amount)
    if (couponResult.isValid) {
      const finalAmount = Math.max(0.5, amount - couponResult.discountAmount)
      amountInCents = Math.round(finalAmount * 100)
    }
    else {
      setCookie(event, CART_COUPON_CODE_COOKIE_NAME, '', {
        maxAge: 0,
        path: '/'
      })
    }
  }

  const result = await stripe.paymentIntents.update(paymentIntentId, {
    amount: amountInCents,
    customer: stripeCustomerId,
    metadata: {
      couponCode: couponCode || '',
      couponDiscountAmount: couponResult?.discountAmount?.toFixed(2) || '0.00',
      originalAmount: amount.toFixed(2),
      pickupTime
    }
  })

  // Update the existing pending_carts row: link paymentIntentId + store validatedCartItems
  const db = useDB()
  await db.update(pendingCarts)
    .set({
      paymentIntentId,
      validatedCartItems: JSON.stringify(simplifiedCartItems),
    })
    .where(eq(pendingCarts.cartRefId, cartRefId))

  return result
})
