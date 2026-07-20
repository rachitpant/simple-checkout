import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDB } from '~~/server/database'
import { users, adminPermissions, posUsers } from '~~/server/database/schema'
import { requireSuperAdminSession } from '~~/server/utils/auth'
import { DEFAULT_SUB_ADMIN_PERMISSIONS } from '~~/types'

const updateSchema = z.object({
  role: z.enum(['super_admin', 'sub_admin', 'cpa']).optional(),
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
  const targetId = parseInt(getRouterParam(event, 'id') || '')
  if (isNaN(targetId)) throw createError({ statusCode: 400, message: 'Invalid id' })

  const body = await readBody(event)
  const parsed = updateSchema.safeParse(body)
  if (!parsed.success) {
    throw createError({ statusCode: 400, message: parsed.error.errors[0]?.message || 'Invalid input' })
  }

  const { role, permissions } = parsed.data
  const db = useDB()

  const target = await db.select().from(users).where(eq(users.id, targetId)).get()
  if (!target) throw createError({ statusCode: 404, message: 'User not found' })
  if (!target.isSuperAdmin && !target.isSubAdmin && !target.isCpa) {
    throw createError({ statusCode: 400, message: 'User is not a team member' })
  }

  const now = new Date()

  if (role) {
    if (target.isSuperAdmin && role !== 'super_admin') {
      const superAdmins = await db.select({ id: users.id }).from(users).where(eq(users.isSuperAdmin, true)).all()
      if (superAdmins.length <= 1) {
        throw createError({ statusCode: 400, message: 'There must be at least one Full Admin.' })
      }
    }

    await db.update(users).set({
      isSuperAdmin: role === 'super_admin',
      isSubAdmin: role === 'sub_admin',
      isCpa: role === 'cpa',
      updatedAt: now
    }).where(eq(users.id, targetId))

    // Demoting a Full Admin deletes their POS admin account outright —
    // POS access for demoted admins is removal, never a silent downgrade.
    if (target.isSuperAdmin && role !== 'super_admin') {
      await db.delete(posUsers).where(eq(posUsers.webUserId, targetId))
    }

    if (role === 'sub_admin') {
      const perms = permissions ?? DEFAULT_SUB_ADMIN_PERMISSIONS
      await db.insert(adminPermissions)
        .values({ userId: targetId, ...perms, createdAt: now, updatedAt: now })
        .onConflictDoUpdate({ target: adminPermissions.userId, set: { ...perms, updatedAt: now } })
    }
    else {
      await db.delete(adminPermissions).where(eq(adminPermissions.userId, targetId))
    }
  }
  else if (permissions) {
    await db.insert(adminPermissions)
      .values({ userId: targetId, ...permissions, createdAt: now, updatedAt: now })
      .onConflictDoUpdate({ target: adminPermissions.userId, set: { ...permissions, updatedAt: now } })
  }

  return { success: true }
})
