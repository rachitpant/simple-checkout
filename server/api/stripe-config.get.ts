import { useDB } from '~~/server/database'
import { restaurantSettings } from '~~/server/database/schema'

// Single source of Stripe client config for the browser. The publishable key is
// resolved server-side from the account-level Secrets Store (by STRIPE_MODE) — it is
// deliberately NOT a per-deployment var or baked public runtime config.
// Minimal disclosure: only what Stripe's direct-charges design requires client-side
// (connected account id + publishable key) plus the mode flag the go-live toggle
// smoke-checks. No platform account id, no upstream Stripe call on this hot path.
export default defineEventHandler(async (event) => {
  const { publishableKey, mode } = await getStripeKeys(event)

  const db = useDB()
  const settings = await db.select({ stripeAccountId: restaurantSettings.stripeAccountId })
    .from(restaurantSettings).limit(1).then(r => r[0])

  return {
    stripeAccountId: settings?.stripeAccountId ?? null,
    publishableKey,
    isTestMode: mode === 'test'
  }
})
