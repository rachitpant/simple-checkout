import Stripe from 'stripe'
import { z } from 'zod'
import { requireAdminSession } from '~~/server/utils/auth'
import { useDB } from '~~/server/database'
import { restaurantSettings } from '~~/server/database/schema'

const config = useRuntimeConfig()
const stripe = new Stripe(config.stripeSecretKey, {
  apiVersion: '2025-06-30.basil'
})

const createPayoutSchema = z.object({
  amount: z.number().positive(),
  description: z.string().optional(),
  destination: z.string().optional()
})

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)

  const db = useDB()
  const settings = await db.select().from(restaurantSettings).limit(1).then(r => r[0])
  if (!settings?.stripeAccountId) {
    throw createError({ statusCode: 400, message: 'Stripe account not configured' })
  }

  const body = await readBody(event)
  const validated = createPayoutSchema.parse(body)

  const payout = await stripe.payouts.create({
    amount: Math.round(validated.amount * 100),
    currency: 'usd',
    description: validated.description || 'Manual payout',
    ...(validated.destination ? { destination: validated.destination } : {})
  }, { stripeAccount: settings.stripeAccountId })

  return {
    data: {
      id: payout.id,
      amount: payout.amount / 100,
      status: payout.status,
      arrivalDate: payout.arrival_date
    }
  }
})
