import { useDB } from '~~/server/database';
import { coupons } from '~~/server/database/schema';
import { requireAdminSession } from '~~/server/utils/auth';

export default defineEventHandler(async (event) => {
  await requireAdminSession(event);
  const result = await useDB().select().from(coupons).all();
  return { data: result };
});