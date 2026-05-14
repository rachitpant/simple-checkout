import { useDB } from '~~/server/database'
import { restaurantSettings } from '~~/server/database/schema'
import { generatePasswordResetToken, generatePasswordResetUrl } from '~~/server/utils/emailVerification'
import { sendForgotPasswordEmail } from '~~/server/services/forgotPasswordEmail'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const { email, redirectUrl } = body

  if (!email) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Email is required'
    })
  }

  const lowercaseEmail = email.toLowerCase()

  try {
    // Check if user exists
    const user = await useDB().query.users.findFirst({
      where: (users, { eq }) => eq(users.email, lowercaseEmail)
    })

    // Always return success to prevent email enumeration attacks
    // But only send email if user actually exists
    if (user) {
      const [token, settings] = await Promise.all([
        generatePasswordResetToken(lowercaseEmail, redirectUrl),
        useDB().select({ restaurantName: restaurantSettings.restaurantName }).from(restaurantSettings).get()
      ])

      const baseUrl = getHeader(event, 'origin') || process.env.NUXT_PUBLIC_SITE_URL || 'http://localhost:3000'
      const resetUrl = generatePasswordResetUrl(baseUrl, token)

      await sendForgotPasswordEmail(event, {
        customerName: user.name || 'Customer',
        customerEmail: lowercaseEmail,
        resetUrl,
        fromName: settings?.restaurantName ?? undefined
      })
    }

    return {
      success: true,
      message: 'If an account with that email exists, we have sent a password reset link.'
    }
  }
  catch (error) {
    console.error('Forgot password error:', error)
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to process password reset request'
    })
  }
})
