import { useDB } from '~~/server/database';
import { menuCategories, menuItems } from '~~/server/database/schema';
import { eq, asc, and } from 'drizzle-orm';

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

  // Group items by category
  const menu = categories.map(category => ({
    ...category,
    items: items.filter(item => item.categoryId === category.id),
  }));

  // Add uncategorized items (categoryId is null)
  const uncategorized = items.filter(item => item.categoryId === null);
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
