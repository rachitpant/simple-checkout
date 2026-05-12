import { eq } from 'drizzle-orm'
import { useDB } from '~~/server/database'
import { users, restaurantSettings } from '~~/server/database/schema'
import { verifyEmailToken } from '~~/server/utils/emailVerification'
import { getStripeCustomer } from '~~/server/utils/stripeUtils'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const token = query.token as string

  if (!token) {
    return sendRedirect(event, '/account?emailChange=error')
  }

  const tokenPayload = await verifyEmailToken(token)
  if (!tokenPayload || tokenPayload.type !== 'email_change' || !tokenPayload.newEmail) {
    return sendRedirect(event, '/account?emailChange=invalid')
  }

  const db = useDB()

  const user = await db.query.users.findFirst({
    where: eq(users.email, tokenPayload.email)
  })

  if (!user) {
    return sendRedirect(event, '/account?emailChange=error')
  }

  const existingUser = await db.query.users.findFirst({
    where: eq(users.email, tokenPayload.newEmail)
  })

  if (existingUser) {
    return sendRedirect(event, '/account?emailChange=taken')
  }

  // Update email
  await db.update(users)
    .set({
      email: tokenPayload.newEmail,
      updatedAt: new Date()
    })
    .where(eq(users.email, tokenPayload.email))

  // Update Stripe customer email on connected account
  const emailChangeSettings = await db.select({ stripeAccountId: restaurantSettings.stripeAccountId }).from(restaurantSettings).limit(1).then(r => r[0])
  const stripeOptions = emailChangeSettings?.stripeAccountId ? { stripeAccount: emailChangeSettings.stripeAccountId } : {}
  if (user.stripeCustomerId) {
    try {
      const Stripe = (await import('stripe')).default
      const config = useRuntimeConfig()
      const stripe = new Stripe(config.stripeSecretKey, { apiVersion: '2025-06-30.basil' })
      await stripe.customers.update(user.stripeCustomerId, { email: tokenPayload.newEmail }, stripeOptions)
    }
    catch (error) {
      console.error('Failed to update Stripe customer email:', error)
    }
  }

  // Refresh session with new email
  try {
    const stripeCustomerId = await getStripeCustomer(tokenPayload.newEmail, emailChangeSettings?.stripeAccountId ?? undefined)
    await setUserSession(event, {
      user: {
        name: user.name,
        email: tokenPayload.newEmail,
        picture: user.picture ?? undefined,
        provider: 'local' as const,
        emailVerified: user.emailVerified ?? undefined,
        localAccountEmailVerified: user.localAccountEmailVerified ?? undefined,
        isSuperAdmin: user.isSuperAdmin,
        isSubAdmin: user.isSubAdmin,
        isCpa: user.isCpa,
        stripeCustomerId
      }
    })
  }
  catch (error) {
    console.error('Failed to update session after email change:', error)
  }

  return sendRedirect(event, '/account?emailChange=success')
})
