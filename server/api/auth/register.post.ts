import { useDB } from '~~/server/database'
import { users, restaurantSettings } from '~~/server/database/schema'
import { generateVerificationToken, generateVerificationUrl } from '~~/server/utils/emailVerification'
import { sendVerifyUserEmail } from '~~/server/services/verifyUserEmail'

const unableToRegisterError = createError({
  statusCode: 409,
  // This message is intentionally vague to prevent user enumeration attacks.
  message: 'Unable to register.'
})

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const { email, password, name, redirectUrl } = body
  const lowercaseEmail = email.toLowerCase()
  const hashedPassword = await hashPassword(password)
  type NewUser = typeof users.$inferInsert

  // First, check if a user with this email already exists and has a password
  const existingUser = await useDB().query.users.findFirst({
    where: (users, { eq, and, isNotNull }) =>
      and(eq(users.email, lowercaseEmail), isNotNull(users.hashedPassword))
  })

  if (existingUser) {
    throw unableToRegisterError
  }
  // TODO , change the screen to have a change password flow
  // change password flow , when user is logged in. Just ask for new password and confirm it -- work on after release.
  // work on reset password flow before release , which will be a password reset link to the user's email.
  // TODO Check the on update below , this is probably needed to set password field for an existing oauth user.
  // If no existing user with password, proceed with insert or update
  const user = await useDB().insert(users)
    .values({
      email: lowercaseEmail,
      name,
      hashedPassword,
      localAccountEmailVerified: false
    } as NewUser)
    .onConflictDoUpdate({
      target: users.email,
      set: {
        hashedPassword,
        name,
        localAccountEmailVerified: false
      }
    })

  if (user.meta.changes == 0) {
    throw unableToRegisterError
  }

  // Generate verification token and send email
  try {
    const baseUrl = getHeader(event, 'origin') || process.env.NUXT_PUBLIC_SITE_URL || 'http://localhost:3000'
    const verificationToken = await generateVerificationToken(lowercaseEmail, 'local', redirectUrl)
    const verificationUrl = generateVerificationUrl(baseUrl, verificationToken)
    const settings = await useDB().select({ restaurantName: restaurantSettings.restaurantName }).from(restaurantSettings).get()

    await sendVerifyUserEmail(event, {
      customerName: name,
      customerEmail: lowercaseEmail,
      verificationUrl,
      fromName: settings?.restaurantName ?? undefined
    })

    console.log('Verification email sent for user:', lowercaseEmail)
  }
  catch (error) {
    console.error('Failed to send verification email:', error)
  }

  return setResponseStatus(event, 201)
})
