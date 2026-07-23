import { useDB } from '~~/server/database'
import { posRolePresets } from '~~/server/database/schema'
import { requirePosUser } from '~~/server/utils/posAuth'

// Role permission presets (defaults for new logins of each role).
export default defineEventHandler(async (event) => {
  await requirePosUser(event)
  const rows = await useDB().select().from(posRolePresets).all()
  return rows.map((r) => {
    let permissions: Record<string, boolean> = {}
    try { permissions = JSON.parse(r.permissions) } catch { /* empty */ }
    return { role: r.role, permissions }
  })
})
