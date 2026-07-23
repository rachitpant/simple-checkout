import { eq } from 'drizzle-orm'
import { useDB } from '~~/server/database'
import { posUsers } from '~~/server/database/schema'
import { requirePosUser } from '~~/server/utils/posAuth'

// Remove a saved login (deactivate the staff member). Gated on manageUsers.
// The web-linked super admin can't be removed here (managed from the web team
// page); a user can't remove themselves.
export default defineEventHandler(async (event) => {
  const { posUser } = await requirePosUser(event)
  let perms: Record<string, boolean> = {}
  try { perms = JSON.parse(posUser.permissions) } catch { /* empty */ }
  if (posUser.role !== 'admin' && !perms.manageUsers) {
    throw createError({ statusCode: 403, message: 'You need the manage-users permission.' })
  }

  const id = parseInt(event.context.params!.id ?? '', 10)
  if (!Number.isFinite(id)) throw createError({ statusCode: 400, message: 'Bad user id' })

  const target = await useDB().select().from(posUsers).where(eq(posUsers.id, id)).get()
  if (!target) throw createError({ statusCode: 404, message: 'User not found' })
  if (target.role === 'admin') {
    throw createError({ statusCode: 409, message: 'Super admins are managed from the web team page' })
  }
  if (target.id === posUser.id) {
    throw createError({ statusCode: 409, message: "You can't remove your own login" })
  }

  await useDB().update(posUsers).set({ isActive: false, updatedAt: new Date() })
    .where(eq(posUsers.id, id)).run()
  return { ok: true }
})
