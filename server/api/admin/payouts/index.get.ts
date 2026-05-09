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

  const query = getQuery(event)
  const limit = parseInt(query.limit as string) || 20
  const startingAfter = query.startingAfter as string || undefined

  const params: Stripe.PayoutListParams = { limit }
  if (startingAfter) params.starting_after = startingAfter

  const payouts = await stripe.payouts.list(params, { stripeAccount: settings.stripeAccountId })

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
      failureMessage: p.failure_message,
      destination: typeof p.destination === 'string' ? p.destination : (p.destination as Stripe.BankAccount | null)?.id || null
    })),
    hasMore: payouts.has_more
  }
})
