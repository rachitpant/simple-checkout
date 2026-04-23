import { eq } from 'drizzle-orm'
import { useDB } from '~~/server/database'
import { serviceChargeTaxCategories, serviceChargeTaxItemOverrides } from '~~/server/database/schema'
import { requireAdminSession } from '~~/server/utils/auth'

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)

  const id = parseInt(event.context.params!.id)
  if (isNaN(id)) {
    throw createError({ statusCode: 400, message: 'Invalid service charge tax category ID' })
  }

  const db = useDB()
  const category = await db.select().from(serviceChargeTaxCategories).where(eq(serviceChargeTaxCategories.id, id)).get()

  if (!category) {
    throw createError({ statusCode: 404, message: 'Service charge tax category not found' })
  }

  const overrides = await db.select().from(serviceChargeTaxItemOverrides).where(eq(serviceChargeTaxItemOverrides.serviceChargeTaxCategoryId, id))

  return { data: { ...category, overrides } }
})
