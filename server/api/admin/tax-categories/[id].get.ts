import { eq } from 'drizzle-orm'
import { useDB } from '~~/server/database'
import { taxCategories, taxItemOverrides } from '~~/server/database/schema'
import { requireAdminSession } from '~~/server/utils/auth'

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)

  const id = parseInt(event.context.params!.id)
  if (isNaN(id)) {
    throw createError({ statusCode: 400, message: 'Invalid tax category ID' })
  }

  const db = useDB()
  const category = await db.select().from(taxCategories).where(eq(taxCategories.id, id)).get()

  if (!category) {
    throw createError({ statusCode: 404, message: 'Tax category not found' })
  }

  const overrides = await db.select().from(taxItemOverrides).where(eq(taxItemOverrides.taxCategoryId, id))

  return { data: { ...category, overrides } }
})
