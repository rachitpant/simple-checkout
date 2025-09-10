import { useDB } from '~~/server/database';
import { products } from '~~/server/database/schema';
import type { Product } from '~~/types';
import { eq } from 'drizzle-orm';
import { BatchItem } from 'drizzle-orm/batch';
import { requireAdminSession } from '~~/server/utils/auth';

export default eventHandler(async (event) => {
  await requireAdminSession(event);
  const stockUpdates = await readBody(event) as { id: number, available_quantity: number }[];

  const db = useDB();


  // Prepare the batch items
  const batchItems: BatchItem<'sqlite'>[] = stockUpdates.map(update =>
    db.update(products)
      .set({ available_quantity: update.available_quantity })
      .where(eq(products.id, update.id)) as BatchItem<'sqlite'>
  );

  // Execute all update statements in a batch
  if (batchItems.length > 0) {
    await db.batch([batchItems[0], ...batchItems.slice(1)]);
  }

  // Fetch the updated products after the batch operation
  const updatedProducts = await db.select().from(products).all();

  return updatedProducts as Product[];
});