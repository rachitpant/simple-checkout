import { useDB } from '~~/server/database';
import { menuCategories, menuItems, menuFilters, menuItemFilters } from '~~/server/database/schema';
import { eq, asc } from 'drizzle-orm';

export default defineEventHandler(async () => {
  const db = useDB();

  // Fetch visible categories
  const categories = await db.select()
    .from(menuCategories)
    .where(eq(menuCategories.visible, true))
    .orderBy(asc(menuCategories.sortOrder))
    .all();

  // Fetch non-hidden menu items
  const items = await db.select()
    .from(menuItems)
    .where(eq(menuItems.hidden, false))
    .orderBy(asc(menuItems.sortOrder))
    .all();

  // Fetch all item-filter associations with filter details
  const itemFilterRows = await db.select({
    menuItemId: menuItemFilters.menuItemId,
    filter: menuFilters,
  })
    .from(menuItemFilters)
    .innerJoin(menuFilters, eq(menuItemFilters.filterId, menuFilters.id))
    .orderBy(asc(menuFilters.sortOrder))
    .all();

  // Build a map of menuItemId -> filters[]
  const filterMap = new Map<number, typeof menuFilters.$inferSelect[]>();
  for (const row of itemFilterRows) {
    if (!filterMap.has(row.menuItemId)) filterMap.set(row.menuItemId, []);
    filterMap.get(row.menuItemId)!.push(row.filter);
  }

  // Attach filters to items
  const itemsWithFilters = items.map(item => ({
    ...item,
    filters: filterMap.get(item.id) || [],
  }));

  // Group items by category
  const menu = categories.map(category => ({
    ...category,
    items: itemsWithFilters.filter(item => item.categoryId === category.id),
  }));

  // Add uncategorized items (categoryId is null)
  const uncategorized = itemsWithFilters.filter(item => item.categoryId === null);
  if (uncategorized.length > 0) {
    menu.push({
      id: 0,
      name: 'Other',
      description: null,
      sortOrder: 999,
      visible: true,
      createdAt: new Date(),
      updatedAt: new Date(),
      items: uncategorized,
    });
  }

  return { data: menu };
});
