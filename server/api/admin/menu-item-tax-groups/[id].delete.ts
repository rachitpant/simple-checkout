import { eq } from 'drizzle-orm'
import { useDB } from '~~/server/database'
import { menuItemTaxGroups, menuItems } from '~~/server/database/schema'
import { requireAdminSession } from '~~/server/utils/auth'

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)
  const id = parseInt(event.context.params!.id)
  if (isNaN(id)) throw createError({ statusCode: 400, message: 'Invalid ID' })

  const db = useDB()

  // Check if any menu items are assigned to this group
  const inUse = await db.select({ id: menuItems.id }).from(menuItems)
    .where(eq(menuItems.taxGroupId, id))
    .get()
  if (inUse) throw createError({ statusCode: 409, message: 'This tax group is assigned to one or more menu items and cannot be deleted.' })

  await db.delete(menuItemTaxGroups).where(eq(menuItemTaxGroups.id, id))
  return { success: true }
})
