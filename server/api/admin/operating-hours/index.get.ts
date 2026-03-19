import { useDB } from '~~/server/database';
import { operatingHours } from '~~/server/database/schema';
import { requireAdminSession } from '~~/server/utils/auth';
import { asc } from 'drizzle-orm';

export default defineEventHandler(async (event) => {
  await requireAdminSession(event);
  const result = await useDB().select().from(operatingHours).orderBy(asc(operatingHours.dayOfWeek)).all();
  return { data: result };
});
