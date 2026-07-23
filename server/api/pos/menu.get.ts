import { asc } from 'drizzle-orm'
import { useDB } from '~~/server/database'
import { menuCategories, menuItems } from '~~/server/database/schema'
import { requirePosUser } from '~~/server/utils/posAuth'

// Full menu for the POS — categories + every non-deleted item, INCLUDING
// hidden and unavailable ones. The Inventory (86) screen needs the hidden /
// out-of-stock rows to show them; the order grid filters to available+visible
// on the client. See growdaddy-pos/docs/BUILD_CONTRACT.md §3.
export default defineEventHandler(async (event) => {
  await requirePosUser(event)
  const db = useDB()

  const [categories, items] = await Promise.all([
    db.select().from(menuCategories).orderBy(asc(menuCategories.sortOrder)).all(),
    db.select().from(menuItems).orderBy(asc(menuItems.sortOrder)).all()
  ])

  return {
    categories: categories.map(c => ({
      id: c.id,
      name: c.name,
      sortOrder: c.sortOrder,
      visible: c.visible
    })),
    items: items.map(i => ({
      id: i.id,
      name: i.name,
      shortName: i.shortName,
      price: i.price,
      image: i.image,
      categoryId: i.categoryId,
      available: i.available,
      hidden: i.hidden,
      availableStartTime: i.availableStartTime,
      availableEndTime: i.availableEndTime,
      availableDays: i.availableDays,
      options: i.options
    }))
  }
})
