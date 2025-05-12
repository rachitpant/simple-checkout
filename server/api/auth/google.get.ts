import { normalizeGoogleUser } from '~~/server/utils/auth';
import { getStripeCustomer } from '~~/server/utils/stripeUtils';
import { useDB } from '~~/server/database';
import { users } from '~~/server/database/schema';
import { sql } from 'drizzle-orm';

export default defineOAuthGoogleEventHandler({
  async onSuccess(event, { user }) {
    const normalizedUser = normalizeGoogleUser(user);
    type NewUser = typeof users.$inferInsert;
    const db = useDB();
    const result = await db.insert(users)
      .values({
        email: normalizedUser.email,
        name: normalizedUser.name,
        firstName: normalizedUser.givenName,
        lastName: normalizedUser.familyName,
        picture: normalizedUser.picture,
        emailVerified: normalizedUser.emailVerified,
      } as NewUser)
      .onConflictDoUpdate({
        target: users.email,
        set: {
          name: normalizedUser.name,
          firstName: normalizedUser.givenName,
          lastName: normalizedUser.familyName,
          picture: normalizedUser.picture,
          emailVerified: sql`CASE WHEN ${users.emailVerified} = 0 THEN ${normalizedUser.emailVerified} ELSE ${users.emailVerified} END`,
        }
      });
    // very rare that google says email is not verified , but its still possible.
    if( normalizedUser.emailVerified || result.emailVerified) {
      normalizedUser.stripeCustomerId = await getStripeCustomer(user.email);
      await setUserSession(event, { user: normalizedUser })
      const query = getQuery(event)
      const redirect = query.state ? decodeURIComponent(query.state as string) : '/order'
      return sendRedirect(event, redirect)
    }
    else {
      throw createError({
        statusCode: 403,
        message: 'Check your email for a verification link.',
      });
      // TODO trigger another email verification email.
    }
  }
})
