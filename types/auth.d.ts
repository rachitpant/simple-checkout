declare module '#auth-utils' {
  interface User {
    id: string;
    name: string;
    email: string;
    picture?: string;
    provider: 'google' | 'facebook' | 'local';
    emailVerified?: boolean;
    givenName?: string;
    familyName?: string;
  }

  interface UserSession {
    user: User;
  }

  interface SecureSessionData {
    userId: string;
    authProvider: 'google' | 'facebook' | 'local';
  }
}

export {}