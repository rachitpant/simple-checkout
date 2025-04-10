import { useDB } from '~~/server/database';
import { products } from '~~/server/database/schema';
import type { Product } from '~~/types';

export default defineEventHandler(async (event) => {
  const result = await useDB().select().from(products).all();
  return result as Product[];
}); 