import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDB } from '~~/server/database'
import { users, restaurantSettings } from '~~/server/database/schema'
import { generateEmailChangeToken } from '~~/server/utils/emailVerification'
import { sendEmailChangeEmail } from '~~/server/services/emailWorkerService'

const changeEmailSchema = z.object({
  newEmail: z.string().email()
})

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  const currentEmail = session.user?.email

  if (!currentEmail) {
    throw createError({ statusCode: 401, message: 'Not authenticated' })
  }

  const body = await readBody(event)
  const { newEmail } = changeEmailSchema.parse(body)

  if (newEmail.toLowerCase() === currentEmail.toLowerCase()) {
    throw createError({ statusCode: 400, message: 'New email is the same as current email' })
  }

  const db = useDB()

  const [currentUser, settings] = await Promise.all([
    db.select({ id: users.id, hashedPassword: users.hashedPassword })
      .from(users)
      .where(eq(users.email, currentEmail.toLowerCase()))
      .get(),
    db.select({ restaurantName: restaurantSettings.restaurantName })
      .from(restaurantSettings)
      .get()
  ])

  // Check if new email is already taken
  const existingUser = await db.select({ id: users.id })
    .from(users)
    .where(eq(users.email, newEmail.toLowerCase()))
    .get()

  if (existingUser) {
    throw createError({ statusCode: 409, message: 'This email is already associated with another account' })
  }

  // Generate verification token
  const token = await generateEmailChangeToken(currentEmail, newEmail)
  const baseUrl = getHeader(event, 'origin') || process.env.NUXT_PUBLIC_SITE_URL || 'http://localhost:3000'
  const verificationUrl = `${baseUrl}/api/account/verify-email-change?token=${encodeURIComponent(token)}`

  try {
    await sendEmailChangeEmail(event, {
      customerName: session.user.name || 'Customer',
      to: newEmail,
      verificationUrl,
      hasPassword: !!currentUser?.hashedPassword,
      fromName: settings?.restaurantName || undefined
    })
  }
  catch (error) {
    console.error('Failed to send email change verification:', error)
  }

  return { success: true, message: 'Verification email sent to your new email address' }
})
