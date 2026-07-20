// OAuth Proxy callback handler
// Receives encrypted user data from the OAuth proxy and creates a session

import { sql } from 'drizzle-orm'
import { decryptOAuthProxyToken } from '~~/server/utils/oauthProxy'
import { getStripeCustomer } from '~~/server/utils/stripeUtils'
import { useDB } from '~~/server/database'
import { users, restaurantSettings } from '~~/server/database/schema'
import { sendWelcomeEmail } from '~~/server/services/welcomeEmail'
import { sendVerifyUserEmail } from '~~/server/services/verifyUserEmail'
import { generateVerificationToken, generateVerificationUrl } from '~~/server/utils/emailVerification'
import type { User } from '#auth-utils'
import { adminRedirectUrl, loadUserWithPermissions } from '~~/server/utils/auth'
import { provisionSuperAdminPosUser, signPosExchangeToken } from '~~/server/utils/posAuth'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const { token, redirect, error } = query

  // Handle OAuth errors from proxy
  if (error) {
    return sendRedirect(event, `/login?error=${error}`)
  }

  if (!token || typeof token !== 'string') {
    throw createError({
      statusCode: 400,
      message: 'Missing token parameter'
    })
  }

  // Get encryption key from runtime config
  const config = useRuntimeConfig()
  const encryptionKey = config.oauthProxyEncryptionKey

  if (!encryptionKey) {
    throw createError({
      statusCode: 500,
      message: 'OAuth proxy encryption key not configured'
    })
  }

  // Decrypt the token
  const userData = await decryptOAuthProxyToken(token, encryptionKey)

  if (!userData) {
    throw createError({
      statusCode: 400,
      message: 'Invalid or corrupted token'
    })
  }

  // Check if token has expired
  if (userData.expiresAt < Date.now()) {
    throw createError({
      statusCode: 400,
      message: 'Token has expired'
    })
  }

  // Normalize the user data to match existing User type
  const normalizedUser: User = {
    name: userData.name,
    email: userData.email,
    picture: userData.avatarUrl,
    provider: userData.provider,
    emailVerified: userData.emailVerified,
    givenName: userData.firstName,
    familyName: userData.lastName,
    isSuperAdmin: false,
    isSubAdmin: false,
    isCpa: false
  }

  const db = useDB()

  // Check if user already exists before insert/update
  const existingUser = await db.query.users.findFirst({
    where: (users, { eq }) => eq(users.email, normalizedUser.email)
  })
  const isNewUser = !existingUser

  // Insert or update user in database
  type NewUser = typeof users.$inferInsert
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

  const redirectPath = typeof redirect === 'string' ? redirect : '/order'

  // GrowdaddyPOS branch: the iPad starts OAuth with state=/pos. Only web
  // SUPER ADMINS may enter the POS this way; on success we hand a short-lived
  // one-time exchange token back to the app via its custom URL scheme.
  if (redirectPath === '/pos') {
    if (!(normalizedUser.emailVerified || finalUser?.emailVerified)) {
      return sendRedirect(event, 'growdaddypos://oauth?error=email-unverified')
    }
    if (!finalUser?.isSuperAdmin) {
      return sendRedirect(event, 'growdaddypos://oauth?error=not-superadmin')
    }
    const posUser = await provisionSuperAdminPosUser(finalUser)
    return sendRedirect(event, `growdaddypos://oauth?token=${signPosExchangeToken(posUser.id)}`)
  }

  // Handle email verification
  if (normalizedUser.emailVerified || finalUser?.emailVerified) {
    // Email is verified - set up session and redirect
    const settings = await db.select().from(restaurantSettings).limit(1).then(r => r[0])
    normalizedUser.stripeCustomerId = await getStripeCustomer(event, normalizedUser.email, settings?.stripeAccountId ?? undefined)
    normalizedUser.isSuperAdmin = finalUser?.isSuperAdmin || false
    normalizedUser.isSubAdmin = finalUser?.isSubAdmin || false
    normalizedUser.isCpa = finalUser?.isCpa || false
    if (normalizedUser.isSubAdmin && finalUser) {
      const loaded = await loadUserWithPermissions(finalUser)
      normalizedUser.permissions = loaded.permissions
    }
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

    if (!redirectPath.includes('checkout') && (normalizedUser.isSuperAdmin || normalizedUser.isSubAdmin || normalizedUser.isCpa)) {
      return sendRedirect(event, adminRedirectUrl(normalizedUser))
    }
    return sendRedirect(event, redirectPath)
  }
  else {
    // Email not verified - send verification email
    try {
      const baseUrl = getHeader(event, 'origin') || process.env.NUXT_PUBLIC_SITE_URL || 'http://localhost:3000'
      const verificationToken = await generateVerificationToken(normalizedUser.email, 'oauth', redirectPath)
      const verificationUrl = generateVerificationUrl(baseUrl, verificationToken)

      await sendVerifyUserEmail(event, {
        customerName: normalizedUser.name,
        customerEmail: normalizedUser.email,
        verificationUrl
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
})
