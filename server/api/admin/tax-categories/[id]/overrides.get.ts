import { eq } from 'drizzle-orm'
import { useDB } from '~~/server/database'
import { taxItemOverrides, menuItems } from '~~/server/database/schema'
import { requireAdminSession } from '~~/server/utils/auth'

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)

  const id = parseInt(event.context.params!.id)
  if (isNaN(id)) {
    throw createError({ statusCode: 400, message: 'Invalid tax category ID' })
  }

  const db = useDB()
  const overrides = await db.select({
    id: taxItemOverrides.id,
    taxCategoryId: taxItemOverrides.taxCategoryId,
    menuItemId: taxItemOverrides.menuItemId,
    menuItemName: menuItems.name,
    rate: taxItemOverrides.rate,
    rateTakeout: taxItemOverrides.rateTakeout,
    rateDinein: taxItemOverrides.rateDinein,
    isExempt: taxItemOverrides.isExempt
  })
    .from(taxItemOverrides)
    .leftJoin(menuItems, eq(taxItemOverrides.menuItemId, menuItems.id))
    .where(eq(taxItemOverrides.taxCategoryId, id))

  return { data: overrides }
})
