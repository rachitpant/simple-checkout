// utils/auth.ts
import { User, UserSessionRequired } from '#auth-utils';
import type { UserRow } from '~~/types';
import { H3Event } from 'h3';
type GoogleUser = {
  sub: string;
  name: string;
  given_name: string;
  family_name: string;
  picture: string;
  email: string;
  email_verified: boolean;
}

type FacebookUser = {
  id: string;
  name: string;
  email: string;
  picture: {
    data: {
      height: number;
      is_silhouette: boolean;
      url: string;
      width: number;
    }
  }
}

type LocalUser = {
  id: string;
  name: string;
  email: string;
  localAccountEmailVerified?: boolean;
  isAdmin: boolean;
}

/**
 * Convert a Google OAuth response to our unified User type
 */
export function normalizeGoogleUser(googleUser: GoogleUser): User {
  return {
    name: googleUser.name,
    email: googleUser.email,
    picture: googleUser.picture,
    provider: 'google',
    emailVerified: googleUser.email_verified,
    givenName: googleUser.given_name,
    familyName: googleUser.family_name,
    isAdmin: false, // Assuming not admin by default for now
  };
}

/**
 * Convert a Facebook OAuth response to our unified User type
 */
export function normalizeFacebookUser(facebookUser: FacebookUser): User {
  return {
    name: facebookUser.name,
    email: facebookUser.email,
    picture: facebookUser.picture?.data?.url,
    provider: 'facebook',
    emailVerified: true,
    isAdmin: false, // Assuming not admin by default for now
  };
}

/**
 * Convert a locally registered user to our unified User type
 */
export function normalizeLocalUser(localUser: UserRow | LocalUser): User {
  return {
    name: localUser.name,
    email: localUser.email,
    provider: 'local',
    localAccountEmailVerified: localUser.localAccountEmailVerified,
    isAdmin: localUser.isAdmin,
  };
}

export async function requireAdminSession(event: H3Event, opts: { statusCode?: number, message?: string } = {}): Promise<UserSessionRequired> {
  const userSession = await requireUserSession(event)
  const { user } = userSession

  if (user.isAdmin === false) {
    throw createError({
      statusCode: opts.statusCode || 403,
      message: opts.message || 'Unauthorized',
    })
  }

  return userSession as UserSessionRequired
}