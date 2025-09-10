import { useDB } from '~~/server/database';
import { products } from '~~/server/database/schema';
import type { Product } from '~~/types';
import { requireAdminSession } from '~~/server/utils/auth';

const unableToAddProductError = createError({
  statusCode: 422,
  // This message is intentionally vague to prevent user enumeration attacks.
  message: 'Unable to add the product. Please fill in all fields, ensure the product has an image, and enter a valid price greater than 0.',
})

export default eventHandler(async (event) => {
  await requireAdminSession(event);
  type NewProduct = typeof products.$inferInsert;
  const newProduct: NewProduct = await readBody(event);
  try {
    const result = await useDB().insert(products).values(newProduct).returning().get();
    setResponseStatus(event, 201)
    return result as Product;
  } catch (error) {
    throw unableToAddProductError;
  }
});