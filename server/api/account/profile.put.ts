import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDB } from '~~/server/database'
import { users, restaurantSettings } from '~~/server/database/schema'

const profileSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().optional(),
  phone: z.string().optional()
})

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  if (!session.user?.email) {
    throw createError({ statusCode: 401, message: 'Not authenticated' })
  }

  const body = await readBody(event)
  const validated = profileSchema.parse(body)

  const db = useDB()
  const name = validated.lastName
    ? `${validated.firstName} ${validated.lastName}`
    : validated.firstName

  await db.update(users)
    .set({
      name,
      firstName: validated.firstName,
      lastName: validated.lastName || null,
      phone: validated.phone || null,
      updatedAt: new Date()
    })
    .where(eq(users.email, session.user.email))

  // Update Stripe customer profile on connected account
  if (session.user.stripeCustomerId) {
    try {
      const Stripe = (await import('stripe')).default
      const config = useRuntimeConfig()
      const stripe = new Stripe(config.stripeSecretKey, { apiVersion: '2025-06-30.basil' })
      const profileSettings = await db.select({ stripeAccountId: restaurantSettings.stripeAccountId }).from(restaurantSettings).limit(1).then(r => r[0])
      const stripeOptions = profileSettings?.stripeAccountId ? { stripeAccount: profileSettings.stripeAccountId } : {}
      await stripe.customers.update(session.user.stripeCustomerId, { name, phone: validated.phone || undefined }, stripeOptions)
    }
    catch (error) {
      console.error('Failed to update Stripe customer profile:', error)
    }
  }

  // Update session user data
  await setUserSession(event, {
    user: {
      ...session.user,
      name,
      phone: validated.phone || undefined
    }
  })

  return { success: true }
})
