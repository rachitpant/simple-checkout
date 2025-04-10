import { useDB } from '~~/server/database';
import { products } from '~~/server/database/schema';
import type { Product } from '~~/types';

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const result = await useDB().insert(products).values(body);
  return result as Product;
}); 