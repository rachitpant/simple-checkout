import { useDB } from '~~/server/database';
import { UserRow } from '~~/types';
import { getStripeCustomer } from '~~/server/utils/stripeUtils';

const invalidCredentialsError = createError({
  statusCode: 401,
  // This message is intentionally vague to prevent user enumeration attacks.
  message: 'Invalid credentials',
})
export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const { email, password } = body;
  const lowercaseEmail = email.toLowerCase();
  // Find user
  const user: UserRow | null | undefined = await useDB().query.users.findFirst({
    where: (users, { eq }) => eq(users.email, lowercaseEmail)
  });

  if (!user || !user.hashedPassword) {
    throw invalidCredentialsError
  }
  // Check password
  if (!(await verifyPassword(user.hashedPassword , password))) {
    throw invalidCredentialsError
  }

  // Check if local account email is verified
  if (!user.localAccountEmailVerified) {
    throw createError({
      statusCode: 403,
      message: 'Check your email for a verification link.',
    });
    // TODO trigger another email verification email.
  }

  const normalizedUser = normalizeLocalUser(user);
  normalizedUser.stripeCustomerId = await getStripeCustomer(user.email); // Set customer ID for future payments
  // Set user session
  await setUserSession(event, { user: normalizedUser});
  if (normalizedUser.isAdmin) {
    return sendRedirect(event, '/admin')
  }
  return setResponseStatus(event, 200)

});