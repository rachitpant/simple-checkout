import { and, eq, isNull } from 'drizzle-orm'
import { useDB } from '~~/server/database'
import { users, adminPermissions, posUsers, teamInvitations } from '~~/server/database/schema'
import { requireSuperAdminSession } from '~~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const session = await requireSuperAdminSession(event)
  const targetId = parseInt(getRouterParam(event, 'id') || '')
  if (isNaN(targetId)) throw createError({ statusCode: 400, message: 'Invalid id' })

  const currentUserId = parseInt(session.secure?.userId || '0')
  if (targetId === currentUserId) {
    throw createError({ statusCode: 400, message: 'You cannot remove yourself.' })
  }

  const db = useDB()
  const target = await db.select().from(users).where(eq(users.id, targetId)).get()
  if (!target) throw createError({ statusCode: 404, message: 'User not found' })

  if (target.isSuperAdmin) {
    const superAdminCount = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.isSuperAdmin, true))
      .all()

    if (superAdminCount.length <= 1) {
      throw createError({ statusCode: 400, message: 'There must be at least one Full Admin.' })
    }
  }

  // Cancel pending invite tokens
  await db.update(teamInvitations).set({ cancelledAt: new Date() }).where(
    and(eq(teamInvitations.userId, targetId), isNull(teamInvitations.cancelledAt), isNull(teamInvitations.usedAt))
  )

  // Clear permissions
  await db.delete(adminPermissions).where(eq(adminPermissions.userId, targetId))

  // Removing a team member also removes their POS admin account entirely
  await db.delete(posUsers).where(eq(posUsers.webUserId, targetId))

  await db.update(users).set({
    isSuperAdmin: false,
    isSubAdmin: false,
    isCpa: false,
    updatedAt: new Date()
  }).where(eq(users.id, targetId))

  return { success: true }
})
