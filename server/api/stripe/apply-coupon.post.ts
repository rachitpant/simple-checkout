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

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const { couponCode } = body

  if (!couponCode || typeof couponCode !== 'string') {
    throw createError({
      statusCode: 400,
      message: 'Coupon code is required'
    })
  }

  const paymentIntentId = getCookie(event, CART_PAYMENT_INTENT_COOKIE_NAME)
  const stripeCustomerId = await getUserSession(event).then(session => session.user?.stripeCustomerId) || undefined

  if (!paymentIntentId || paymentIntentId.length === 0) {
    throw createError({
      statusCode: 400,
      message: 'No active payment intent found'
    })
  }

  const { cartRefId, simplifiedCartItems, amount: cartTotal, taxAmount, taxLineItems } = await getValidatedCartFromDb(event)

  // Calculate coupon discount
  const couponResult = await calculateCouponDiscount(couponCode, cartTotal)

  if (!couponResult.isValid) {
    throw createError({
      statusCode: 400,
      message: couponResult.errorMessage || 'Invalid coupon'
    })
  }

  // Total = subtotal - coupon + tax (minimum $0.50)
  const finalAmount = Math.max(0.5, cartTotal - couponResult.discountAmount + taxAmount)
  const finalAmountCents = Math.round(finalAmount * 100)

  // Update payment intent with new amount and coupon metadata
  const result = await stripe.paymentIntents.update(paymentIntentId, {
    amount: finalAmountCents,
    customer: stripeCustomerId,
    metadata: {
      couponCode: couponResult.couponCode,
      couponDiscountAmount: couponResult.discountAmount.toFixed(2),
      originalAmount: cartTotal.toFixed(2),
      taxAmount: taxAmount.toFixed(2),
      taxDetails: JSON.stringify(taxLineItems)
    }
  })

  // Update the existing pending_carts row with validated cart items
  const db = useDB()
  await db.update(pendingCarts)
    .set({
      paymentIntentId,
      validatedCartItems: JSON.stringify(simplifiedCartItems)
    })
    .where(eq(pendingCarts.cartRefId, cartRefId))

  return result
})
