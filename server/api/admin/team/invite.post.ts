import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDB } from '~~/server/database'
import { users, adminPermissions, restaurantSettings, teamInvitations } from '~~/server/database/schema'
import { requireSuperAdminSession } from '~~/server/utils/auth'
import { generateInviteToken, INVITE_TOKEN_EXPIRY, generatePasswordResetUrl, buildInviteUrls } from '~~/server/utils/emailVerification'
import { sendTeamInviteEmail, sendTeamInviteExistingUserEmail } from '~~/server/services/teamInviteEmail'
import { ROLE_LABELS, DEFAULT_SUB_ADMIN_PERMISSIONS } from '~~/types'
import type { AdminRole } from '~~/types'

const inviteSchema = z.object({
  email: z.string().email(),
  name: z.string().min(1),
  role: z.enum(['super_admin', 'sub_admin', 'cpa']),
  permissions: z.object({
    menuEditing: z.boolean(),
    customers: z.boolean(),
    orderEdit: z.boolean(),
    orderRefund: z.boolean(),
    coupons: z.boolean(),
    taxRates: z.boolean(),
    tips: z.boolean()
  }).optional()
})

export default defineEventHandler(async (event) => {
  await requireSuperAdminSession(event)

  const body = await readBody(event)
  const parsed = inviteSchema.safeParse(body)
  if (!parsed.success) {
    throw createError({ statusCode: 400, message: parsed.error.errors[0]?.message || 'Invalid input' })
  }

  const { email, name, role, permissions } = parsed.data
  const lowercaseEmail = email.toLowerCase()
  const db = useDB()

  const settings = await db.select().from(restaurantSettings).where(eq(restaurantSettings.id, 1)).get()
  const restaurantName = settings?.restaurantName || 'The Restaurant'

  const existing = await db.select().from(users).where(eq(users.email, lowercaseEmail)).get()
  if (existing) {
    const isVerified = existing.emailVerified || existing.localAccountEmailVerified
    const hasAdminRole = existing.isSuperAdmin || existing.isSubAdmin || existing.isCpa
    if (hasAdminRole) {
      throw createError({ statusCode: 409, message: 'A user with this email already exists.' })
    }
    if (isVerified) {
      // Existing verified user — set roles/permissions directly, send login email
      const now = new Date()
      await db.update(users).set({
        isSuperAdmin: role === 'super_admin',
        isSubAdmin: role === 'sub_admin',
        isCpa: role === 'cpa',
        updatedAt: now
      }).where(eq(users.id, existing.id))

      if (role === 'sub_admin') {
        const perms = permissions ?? DEFAULT_SUB_ADMIN_PERMISSIONS
        await db.insert(adminPermissions)
          .values({ userId: existing.id, ...perms, createdAt: now, updatedAt: now })
          .onConflictDoUpdate({ target: adminPermissions.userId, set: { ...perms, updatedAt: now } })
      }
      else {
        await db.delete(adminPermissions).where(eq(adminPermissions.userId, existing.id))
      }

      const { baseUrl } = buildInviteUrls(event, lowercaseEmail)
      const loginUrl = `${baseUrl}/?action=login&email=${encodeURIComponent(lowercaseEmail)}`
      try {
        await sendTeamInviteExistingUserEmail(event, {
          to: lowercaseEmail,
          inviteeName: existing.name || lowercaseEmail,
          restaurantName,
          role: ROLE_LABELS[role as AdminRole],
          loginUrl
        })
      }
      catch (err) {
        console.error('Failed to send existing user team invite email (non-fatal):', err)
      }

      return { data: { id: existing.id, email: lowercaseEmail, name: existing.name, role } }
    }
  }

  const now = new Date()
  let invitedUser: typeof users.$inferSelect

  if (existing) {
    // Re-invite a previously cancelled user — update their record in place
    await db.update(users).set({
      name,
      isSuperAdmin: role === 'super_admin',
      isSubAdmin: role === 'sub_admin',
      isCpa: role === 'cpa',
      updatedAt: now
    }).where(eq(users.id, existing.id))
    invitedUser = { ...existing, name, isSuperAdmin: role === 'super_admin', isSubAdmin: role === 'sub_admin', isCpa: role === 'cpa' }
  }
  else {
    const [newUser] = await db.insert(users).values({
      email: lowercaseEmail,
      name,
      hashedPassword: null,
      emailVerified: false,
      localAccountEmailVerified: false,
      isSuperAdmin: role === 'super_admin',
      isSubAdmin: role === 'sub_admin',
      isCpa: role === 'cpa',
      createdAt: now,
      updatedAt: now
    }).returning()

    if (!newUser) throw createError({ statusCode: 500, message: 'Failed to create user' })
    invitedUser = newUser
  }

  if (role === 'sub_admin') {
    const perms = permissions ?? DEFAULT_SUB_ADMIN_PERMISSIONS
    await db.insert(adminPermissions)
      .values({ userId: invitedUser.id, ...perms, createdAt: now, updatedAt: now })
      .onConflictDoUpdate({ target: adminPermissions.userId, set: { ...perms, updatedAt: now } })
  }

  const { baseUrl, googleSignInUrl } = buildInviteUrls(event, lowercaseEmail)
  const token = await generateInviteToken(lowercaseEmail, '/')
  const acceptUrl = generatePasswordResetUrl(baseUrl, token)

  const expiresAt = new Date(Date.now() + INVITE_TOKEN_EXPIRY * 1000)
  await db.insert(teamInvitations).values({ userId: invitedUser.id, token, expiresAt })

  try {
    await sendTeamInviteEmail(event, {
      to: lowercaseEmail,
      inviteeName: name,
      restaurantName,
      role: ROLE_LABELS[role as AdminRole],
      resetUrl: acceptUrl,
      googleSignInUrl
    })
  }
  catch (err) {
    console.error('Failed to send team invite email (non-fatal):', err)
  }

  return { data: { id: invitedUser.id, email: lowercaseEmail, name, role } }
})
