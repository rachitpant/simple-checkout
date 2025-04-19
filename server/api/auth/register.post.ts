
import { useDB } from '~~/server/database';
import { users } from '~~/server/database/schema';
import { sql } from 'drizzle-orm';

const unableToRegisterError = createError({
  statusCode: 409,
  // This message is intentionally vague to prevent user enumeration attacks.
  message: 'Unable to register.',
})
export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const { email, password, name } = body;
  const lowercaseEmail = email.toLowerCase();
  const hashedPassword = await hashPassword(password);
  type NewUser = typeof users.$inferInsert;

  // First, check if a user with this email already exists and has a password
  const existingUser = await useDB().query.users.findFirst({
    where: (users, { eq, and, isNotNull }) =>
      and(eq(users.email, lowercaseEmail), isNotNull(users.hashedPassword))
  });

  if (existingUser) {
    throw unableToRegisterError;
  }
  //  If no existing user with password , proceed with insert or update
  let user = await useDB().insert(users)
    .values({
      email: lowercaseEmail,
      name,
      hashedPassword,
      // If this is a new registration set localAccountEmailVerified to false as they'll need to verify
      localAccountEmailVerified: false,
    } as NewUser)
    .onConflictDoUpdate({
      target: users.email,
      set: {
        hashedPassword,
        name,
        // Keep other fields you want to update when adding a password to an OAuth account
        localAccountEmailVerified: false
      }
    });

  if (user.meta.changes == 0) {
    throw unableToRegisterError;
  }
  // TODO trigger email verification email
  return setResponseStatus(event, 201)
});