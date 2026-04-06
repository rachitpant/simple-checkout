import Stripe from 'stripe'
import { requireAdminSession } from '~~/server/utils/auth'

const config = useRuntimeConfig()
const stripe = new Stripe(config.stripeSecretKey, {
  apiVersion: '2025-06-30.basil'
})

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)

  const query = getQuery(event)
  const limit = parseInt(query.limit as string) || 20
  const startingAfter = query.startingAfter as string || undefined

  const params: Stripe.PayoutListParams = { limit }
  if (startingAfter) params.starting_after = startingAfter

  const payouts = await stripe.payouts.list(params)

  return {
    data: payouts.data.map(p => ({
      id: p.id,
      amount: p.amount / 100,
      currency: p.currency,
      status: p.status,
      method: p.method,
      type: p.type,
      automatic: p.automatic,
      arrivalDate: p.arrival_date,
      created: p.created,
      description: p.description,
      failureCode: p.failure_code,
      failureMessage: p.failure_message
    })),
    hasMore: payouts.has_more
  }
})
