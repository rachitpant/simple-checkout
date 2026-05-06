import { eq } from 'drizzle-orm'
import { useDB } from '~~/server/database'
import type { User } from '#auth-utils'
import { users, restaurantSettings } from '~~/server/database/schema'
import { verifyEmailToken } from '~~/server/utils/emailVerification'
import { sendWelcomeEmail } from '~~/server/services/welcomeEmail'
import { getStripeCustomer } from '~~/server/utils/stripeUtils'
import { normalizeLocalUser } from '~~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const token = query.token as string

  if (!token) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Verification token is required'
    })
  }

  // Verify the token
  const tokenPayload = await verifyEmailToken(token)
  if (!tokenPayload) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid or expired verification token'
    })
  }

  const db = useDB()

  // Find the user
  const user = await db.query.users.findFirst({
    where: eq(users.email, tokenPayload.email)
  })

  if (!user) {
    throw createError({
      statusCode: 404,
      statusMessage: 'User not found'
    })
  }

  const isLocalVerification = tokenPayload.verificationType === 'local'
  const isOAuthVerification = tokenPayload.verificationType === 'oauth'

  // Check if email is already verified based on verification type
  if (isLocalVerification && user.localAccountEmailVerified) {
    const redirectUrl = tokenPayload.redirectUrl || '/order'
    return sendRedirect(event, `${redirectUrl}?verified=already`)
  }

  if (isOAuthVerification && user.emailVerified) {
    const redirectUrl = tokenPayload.redirectUrl || '/order'
    return sendRedirect(event, `${redirectUrl}?verified=already`)
  }

  // Update user's email verification status based on type
  const updateData: any = { updatedAt: new Date() }

  if (isLocalVerification) {
    updateData.localAccountEmailVerified = true
  }
  else if (isOAuthVerification) {
    updateData.emailVerified = true
  }

  const updatedUser = await db.update(users)
    .set(updateData)
    .where(eq(users.email, tokenPayload.email))
    .returning()

  const verifiedUser = updatedUser[0]

  // Create user session using nuxt-auth-utils
  try {
    let normalizedUser: User

    if (isLocalVerification) {
      normalizedUser = normalizeLocalUser(verifiedUser)
    }
    else {
      // For OAuth verification, we need to create a normalized user that looks like it came from OAuth
      normalizedUser = {
        name: verifiedUser.name,
        email: verifiedUser.email,
        picture: verifiedUser.picture ?? undefined,
        provider: 'google' as const, // Assuming Google for now
        emailVerified: true,
        givenName: verifiedUser.firstName ?? undefined,
        familyName: verifiedUser.lastName ?? undefined,
        isAdmin: verifiedUser.isAdmin
      }
    }

    // Get Stripe customer ID scoped to this restaurant
    const settings = await db.select().from(restaurantSettings).limit(1).then(r => r[0])
    normalizedUser.stripeCustomerId = await getStripeCustomer(verifiedUser.email, settings?.stripeAccountId ?? undefined)

    // Set user session using nuxt-auth-utils
    await setUserSession(event, { user: normalizedUser })
  }
  catch (error) {
    console.error('Failed to create user session:', error)
    // Continue with verification even if session creation fails
  }

  // Send welcome email for newly verified users
  try {
    await sendWelcomeEmail(event, {
      customerName: verifiedUser.name,
      customerEmail: verifiedUser.email
    })
  }
  catch (error) {
    console.error('Failed to send welcome email after verification:', error)
    // Don't fail the verification process if welcome email fails
  }

  // Redirect to success page
  const redirectUrl = tokenPayload.redirectUrl || '/order'
  return sendRedirect(event, `${redirectUrl}?verified=success`)
})
