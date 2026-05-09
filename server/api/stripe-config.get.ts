import Stripe from 'stripe'
import { useDB } from '~~/server/database'
import { restaurantSettings } from '~~/server/database/schema'

const config = useRuntimeConfig()
const stripe = new Stripe(config.stripeSecretKey, { apiVersion: '2025-06-30.basil' })

export default defineEventHandler(async () => {
  const db = useDB()
  const settings = await db.select({ stripeAccountId: restaurantSettings.stripeAccountId })
    .from(restaurantSettings).limit(1).then(r => r[0])

  const isTestMode = config.stripeSecretKey?.startsWith('sk_test_') ?? true
  const platform = await stripe.accounts.retrieve()

  return {
    stripeAccountId: settings?.stripeAccountId ?? null,
    platformAccountId: platform.id,
    isTestMode
  }
})
