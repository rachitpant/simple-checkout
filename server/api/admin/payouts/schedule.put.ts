import Stripe from 'stripe'
import { z } from 'zod'
import { requireAdminSession } from '~~/server/utils/auth'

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

  const body = await readBody(event)
  const validated = scheduleSchema.parse(body)

  const account = await stripe.accounts.retrieve()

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

  await stripe.accounts.update(account.id, {
    settings: {
      payouts: { schedule }
    }
  })

  return { success: true }
})
