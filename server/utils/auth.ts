import type { H3Event } from 'h3'
import { eq } from 'drizzle-orm'
import type { User, UserSessionRequired } from '#auth-utils'
import type { AdminPermissions, UserRow } from '~~/types'
import { adminPermissions as adminPermissionsTable } from '~~/server/database/schema'
import { useDB } from '~~/server/database'

type GoogleUser = {
  sub: string
  name: string
  given_name: string
  family_name: string
  picture: string
  email: string
  email_verified: boolean
}

type FacebookUser = {
  id: string
  name: string
  email: string
  picture: {
    data: {
      height: number
      is_silhouette: boolean
      url: string
      width: number
    }
  }
}

type LocalUser = {
  id: string
  name: string
  email: string
  localAccountEmailVerified?: boolean
  isSuperAdmin: boolean
  isSubAdmin: boolean
  isCpa: boolean
  permissions?: AdminPermissions
}

export function normalizeGoogleUser(googleUser: GoogleUser): User {
  return {
    name: googleUser.name,
    email: googleUser.email,
    picture: googleUser.picture,
    provider: 'google',
    emailVerified: googleUser.email_verified,
    givenName: googleUser.given_name,
    familyName: googleUser.family_name,
    isSuperAdmin: false,
    isSubAdmin: false,
    isCpa: false
  }
}

export function normalizeFacebookUser(facebookUser: FacebookUser): User {
  return {
    name: facebookUser.name,
    email: facebookUser.email,
    picture: facebookUser.picture?.data?.url,
    provider: 'facebook',
    emailVerified: true,
    isSuperAdmin: false,
    isSubAdmin: false,
    isCpa: false
  }
}

export function normalizeLocalUser(localUser: UserRow | LocalUser): User {
  return {
    name: localUser.name,
    email: localUser.email,
    provider: 'local',
    localAccountEmailVerified: localUser.localAccountEmailVerified ?? false,
    isSuperAdmin: (localUser as any).isSuperAdmin ?? false,
    isSubAdmin: (localUser as any).isSubAdmin ?? false,
    isCpa: (localUser as any).isCpa ?? false,
    permissions: (localUser as any).permissions
  }
}

export async function loadUserWithPermissions(user: UserRow): Promise<User> {
  const normalized = normalizeLocalUser(user)
  if (user.isSubAdmin) {
    const db = useDB()
    const perms = await db.select().from(adminPermissionsTable).where(eq(adminPermissionsTable.userId, user.id)).get()
    if (perms) {
      normalized.permissions = {
        menuEditing: perms.menuEditing,
        customers: perms.customers,
        orderEdit: perms.orderEdit,
        orderRefund: perms.orderRefund,
        coupons: perms.coupons,
        taxRates: perms.taxRates,
        tips: perms.tips
      }
    }
  }
  return normalized
}

export function isAnyAdmin(user: User): boolean {
  return user.isSuperAdmin || user.isSubAdmin || user.isCpa
}

export function adminRedirectUrl(user: User): string {
  if (user.isSuperAdmin) return '/admin'
  if (user.isSubAdmin) return '/admin/orders'
  return '/admin/tips'
}

export async function requireAdminSession(event: H3Event, opts: { statusCode?: number, message?: string } = {}): Promise<UserSessionRequired> {
  const userSession = await requireUserSession(event)
  const { user } = userSession

  if (!isAnyAdmin(user)) {
    throw createError({
      statusCode: opts.statusCode || 403,
      message: opts.message || 'Unauthorized'
    })
  }

  return userSession as UserSessionRequired
}

export async function requireSuperAdminSession(event: H3Event): Promise<UserSessionRequired> {
  const userSession = await requireUserSession(event)
  const { user } = userSession

  if (!user.isSuperAdmin) {
    throw createError({ statusCode: 403, message: 'Unauthorized' })
  }

  return userSession as UserSessionRequired
}

type PermissionKey = keyof AdminPermissions

export async function requirePermission(event: H3Event, permission: PermissionKey): Promise<UserSessionRequired> {
  const userSession = await requireAdminSession(event)
  const { user } = userSession

  if (user.isSuperAdmin) return userSession as UserSessionRequired
  if (user.isCpa) throw createError({ statusCode: 403, message: 'Unauthorized' })

  if (!user.permissions?.[permission]) {
    throw createError({ statusCode: 403, message: 'You do not have permission to perform this action.' })
  }

  return userSession as UserSessionRequired
}
