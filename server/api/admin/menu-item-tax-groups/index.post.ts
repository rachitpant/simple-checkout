import { useDB } from '~~/server/database'
import { menuItemTaxGroups } from '~~/server/database/schema'
import { requireAdminSession } from '~~/server/utils/auth'

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)
  const { name, description } = await readBody(event)
  if (!name?.trim()) throw createError({ statusCode: 400, message: 'Name is required' })

  const db = useDB()
  const maxOrder = await db.select({ sortOrder: menuItemTaxGroups.sortOrder })
    .from(menuItemTaxGroups)
    .orderBy(menuItemTaxGroups.sortOrder)
    .all()
  const nextOrder = maxOrder.length > 0 ? Math.max(...maxOrder.map(r => r.sortOrder)) + 1 : 1

  const group = await db.insert(menuItemTaxGroups).values({
    name: name.trim(),
    description: description?.trim() || null,
    sortOrder: nextOrder
  }).returning().get()

  setResponseStatus(event, 201)
  return { data: group }
})
