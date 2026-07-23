import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDB } from '~~/server/database'
import { posUsers } from '~~/server/database/schema'
import { requirePosUser, posUserDTO } from '~~/server/utils/posAuth'

// Update a staff member's per-user permission overrides. Gated on manageUsers
// (managers + admins). The web-linked super admin (role 'admin') is locked to
// full access and can't be edited here.
const bodySchema = z.object({ permissions: z.record(z.string(), z.boolean()) })

export default defineEventHandler(async (event) => {
  const { posUser } = await requirePosUser(event)
  let perms: Record<string, boolean> = {}
  try { perms = JSON.parse(posUser.permissions) } catch { /* empty */ }
  if (posUser.role !== 'admin' && !perms.manageUsers) {
    throw createError({ statusCode: 403, message: 'You need the manage-users permission.' })
  }

  const id = parseInt(event.context.params!.id ?? '', 10)
  if (!Number.isFinite(id)) throw createError({ statusCode: 400, message: 'Bad user id' })

  const parsed = bodySchema.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 400, message: 'permissions required' })

  const target = await useDB().select().from(posUsers).where(eq(posUsers.id, id)).get()
  if (!target) throw createError({ statusCode: 404, message: 'User not found' })
  if (target.role === 'admin') {
    throw createError({ statusCode: 409, message: 'Super admins have full access — not editable' })
  }

  const updated = await useDB().update(posUsers)
    .set({ permissions: JSON.stringify(parsed.data.permissions), updatedAt: new Date() })
    .where(eq(posUsers.id, id))
    .returning().get()
  return posUserDTO(updated)
})
