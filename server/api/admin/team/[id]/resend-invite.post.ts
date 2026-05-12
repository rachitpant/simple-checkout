import { and, eq, isNull } from 'drizzle-orm'
import { useDB } from '~~/server/database'
import { users, restaurantSettings, teamInvitations } from '~~/server/database/schema'
import { requireSuperAdminSession } from '~~/server/utils/auth'
import { generateInviteToken, INVITE_TOKEN_EXPIRY, generatePasswordResetUrl, buildInviteUrls } from '~~/server/utils/emailVerification'
import { sendTeamInviteEmail } from '~~/server/services/teamInviteEmail'
import { ROLE_LABELS } from '~~/types'
import type { AdminRole } from '~~/types'

export default defineEventHandler(async (event) => {
  await requireSuperAdminSession(event)

  const targetId = parseInt(getRouterParam(event, 'id') || '')
  if (isNaN(targetId)) throw createError({ statusCode: 400, message: 'Invalid id' })

  const db = useDB()
  const target = await db.select().from(users).where(eq(users.id, targetId)).get()
  if (!target) throw createError({ statusCode: 404, message: 'User not found' })

  const isVerified = target.emailVerified || target.localAccountEmailVerified
  if (isVerified) throw createError({ statusCode: 400, message: 'User has already accepted their invitation.' })

  const role: AdminRole = target.isSuperAdmin ? 'super_admin' : target.isSubAdmin ? 'sub_admin' : 'cpa'

  // Cancel all existing pending invite tokens for this user
  const now = new Date()
  await db.update(teamInvitations).set({ cancelledAt: now }).where(
    and(eq(teamInvitations.userId, targetId), isNull(teamInvitations.cancelledAt), isNull(teamInvitations.usedAt))
  )

  const settings = await db.select().from(restaurantSettings).where(eq(restaurantSettings.id, 1)).get()
  const restaurantName = settings?.restaurantName || 'The Restaurant'

  const { baseUrl, googleSignInUrl } = buildInviteUrls(event, target.email)
  const token = await generateInviteToken(target.email, '/')
  const acceptUrl = generatePasswordResetUrl(baseUrl, token)

  const expiresAt = new Date(Date.now() + INVITE_TOKEN_EXPIRY * 1000)
  await db.insert(teamInvitations).values({ userId: targetId, token, expiresAt })

  try {
    await sendTeamInviteEmail(event, {
      to: target.email,
      inviteeName: target.name || target.email,
      restaurantName,
      role: ROLE_LABELS[role],
      resetUrl: acceptUrl,
      googleSignInUrl
    })
  }
  catch (err) {
    console.error('Failed to resend team invite email (non-fatal):', err)
  }

  return { success: true }
})
