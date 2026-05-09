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

  const accountId = settings.stripeAccountId
  const account = await stripe.accounts.retrieve(accountId)
  const schedule = account.settings?.payouts?.schedule

  const bankAccounts = await stripe.accounts.listExternalAccounts(
    accountId,
    { object: 'bank_account', limit: 10 }
  )

  return {
    data: {
      accountId,
      timezone: settings.timezone,
      chargesEnabled: account.charges_enabled,
      payoutsEnabled: account.payouts_enabled,
      statementDescriptor: account.settings?.payments?.statement_descriptor || '',
      businessProfile: {
        name: account.business_profile?.name || '',
        supportEmail: account.business_profile?.support_email || '',
        supportPhone: account.business_profile?.support_phone || '',
        supportUrl: (account.business_profile?.support_url as string) || ''
      },
      schedule: {
        interval: schedule?.interval || 'daily',
        weeklyAnchor: schedule?.weekly_anchor || null,
        monthlyAnchor: schedule?.monthly_anchor || null,
        delayDays: schedule?.delay_days || 2
      },
      bankAccounts: bankAccounts.data.map(ba => ({
        id: ba.id,
        bankName: (ba as Stripe.BankAccount).bank_name || '',
        last4: (ba as Stripe.BankAccount).last4 || '',
        routingNumber: (ba as Stripe.BankAccount).routing_number || '',
        currency: ba.currency || 'usd',
        defaultForCurrency: (ba as Stripe.BankAccount).default_for_currency || false
      }))
    }
  }
})
