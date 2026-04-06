import Stripe from 'stripe'
import { requireAdminSession } from '~~/server/utils/auth'

const config = useRuntimeConfig()
const stripe = new Stripe(config.stripeSecretKey, {
  apiVersion: '2025-06-30.basil'
})

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)

  const balance = await stripe.balance.retrieve()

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
