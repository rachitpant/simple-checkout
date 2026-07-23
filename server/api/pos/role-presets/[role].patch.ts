import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDB } from '~~/server/database'
import { posRolePresets, posUsers } from '~~/server/database/schema'
import { requirePosUser } from '~~/server/utils/posAuth'

// Edit a role's permission preset (defaults for new logins). Gated on
// manageUsers. `applyToUsers` also overwrites every existing user of that role.
// The web super-admin has no editable preset.
const bodySchema = z.object({
  permissions: z.record(z.string(), z.boolean()),
  applyToUsers: z.boolean().default(false)
})

export default defineEventHandler(async (event) => {
  const { posUser } = await requirePosUser(event)
  let perms: Record<string, boolean> = {}
  try { perms = JSON.parse(posUser.permissions) } catch { /* empty */ }
  if (posUser.role !== 'admin' && !perms.manageUsers) {
    throw createError({ statusCode: 403, message: 'You need the manage-users permission.' })
  }

  const role = event.context.params!.role
  if (!role || role === 'admin') {
    throw createError({ statusCode: 409, message: 'Super admins have full access — no editable preset' })
  }

  const parsed = bodySchema.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 400, message: 'permissions required' })
  const permsJson = JSON.stringify(parsed.data.permissions)

  const db = useDB()
  const existing = await db.select().from(posRolePresets).where(eq(posRolePresets.role, role)).get()
  if (existing) {
    await db.update(posRolePresets).set({ permissions: permsJson }).where(eq(posRolePresets.role, role)).run()
  } else {
    await db.insert(posRolePresets).values({ role, permissions: permsJson }).run()
  }

  let applied = 0
  if (parsed.data.applyToUsers) {
    const res = await db.update(posUsers)
      .set({ permissions: permsJson, updatedAt: new Date() })
      .where(eq(posUsers.role, role)).run()
    applied = res.meta?.changes ?? 0
  }

  return { role, permissions: parsed.data.permissions, applied }
})
