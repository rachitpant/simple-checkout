import { useDB } from '~~/server/database'
import { menuItemTaxGroups } from '~~/server/database/schema'
import { requireAdminSession } from '~~/server/utils/auth'

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)
  const db = useDB()
  const groups = await db.select().from(menuItemTaxGroups).orderBy(menuItemTaxGroups.sortOrder)
  return { data: groups }
})
