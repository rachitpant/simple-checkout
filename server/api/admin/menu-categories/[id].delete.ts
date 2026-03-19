import { useDB } from '~~/server/database';
import { menuCategories, menuItems } from '~~/server/database/schema';
import { requireAdminSession } from '~~/server/utils/auth';
import { eq, count } from 'drizzle-orm';

export default defineEventHandler(async (event) => {
  await requireAdminSession(event);

  const id = parseInt(event.context.params!.id);
  if (isNaN(id)) {
    throw createError({ statusCode: 400, message: 'Invalid category ID.' });
  }

  // Check if any menu items are assigned to this category
  const itemCount = await useDB()
    .select({ count: count() })
    .from(menuItems)
    .where(eq(menuItems.categoryId, id))
    .get();

  if (itemCount && itemCount.count > 0) {
    throw createError({
      statusCode: 422,
      message: `Cannot delete category: ${itemCount.count} menu item(s) are still assigned to it. Reassign or delete them first.`,
    });
  }

  const deleted = await useDB().delete(menuCategories)
    .where(eq(menuCategories.id, id))
    .returning()
    .get();

  if (!deleted) {
    throw createError({ statusCode: 404, message: 'Category not found.' });
  }

  return { success: true };
});
