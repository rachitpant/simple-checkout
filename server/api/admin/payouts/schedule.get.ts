import Stripe from 'stripe'
import { requireAdminSession } from '~~/server/utils/auth'

const config = useRuntimeConfig()
const stripe = new Stripe(config.stripeSecretKey, {
  apiVersion: '2025-06-30.basil'
})

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)

  // Retrieve the account associated with this secret key
  const account = await stripe.accounts.retrieve()
  const schedule = account.settings?.payouts?.schedule

  // List external bank accounts
  const bankAccounts = await stripe.accounts.listExternalAccounts(
    account.id,
    { object: 'bank_account', limit: 10 }
  )

  return {
    data: {
      accountId: account.id,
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
