import { useDB } from '~~/server/database';
import { menuFilters } from '~~/server/database/schema';
import { requireAdminSession } from '~~/server/utils/auth';
import { eq } from 'drizzle-orm';

export default defineEventHandler(async (event) => {
  await requireAdminSession(event);

  const id = parseInt(event.context.params!.id);
  if (isNaN(id)) {
    throw createError({ statusCode: 400, message: 'Invalid filter ID.' });
  }

  // Cascade delete will remove junction rows automatically
  const deleted = await useDB().delete(menuFilters)
    .where(eq(menuFilters.id, id))
    .returning()
    .get();

  if (!deleted) {
    throw createError({ statusCode: 404, message: 'Filter not found.' });
  }

  return { success: true };
});
