import { sql } from 'drizzle-orm'
import { normalizeGoogleUser, adminRedirectUrl } from '~~/server/utils/auth'
import { getStripeCustomer } from '~~/server/utils/stripeUtils'
import { useDB } from '~~/server/database'
import { users, restaurantSettings } from '~~/server/database/schema'
import { sendWelcomeEmail } from '~~/server/services/welcomeEmail'
import { sendVerifyUserEmail } from '~~/server/services/verifyUserEmail'
import { generateVerificationToken, generateVerificationUrl } from '~~/server/utils/emailVerification'

export default defineOAuthGoogleEventHandler({
  async onSuccess(event, { user }) {
    const normalizedUser = normalizeGoogleUser(user)
    type NewUser = typeof users.$inferInsert
    const db = useDB()

    // Check if user already exists before insert/update
    const existingUser = await db.query.users.findFirst({
      where: (users, { eq }) => eq(users.email, normalizedUser.email)
    })
    const isNewUser = !existingUser

    await db.insert(users)
      .values({
        email: normalizedUser.email,
        name: normalizedUser.name,
        firstName: normalizedUser.givenName,
        lastName: normalizedUser.familyName,
        picture: normalizedUser.picture,
        emailVerified: normalizedUser.emailVerified
      } as NewUser)
      .onConflictDoUpdate({
        target: users.email,
        set: {
          name: normalizedUser.name,
          firstName: normalizedUser.givenName,
          lastName: normalizedUser.familyName,
          picture: normalizedUser.picture,
          emailVerified: sql`CASE WHEN ${users.emailVerified} = 0 THEN ${normalizedUser.emailVerified} ELSE ${users.emailVerified} END`
        }
      })

    // Get the final user state
    const finalUser = await db.query.users.findFirst({
      where: (users, { eq }) => eq(users.email, normalizedUser.email)
    })
    const settings = await db.select().from(restaurantSettings).limit(1).then(r => r[0])
    if (normalizedUser.emailVerified || finalUser?.emailVerified) {
      normalizedUser.stripeCustomerId = await getStripeCustomer(event, user.email, settings?.stripeAccountId ?? undefined)
      normalizedUser.isSuperAdmin = finalUser?.isSuperAdmin || false
      normalizedUser.isSubAdmin = finalUser?.isSubAdmin || false
      normalizedUser.isCpa = finalUser?.isCpa || false
      await setUserSession(event, { user: normalizedUser })

      // Send welcome email for new users
      if (isNewUser) {
        try {
          await sendWelcomeEmail(event, {
            customerName: normalizedUser.name,
            customerEmail: normalizedUser.email,
            fromName: settings?.restaurantName ?? undefined
          })
        }
        catch (error) {
          console.error('Failed to send welcome email:', error)
        }
      }

      const query = getQuery(event)
      const redirect = query.state ? decodeURIComponent(query.state as string) : '/order'
      if (!redirect.includes('checkout') && (normalizedUser.isSuperAdmin || normalizedUser.isSubAdmin || normalizedUser.isCpa)) {
        return sendRedirect(event, adminRedirectUrl(normalizedUser))
      }
      return sendRedirect(event, redirect)
    }
    else {
      // Email is not verified through OAuth, send verification email
      try {
        const baseUrl = getHeader(event, 'origin') || process.env.NUXT_PUBLIC_SITE_URL || 'http://localhost:3000'
        const query = getQuery(event)
        const redirectUrl = query.state ? decodeURIComponent(query.state as string) : '/order'
        const verificationToken = await generateVerificationToken(normalizedUser.email, 'oauth', redirectUrl)
        const verificationUrl = generateVerificationUrl(baseUrl, verificationToken)

        await sendVerifyUserEmail(event, {
          customerName: normalizedUser.name,
          customerEmail: normalizedUser.email,
          verificationUrl,
          fromName: settings?.restaurantName ?? undefined
        })
      }
      catch (error) {
        console.error('Failed to send verification email:', error)
      }

      throw createError({
        statusCode: 403,
        message: 'Check your email for a verification link.'
      })
    }
  }
})
