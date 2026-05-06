import Stripe from 'stripe'
import { requireAdminSession } from '~~/server/utils/auth'
import { useDB } from '~~/server/database'
import { restaurantSettings } from '~~/server/database/schema'

const config = useRuntimeConfig()
const stripe = new Stripe(config.stripeSecretKey, {
  apiVersion: '2025-06-30.basil'
})

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)

  const db = useDB()
  const settings = await db.select().from(restaurantSettings).limit(1).then(r => r[0])
  if (!settings?.stripeAccountId) {
    throw createError({ statusCode: 400, message: 'Stripe account not configured' })
  }

  const balance = await stripe.balance.retrieve({ stripeAccount: settings.stripeAccountId })

  const available = balance.available.reduce((sum, b) => sum + b.amount, 0)
  const pending = balance.pending.reduce((sum, b) => sum + b.amount, 0)

  return {
    data: {
      available: available / 100,
      pending: pending / 100,
      currency: balance.available[0]?.currency || 'usd'
    }
  }
})
