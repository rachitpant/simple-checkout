import Stripe from 'stripe'
import { z } from 'zod'
import { requireAdminSession } from '~~/server/utils/auth'
import { useDB } from '~~/server/database'
import { restaurantSettings } from '~~/server/database/schema'

const config = useRuntimeConfig()
const stripe = new Stripe(config.stripeSecretKey, { apiVersion: '2025-06-30.basil' })

const schema = z.object({
  token: z.string().min(1),
  setAsDefault: z.boolean().default(false)
})

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)

  const db = useDB()
  const settings = await db.select().from(restaurantSettings).limit(1).then(r => r[0])
  if (!settings?.stripeAccountId) {
    throw createError({ statusCode: 400, message: 'Stripe account not configured' })
  }

  const body = await readBody(event)
  const validated = schema.parse(body)

  const externalAccount = await stripe.accounts.createExternalAccount(settings.stripeAccountId, {
    external_account: validated.token,
    default_for_currency: validated.setAsDefault
  })

  const ba = externalAccount as Stripe.BankAccount
  return {
    data: {
      id: ba.id,
      bankName: ba.bank_name || '',
      last4: ba.last4 || '',
      routingNumber: ba.routing_number || '',
      currency: ba.currency || 'usd',
      defaultForCurrency: ba.default_for_currency || false
    }
  }
})
