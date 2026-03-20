import { useDB } from '~~/server/database';
import { menuItemFilters } from '~~/server/database/schema';
import { requireAdminSession } from '~~/server/utils/auth';
import { eq } from 'drizzle-orm';
import { z } from 'zod';

const updateFiltersSchema = z.object({
  filterIds: z.array(z.number().int()),
});

export default defineEventHandler(async (event) => {
  await requireAdminSession(event);

  const id = parseInt(event.context.params!.id);
  if (isNaN(id)) {
    throw createError({ statusCode: 400, message: 'Invalid menu item ID.' });
  }

  const body = await readBody(event);
  const { filterIds } = updateFiltersSchema.parse(body);

  const db = useDB();

  // Delete existing associations for this item
  await db.delete(menuItemFilters).where(eq(menuItemFilters.menuItemId, id));

  // Bulk-insert new associations
  if (filterIds.length > 0) {
    await db.insert(menuItemFilters).values(
      filterIds.map(filterId => ({ menuItemId: id, filterId }))
    );
  }

  return { success: true };
});
