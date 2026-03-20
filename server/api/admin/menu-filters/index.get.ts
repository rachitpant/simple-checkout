import { useDB } from '~~/server/database';
import { menuFilters } from '~~/server/database/schema';
import { requireAdminSession } from '~~/server/utils/auth';
import { asc } from 'drizzle-orm';

export default defineEventHandler(async (event) => {
  await requireAdminSession(event);
  const result = await useDB().select().from(menuFilters).orderBy(asc(menuFilters.sortOrder)).all();
  return { data: result };
});
