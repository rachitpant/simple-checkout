import { useDB } from '~~/server/database'
import type { UserRow } from '~~/types'
import { restaurantSettings } from '~~/server/database/schema'
import { getStripeCustomer } from '~~/server/utils/stripeUtils'
import { loadUserWithPermissions, adminRedirectUrl } from '~~/server/utils/auth'

const invalidCredentialsError = createError({
  statusCode: 401,
  // This message is intentionally vague to prevent user enumeration attacks.
  message: 'Invalid credentials'
})
export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const { email, password } = body
  const lowercaseEmail = email.toLowerCase()
  // Find user
  const user: UserRow | null | undefined = await useDB().query.users.findFirst({
    where: (users, { eq }) => eq(users.email, lowercaseEmail)
  })

  if (!user || !user.hashedPassword) {
    throw invalidCredentialsError
  }
  // Check password
  if (!(await verifyPassword(user.hashedPassword, password))) {
    throw invalidCredentialsError
  }

  // Check if local account email is verified
  if (!user.localAccountEmailVerified) {
    throw createError({
      statusCode: 403,
      message: 'Check your email for a verification link.'
    })
    // TODO trigger another email verification email.
  }

  const normalizedUser = await loadUserWithPermissions(user)
  const loginSettings = await useDB().select().from(restaurantSettings).limit(1).then(r => r[0])
  normalizedUser.stripeCustomerId = await getStripeCustomer(event, user.email, loginSettings?.stripeAccountId ?? undefined)
  await setUserSession(event, { user: normalizedUser })
  if (normalizedUser.isSuperAdmin || normalizedUser.isSubAdmin || normalizedUser.isCpa) {
    return sendRedirect(event, adminRedirectUrl(normalizedUser))
  }
  return setResponseStatus(event, 200)
})
