import Stripe from 'stripe'
import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDB } from '~~/server/database'
import { pendingCarts, restaurantSettings } from '~~/server/database/schema'

const config = useRuntimeConfig()
const stripe = new Stripe(config.stripeSecretKey, {
  apiVersion: '2025-06-30.basil'
})

const CART_PAYMENT_INTENT_COOKIE_NAME = 'store_payment_intent'

// Validate request body
const cancelPaymentIntentSchema = z.object({
  paymentIntentId: z.string().optional()
})

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event)
    const { paymentIntentId: bodyPaymentIntentId } = cancelPaymentIntentSchema.parse(body)

    // Try to get paymentIntentId from body or cookie
    let paymentIntentId = bodyPaymentIntentId
    if (!paymentIntentId) {
      paymentIntentId = getCookie(event, CART_PAYMENT_INTENT_COOKIE_NAME)
    }

    if (!paymentIntentId) {
      throw createError({
        statusCode: 400,
        message: 'No payment intent ID found in request body or cookie'
      })
    }
    if (getHeader(event, 'referer')?.includes('order-status')) {
      throw createError({
        statusCode: 400,
        statusMessage: 'INVALID_STATE',
        message: 'Payment intent cannot be cancelled from the order status page'
      })
    }

    // Cancel the payment intent
    const db = useDB()
    const settings = await db.select().from(restaurantSettings).limit(1).then(r => r[0])
    const stripeOptions = settings?.stripeAccountId ? { stripeAccount: settings.stripeAccountId } : {}
    const canceledPaymentIntent = await stripe.paymentIntents.cancel(paymentIntentId, stripeOptions)

    // Don't delete the pending_carts row — it now represents the user's cart
    // which exists independently of payment intents. Just clear the PI link.
    await db.update(pendingCarts).set({
        paymentIntentId: null,
        validatedCartItems: null
      })
      .where(eq(pendingCarts.paymentIntentId, paymentIntentId))

    // Clear the payment intent cookie
    setCookie(event, CART_PAYMENT_INTENT_COOKIE_NAME, '', {
      maxAge: 0,
      path: '/'
    })

    return {
      success: true,
      canceledPaymentIntent
    }
  }
  catch (error) {
    if (error instanceof z.ZodError) {
      throw createError({
        statusCode: 400,
        message: `Validation failed: ${error.errors.map(err => `${err.path.join('.')}: ${err.message}`).join(', ')}`,
        cause: error.errors
      })
    }
    if (error instanceof Stripe.errors.StripeError) {
      throw createError({
        statusCode: error.statusCode || 500,
        statusMessage: error.code,
        message: error.message
      })
    }
    throw createError({
      statusCode: 500,
      message: 'Failed to cancel payment intent: ' + (error instanceof Error ? error.message : 'Unknown error')
    })
  }
})
