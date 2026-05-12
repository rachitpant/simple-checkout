import type { AdminPermissions } from './index'

declare module '#auth-utils' {
  interface User {
    name: string
    email: string
    picture?: string
    phone?: string
    provider: 'google' | 'facebook' | 'local'
    emailVerified?: boolean
    localAccountEmailVerified?: boolean
    givenName?: string
    familyName?: string
    stripeCustomerId?: string
    isSuperAdmin: boolean
    isSubAdmin: boolean
    isCpa: boolean
    permissions?: AdminPermissions
  }

  interface UserSession {
    user: User
  }

  interface SecureSessionData {
    userId: string
    authProvider: 'google' | 'facebook' | 'local'
  }
}

export {}
