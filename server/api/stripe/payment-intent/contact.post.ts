import Stripe from 'stripe'
import { z } from 'zod'

const config = useRuntimeConfig()
const stripe = new Stripe(config.stripeSecretKey, {
  apiVersion: '2025-06-30.basil'
})

const CART_PAYMENT_INTENT_COOKIE_NAME = 'store_payment_intent'

const contactSchema = z.object({
  name: z.string().optional(),
  email: z.string().optional(),
  phone: z.string().optional()
})

export default defineEventHandler(async (event) => {
  const paymentIntentId = getCookie(event, CART_PAYMENT_INTENT_COOKIE_NAME)
  if (!paymentIntentId) {
    throw createError({ statusCode: 400, message: 'No active payment intent' })
  }

  const body = await readBody(event)
  const validated = contactSchema.parse(body)

  await stripe.paymentIntents.update(paymentIntentId, {
    metadata: {
      contactName: validated.name || '',
      contactEmail: validated.email || '',
      contactPhone: validated.phone || ''
    }
  })

  return { success: true }
})
