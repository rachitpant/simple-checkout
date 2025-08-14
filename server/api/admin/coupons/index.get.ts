import { useDB } from '~~/server/database';
import { coupons } from '~~/server/database/schema';

export default defineEventHandler(async (event) => {
  // TODO: Add admin authentication check
  const result = await useDB().select().from(coupons).all();
  return { data: result };
});