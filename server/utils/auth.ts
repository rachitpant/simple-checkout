// utils/auth.ts
import { User } from '#auth-utils'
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
  emailVerified?: boolean;
}

/**
 * Convert a Google OAuth response to our unified User type
 */
export function normalizeGoogleUser(googleUser: GoogleUser): User {
  return {
    id: googleUser.sub,
    name: googleUser.name,
    email: googleUser.email,
    picture: googleUser.picture,
    provider: 'google',
    emailVerified: googleUser.email_verified,
    givenName: googleUser.given_name,
    familyName: googleUser.family_name
  };
}

/**
 * Convert a Facebook OAuth response to our unified User type
 */
export function normalizeFacebookUser(facebookUser: FacebookUser): User {
  return {
    id: facebookUser.id,
    name: facebookUser.name,
    email: facebookUser.email,
    picture: facebookUser.picture?.data?.url,
    provider: 'facebook'
  };
}

/**
 * Convert a locally registered user to our unified User type
 */
export function normalizeLocalUser(localUser: LocalUser): User {
  return {
    id: localUser.id,
    name: localUser.name,
    email: localUser.email,
    provider: 'local',
    emailVerified: localUser.emailVerified
  };
}