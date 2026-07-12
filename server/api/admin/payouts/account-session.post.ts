import { requireAdminSession } from '~~/server/utils/auth'
import { useDB } from '~~/server/database'
import { restaurantSettings } from '~~/server/database/schema'

export default defineEventHandler(async (event) => {
  const stripe = await useStripe(event)
  await requireAdminSession(event)

  const db = useDB()
  const settings = await db.select().from(restaurantSettings).limit(1).then(r => r[0])
  if (!settings?.stripeAccountId) {
    throw createError({ statusCode: 400, message: 'Stripe account not configured' })
  }

  const session = await stripe.accountSessions.create({
    account: settings.stripeAccountId,
    components: {
      account_management: { enabled: true },
      notification_banner: { enabled: true },
      payments: { enabled: true, features: { refund_management: true, dispute_management: true, capture_payments: true } }
    }
  })

  return { clientSecret: session.client_secret }
})
