import { normalizeFacebookUser } from '~~/server/utils/auth';
import { getStripeCustomer } from '~~/server/utils/stripeUtils';
import { users } from '~~/server/database/schema';
import { useDB } from '~~/server/database';
import { User } from '#auth-utils';

export default defineOAuthFacebookEventHandler({
  config: {
    fields: ['id', 'name', 'email', 'picture']
  },
  async onSuccess(event, { user }) {
    const normalizedUser = normalizeFacebookUser(user);
    const insertedOrUpdatedUser = await useDB().insert(users)
      .values({
        email: normalizedUser.email,
        name: normalizedUser.name,
        firstName: normalizedUser.givenName,
        lastName: normalizedUser.familyName,
        picture: normalizedUser.picture,
        emailVerified: normalizedUser.emailVerified,
      })
      .onConflictDoUpdate({
        target: users.email,
        set: {
          name: normalizedUser.name,
          firstName: normalizedUser.givenName,
          lastName: normalizedUser.familyName,
          picture: normalizedUser.picture,
          emailVerified: normalizedUser.emailVerified,
        }
      }).returning();
    // facebook's email is always verified, so no need to check it.
    normalizedUser.stripeCustomerId = await getStripeCustomer(user.email); // Set customer ID for future payments
    normalizedUser.isAdmin = insertedOrUpdatedUser[0].isAdmin;
    await setUserSession(event, { user: normalizedUser })
    const query = getQuery(event)
    const redirect = query.redirect ? decodeURIComponent(query.redirect as string) : '/order'
    if(!redirect.includes('checkout') && normalizedUser.isAdmin )  {
      return sendRedirect(event, '/admin')
    }
    return sendRedirect(event, redirect)
  }
})
