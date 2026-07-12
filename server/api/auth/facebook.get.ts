import { normalizeFacebookUser, adminRedirectUrl } from '~~/server/utils/auth'
import { getStripeCustomer } from '~~/server/utils/stripeUtils'
import { users, restaurantSettings } from '~~/server/database/schema'
import { useDB } from '~~/server/database'

export default defineOAuthFacebookEventHandler({
  config: {
    fields: ['id', 'name', 'email', 'picture']
  },
  async onSuccess(event, { user }) {
    const normalizedUser = normalizeFacebookUser(user)
    const insertedOrUpdatedUser = await useDB().insert(users)
      .values({
        email: normalizedUser.email,
        name: normalizedUser.name,
        firstName: normalizedUser.givenName,
        lastName: normalizedUser.familyName,
        picture: normalizedUser.picture,
        emailVerified: normalizedUser.emailVerified
      })
      .onConflictDoUpdate({
        target: users.email,
        set: {
          name: normalizedUser.name,
          firstName: normalizedUser.givenName,
          lastName: normalizedUser.familyName,
          picture: normalizedUser.picture,
          emailVerified: normalizedUser.emailVerified
        }
      }).returning()
    // facebook's email is always verified, so no need to check it.
    const fbSettings = await useDB().select().from(restaurantSettings).limit(1).then(r => r[0])
    normalizedUser.stripeCustomerId = await getStripeCustomer(event, user.email, fbSettings?.stripeAccountId ?? undefined)
    normalizedUser.isSuperAdmin = insertedOrUpdatedUser[0]?.isSuperAdmin ?? false
    normalizedUser.isSubAdmin = insertedOrUpdatedUser[0]?.isSubAdmin ?? false
    normalizedUser.isCpa = insertedOrUpdatedUser[0]?.isCpa ?? false
    await setUserSession(event, { user: normalizedUser })
    const query = getQuery(event)
    const redirect = query.redirect ? decodeURIComponent(query.redirect as string) : '/order'
    if (!redirect.includes('checkout') && (normalizedUser.isSuperAdmin || normalizedUser.isSubAdmin || normalizedUser.isCpa)) {
      return sendRedirect(event, adminRedirectUrl(normalizedUser))
    }
    return sendRedirect(event, redirect)
  }
})
