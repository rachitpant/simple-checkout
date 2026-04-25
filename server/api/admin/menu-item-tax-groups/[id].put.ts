import { eq } from 'drizzle-orm'
import { useDB } from '~~/server/database'
import { menuItemTaxGroups } from '~~/server/database/schema'
import { requireAdminSession } from '~~/server/utils/auth'

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)
  const id = parseInt(event.context.params!.id)
  if (isNaN(id)) throw createError({ statusCode: 400, message: 'Invalid ID' })

  const { name, description } = await readBody(event)
  if (!name?.trim()) throw createError({ statusCode: 400, message: 'Name is required' })

  const db = useDB()
  const updated = await db.update(menuItemTaxGroups)
    .set({ name: name.trim(), description: description?.trim() || null, updatedAt: new Date() })
    .where(eq(menuItemTaxGroups.id, id))
    .returning()
    .get()

  if (!updated) throw createError({ statusCode: 404, message: 'Tax group not found' })
  return { data: updated }
})
