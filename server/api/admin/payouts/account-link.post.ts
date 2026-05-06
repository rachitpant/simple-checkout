import Stripe from 'stripe'
import { requireAdminSession } from '~~/server/utils/auth'
import { useDB } from '~~/server/database'
import { restaurantSettings } from '~~/server/database/schema'

const stripe = new Stripe(useRuntimeConfig().stripeSecretKey, { apiVersion: '2025-06-30.basil' })

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)

  const db = useDB()
  const settings = await db.select().from(restaurantSettings).limit(1).then(r => r[0])
  if (!settings?.stripeAccountId) {
    throw createError({ statusCode: 400, message: 'Stripe account not configured' })
  }

  const url = getRequestURL(event)
  const base = `${url.protocol}//${url.host}`

  const link = await stripe.accountLinks.create({
    account: settings.stripeAccountId,
    refresh_url: `${base}/admin/payouts`,
    return_url: `${base}/admin/payouts`,
    type: 'account_onboarding',
    collection_options: { fields: 'eventually_due' }
  })

  return { url: link.url }
})
