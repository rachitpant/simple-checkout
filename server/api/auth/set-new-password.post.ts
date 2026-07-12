import { eq } from 'drizzle-orm'
import { useDB } from '~~/server/database'
import { users, restaurantSettings } from '~~/server/database/schema'
import { verifyEmailToken } from '~~/server/utils/emailVerification'
import { loadUserWithPermissions } from '~~/server/utils/auth'
import { getStripeCustomer } from '~~/server/utils/stripeUtils'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const { email, password, token } = body

  if (!email || !password || !token) {
    throw createError({
      statusCode: 400,
      statusMessage: 'We were not able to set the new password.'
    })
  }
  // Verify the token
  const payload = await verifyEmailToken(token)

  if (!payload || payload.type !== 'forgot_password') {
    throw createError({
      statusCode: 400,
      statusMessage: 'The url you used to reset the password is invalid or expired.'
    })
  }

  // Verify email matches token
  if (payload.email.toLowerCase() !== email.toLowerCase()) {
    throw createError({
      statusCode: 400,
      statusMessage: 'We were not able to set the new password.'
    })
  }

  // Find user
  const user = await useDB().query.users.findFirst({
    where: (users, { eq }) => eq(users.email, email.toLowerCase())
  })

  if (!user) {
    throw createError({
      statusCode: 404,
      statusMessage: 'User not found'
    })
  }

  // Hash new password
  const hashedPassword = await hashPassword(password)

  // Update user password and mark email as verified
  await useDB()
    .update(users)
    .set({
      hashedPassword,
      localAccountEmailVerified: true,
      updatedAt: new Date()
    })
    .where(eq(users.id, user.id))

  // Get updated user
  const updatedUser = await useDB().query.users.findFirst({
    where: (users, { eq }) => eq(users.id, user.id)
  })

  if (!updatedUser) {
    throw createError({
      statusCode: 500,
      statusMessage: 'We were not able to set the new password.'
    })
  }

  // Set user session
  const normalizedUser = await loadUserWithPermissions(updatedUser)
  const pwSettings = await useDB().select().from(restaurantSettings).limit(1).then(r => r[0])
  normalizedUser.stripeCustomerId = await getStripeCustomer(event, normalizedUser.email, pwSettings?.stripeAccountId ?? undefined)
  // Set user session
  await setUserSession(event, { user: normalizedUser })

  return {
    success: true,
    message: 'Password reset successfully'
  }
})
