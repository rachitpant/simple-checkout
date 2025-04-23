import { useDB } from '~~/server/database';
import { products } from '~~/server/database/schema';
import type { Product } from '~~/types';

export default eventHandler(async (event) => {
  //TODO Check if user is admin and return all or filtered ( not hidden) products.
  const result: Product[] = await useDB().select().from(products).all();
  return result as Product[];
});