import { useDB } from '~~/server/database'
import { restaurantSettings } from '~~/server/database/schema'

// Single source of Stripe client config for the browser. The publishable key is
// resolved server-side from the account-level Secrets Store (by STRIPE_MODE) — it is
// deliberately NOT a per-deployment var or baked public runtime config.
export default defineEventHandler(async (event) => {
  const stripe = await useStripe(event)
  const { publishableKey, mode } = await getStripeKeys(event)

  const db = useDB()
  const settings = await db.select({ stripeAccountId: restaurantSettings.stripeAccountId })
    .from(restaurantSettings).limit(1).then(r => r[0])

  const platform = await stripe.accounts.retrieve()

  return {
    stripeAccountId: settings?.stripeAccountId ?? null,
    platformAccountId: platform.id,
    publishableKey,
    isTestMode: mode === 'test'
  }
})
