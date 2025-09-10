import { useDB } from '~~/server/database';
import { products } from '~~/server/database/schema';
import type { Product } from '~~/types';
import { eq } from 'drizzle-orm';
import { requireAdminSession } from '~~/server/utils/auth';

const unableToUpdateProductError = createError({
  statusCode: 422,
  message: 'Unable to save the product. Please fill in all fields, ensure the product has an image, and enter a valid price greater than 0.',
})

export default defineEventHandler(async (event) => {
  await requireAdminSession(event);
  const id = parseInt(event.context.params!.id);
  const { createdAt, updatedAt, ...updatesWithoutTimeStamp } = await readBody(event);

  try {
    const updatedProduct = await useDB().update(products)
      .set(updatesWithoutTimeStamp)
      .where(eq(products.id, id))
      .returning()
      .get();

    setResponseStatus(event, 200);
    return updatedProduct as Product;
  } catch (error) {
    throw unableToUpdateProductError;
  }
});