import { useDB } from '~~/server/database';
import { products } from '~~/server/database/schema';
import type { Product } from '~~/types';
import { eq } from 'drizzle-orm';

export default defineEventHandler(async (event) => {
  const id = parseInt(event.context.params!.id);
  const { createdAt, updatedAt, ...updatesWithoutTimeStamp } = await readBody(event);;


  const db = useDB();
  const updatedProduct: Product[] = await db.update(products).set(updatesWithoutTimeStamp).where(eq(products.id, id)).returning();
  if (!updatedProduct) {
    throw new Error('Product not found');
  }

  return updatedProduct[0] as Product;
});