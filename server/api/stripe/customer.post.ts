import Stripe from 'stripe'
import { z } from 'zod'
import { useDB } from '~~/server/database'
import { restaurantSettings } from '~~/server/database/schema'
import { requireAdminSession } from '~~/server/utils/auth'

const config = useRuntimeConfig()
const stripe = new Stripe(config.stripeSecretKey, {
  apiVersion: '2025-06-30.basil'
})

// Validate request body
const customerSchema = z.object({
  email: z.string().email('Invalid email format')
})

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)
  try {
    // Get request body
    const body = await readBody(event)

    // Validate request body
    const { email } = customerSchema.parse(body)

    const db = useDB()
    const settings = await db.select().from(restaurantSettings).limit(1).then(r => r[0])
    const stripeOptions = settings?.stripeAccountId ? { stripeAccount: settings.stripeAccountId } : {}

    // Search for existing customer by email on connected account
    const customers = await stripe.customers.list({ email, limit: 1 }, stripeOptions)

    let customer

    if (customers.data.length > 0) {
      // Reuse existing customer (do not update phone)
      customer = customers.data[0]
    }
    else {
      // Create new customer (do not set phone)
      customer = await stripe.customers.create({ email, metadata: { source: 'website_checkout' } }, stripeOptions)
    }

    return {
      customerId: customer.id,
      email: customer.email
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

    throw createError({
      statusCode: 500,
      message: 'Failed to process customer information'
    })
  }
})
