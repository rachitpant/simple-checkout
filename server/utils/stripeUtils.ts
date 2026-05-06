import Stripe from 'stripe'
import { eq } from 'drizzle-orm'
import type { UserRow } from '~~/types'
import { useDB } from '~~/server/database'
import { users as userTable } from '~~/server/database/schema'

const config = useRuntimeConfig()
const stripe = new Stripe(config.stripeSecretKey, {
  apiVersion: '2025-06-30.basil'
})

// stripeAccountId scopes the customer to a specific restaurant so saved cards
// are siloed — customers won't see cards from a different restaurant on the platform.
export async function getStripeCustomer(email: string, stripeAccountId?: string, name?: string, phone?: string): Promise<string> {
  const lowercaseEmail = email.toLowerCase()
  const user: UserRow | null | undefined = await useDB().query.users.findFirst({
    where: (users, { eq }) => eq(users.email, lowercaseEmail)
  })

  if (user && user.stripeCustomerId) {
    return user.stripeCustomerId
  }

  // Search scoped by restaurant account ID when available
  const searchQuery = stripeAccountId
    ? `email:'${lowercaseEmail}' AND metadata['stripeAccountId']:'${stripeAccountId}'`
    : `email:'${lowercaseEmail}'`

  const customer = await stripe.customers.search({ query: searchQuery, limit: 1 })

  if (customer.data.length > 0) {
    const stripeCustomerId = customer.data[0].id
    await useDB().update(userTable)
      .set({ stripeCustomerId })
      .where(eq(userTable.email, lowercaseEmail))
    return stripeCustomerId
  }

  const customerData: Stripe.CustomerCreateParams = {
    email: lowercaseEmail,
    ...(stripeAccountId ? { metadata: { stripeAccountId } } : {})
  }
  if (name) customerData.name = name
  if (phone) customerData.phone = phone

  const newCustomer = await stripe.customers.create(customerData)
  await useDB().update(userTable)
    .set({ stripeCustomerId: newCustomer.id })
    .where(eq(userTable.email, lowercaseEmail))
  return newCustomer.id
}
