import { useDB } from '~~/server/database';
import { menuCategories } from '~~/server/database/schema';
import { requireAdminSession } from '~~/server/utils/auth';
import { eq } from 'drizzle-orm';
import { z } from 'zod';

const updateCategorySchema = z.object({
  name: z.string().min(1).optional(),
  description: z.string().nullable().optional(),
  sortOrder: z.number().int().optional(),
  visible: z.boolean().optional(),
});

export default defineEventHandler(async (event) => {
  await requireAdminSession(event);

  try {
    const id = parseInt(event.context.params!.id);
    if (isNaN(id)) {
      throw createError({ statusCode: 400, message: 'Invalid category ID.' });
    }

    const body = await readBody(event);
    const validated = updateCategorySchema.parse(body);

    const updated = await useDB().update(menuCategories)
      .set({
        ...validated,
        updatedAt: new Date(),
      })
      .where(eq(menuCategories.id, id))
      .returning()
      .get();

    if (!updated) {
      throw createError({ statusCode: 404, message: 'Category not found.' });
    }

    return { data: updated };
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
      message: 'Unable to update category: ' + (error instanceof Error ? error.message : 'Unknown error'),
    });
  }
});
