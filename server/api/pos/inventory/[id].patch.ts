import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDB } from '~~/server/database'
import { menuItems } from '~~/server/database/schema'
import { requirePosUser } from '~~/server/utils/posAuth'

const bodySchema = z.object({ available: z.boolean() })

// POS availability toggle (86 / restore). Only the `available` flag is
// writable here — names, prices, images and schedules stay web-admin only.
// Gated on the `inventory` permission (admins always pass). Temporary
// (until-day-close) 86s are a client annotation for now; server-side
// restore-at persistence is a separate task.
export default defineEventHandler(async (event) => {
  const { posUser } = await requirePosUser(event)

  let perms: Record<string, boolean> = {}
  try { perms = JSON.parse(posUser.permissions) } catch { /* empty */ }
  if (posUser.role !== 'admin' && !perms.inventory) {
    throw createError({ statusCode: 403, message: 'You need the inventory permission to 86 items.' })
  }

  const id = parseInt(event.context.params!.id ?? '', 10)
  if (!Number.isFinite(id)) throw createError({ statusCode: 400, message: 'Bad item id' })

  const parsed = bodySchema.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 400, message: 'available (boolean) required' })

  const updated = await useDB().update(menuItems)
    .set({ available: parsed.data.available })
    .where(eq(menuItems.id, id))
    .returning()
    .get()

  if (!updated) throw createError({ statusCode: 404, message: 'Item not found' })
  return { id: updated.id, available: updated.available }
})
