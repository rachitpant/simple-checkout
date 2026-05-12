import { and, eq, isNull } from 'drizzle-orm'
import { useDB } from '~~/server/database'
import { users, adminPermissions, teamInvitations } from '~~/server/database/schema'
import { requireSuperAdminSession } from '~~/server/utils/auth'

export default defineEventHandler(async (event) => {
  await requireSuperAdminSession(event)
  const targetId = parseInt(getRouterParam(event, 'id') || '')
  if (isNaN(targetId)) throw createError({ statusCode: 400, message: 'Invalid id' })

  const db = useDB()
  const target = await db.select().from(users).where(eq(users.id, targetId)).get()
  if (!target) throw createError({ statusCode: 404, message: 'User not found' })

  const isVerified = target.emailVerified || target.localAccountEmailVerified
  if (isVerified) throw createError({ statusCode: 400, message: 'User has already accepted the invitation.' })

  const now = new Date()
  await db.update(teamInvitations).set({ cancelledAt: now }).where(
    and(eq(teamInvitations.userId, targetId), isNull(teamInvitations.cancelledAt), isNull(teamInvitations.usedAt))
  )
  await db.update(users).set({ isSuperAdmin: false, isSubAdmin: false, isCpa: false, updatedAt: now }).where(eq(users.id, targetId))
  await db.delete(adminPermissions).where(eq(adminPermissions.userId, targetId))

  return { success: true }
})
