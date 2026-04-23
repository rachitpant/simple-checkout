import { eq } from 'drizzle-orm'
import { useDB } from '~~/server/database'
import { tipTaxCategories, tipTaxItemOverrides } from '~~/server/database/schema'
import { requireAdminSession } from '~~/server/utils/auth'

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)

  const id = parseInt(event.context.params!.id)
  if (isNaN(id)) {
    throw createError({ statusCode: 400, message: 'Invalid tip tax category ID' })
  }

  const db = useDB()
  const category = await db.select().from(tipTaxCategories).where(eq(tipTaxCategories.id, id)).get()

  if (!category) {
    throw createError({ statusCode: 404, message: 'Tip tax category not found' })
  }

  const overrides = await db.select().from(tipTaxItemOverrides).where(eq(tipTaxItemOverrides.tipTaxCategoryId, id))

  return { data: { ...category, overrides } }
})
