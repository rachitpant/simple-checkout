import { useDB } from '~~/server/database';
import { products } from '~~/server/database/schema';
import type { Product } from '~~/types';
import { eq } from 'drizzle-orm';

export default eventHandler(async (event) => {
  const stockUpdates = await readBody(event) as { id: number, available_quantity: number }[];

  const db = useDB();

  // Start a transaction
  await db.transaction(async (trx) => {
    for (const update of stockUpdates) {
      await trx
        .update(products)
        .set({ available_quantity: update.available_quantity })
        .where(eq(products.id, update.id))
    }
  });

  // Fetch and return the updated products
  const updatedProducts = await db.select().from(products).all();
  return updatedProducts as Product[];
});