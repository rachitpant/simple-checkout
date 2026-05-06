import Stripe from 'stripe'
import { z } from 'zod'
import { requireAdminSession } from '~~/server/utils/auth'
import { useDB } from '~~/server/database'
import { restaurantSettings } from '~~/server/database/schema'

const config = useRuntimeConfig()
const stripe = new Stripe(config.stripeSecretKey, {
  apiVersion: '2025-06-30.basil'
})

const scheduleSchema = z.object({
  interval: z.enum(['daily', 'weekly', 'monthly', 'manual']),
  weeklyAnchor: z.enum(['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']).optional(),
  monthlyAnchor: z.number().min(1).max(31).optional(),
  delayDays: z.union([z.number().min(1).max(31), z.literal('minimum')]).default('minimum')
})

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)

  const db = useDB()
  const settings = await db.select().from(restaurantSettings).limit(1).then(r => r[0])
  if (!settings?.stripeAccountId) {
    throw createError({ statusCode: 400, message: 'Stripe account not configured' })
  }

  const body = await readBody(event)
  const validated = scheduleSchema.parse(body)

  const schedule: Stripe.AccountUpdateParams.Settings.Payouts.Schedule = {
    interval: validated.interval,
    delay_days: validated.delayDays
  }

  if (validated.interval === 'weekly' && validated.weeklyAnchor) {
    schedule.weekly_anchor = validated.weeklyAnchor
  }
  if (validated.interval === 'monthly' && validated.monthlyAnchor) {
    schedule.monthly_anchor = validated.monthlyAnchor
  }

  await stripe.accounts.update(settings.stripeAccountId, {
    settings: {
      payouts: { schedule }
    }
  })

  return { success: true }
})
