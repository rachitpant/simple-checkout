import type Stripe from 'stripe'
import type { H3Event } from 'h3'
import { eq } from 'drizzle-orm'
import type { UserRow } from '~~/types'
import { useDB } from '~~/server/database'
import { users as userTable, restaurantSettings } from '~~/server/database/schema'

// stripeAccountId scopes the customer to a specific restaurant so saved cards
// are siloed — customers won't see cards from a different restaurant on the platform.
// Takes the event so the Stripe key resolves at request time (Secrets Store binding).
export async function getStripeCustomer(event: H3Event, email: string, stripeAccountId?: string, name?: string, phone?: string): Promise<string> {
  const stripe = await useStripe(event)
  const lowercaseEmail = email.toLowerCase()
  const user: UserRow | null | undefined = await useDB().query.users.findFirst({
    where: (users, { eq }) => eq(users.email, lowercaseEmail)
  })

  if (user && user.stripeCustomerId) {
    return user.stripeCustomerId
  }

  const stripeOptions = stripeAccountId ? { stripeAccount: stripeAccountId } : {}

  const existing = await stripe.customers.search(
    { query: `email:'${lowercaseEmail}'`, limit: 1 },
    stripeOptions
  )

  if (existing.data.length > 0) {
    const stripeCustomerId = existing.data[0].id
    await useDB().update(userTable).set({ stripeCustomerId }).where(eq(userTable.email, lowercaseEmail))
    return stripeCustomerId
  }

  const customerData: Stripe.CustomerCreateParams = { email: lowercaseEmail }
  if (name) customerData.name = name
  if (phone) customerData.phone = phone

  const newCustomer = await stripe.customers.create(customerData, stripeOptions)
  await useDB().update(userTable).set({ stripeCustomerId: newCustomer.id }).where(eq(userTable.email, lowercaseEmail))
  return newCustomer.id
}

// Resolves stripeOptions for an order: uses order's saved stripeAccountId if present,
// falls back to current restaurantSettings (handles account switches).
export async function getStripeOptionsForOrder(order: { stripeAccountId?: string | null }): Promise<{ stripeAccount: string } | {}> {
  if (order.stripeAccountId) {
    return { stripeAccount: order.stripeAccountId }
  }
  const settings = await useDB().select({ stripeAccountId: restaurantSettings.stripeAccountId })
    .from(restaurantSettings).limit(1).then(r => r[0])
  return settings?.stripeAccountId ? { stripeAccount: settings.stripeAccountId } : {}
}
