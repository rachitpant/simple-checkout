import { useDB } from '~~/server/database';
import { menuCategories } from '~~/server/database/schema';
import { requireAdminSession } from '~~/server/utils/auth';
import { z } from 'zod';

const createCategorySchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
  sortOrder: z.number().int().default(0),
  visible: z.boolean().default(true),
});

export default defineEventHandler(async (event) => {
  await requireAdminSession(event);

  try {
    const body = await readBody(event);
    const validated = createCategorySchema.parse(body);

    const newCategory = await useDB().insert(menuCategories)
      .values({
        ...validated,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returning()
      .get();

    setResponseStatus(event, 201);
    return { data: newCategory };
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      throw createError({
        statusCode: 400,
        message: `Validation failed: ${error.errors.map(err => `${err.path.join('.')}: ${err.message}`).join(', ')}`,
      });
    }

    if (error.statusCode) throw error;

    throw createError({
      statusCode: 500,
      message: 'Unable to create category: ' + (error instanceof Error ? error.message : 'Unknown error'),
    });
  }
});
