import { useDB } from '~~/server/database';
import { menuFilters } from '~~/server/database/schema';
import { requireAdminSession } from '~~/server/utils/auth';
import { eq } from 'drizzle-orm';
import { z } from 'zod';

const updateFilterSchema = z.object({
  name: z.string().min(1).optional(),
  sortOrder: z.number().int().optional(),
});

export default defineEventHandler(async (event) => {
  await requireAdminSession(event);

  try {
    const id = parseInt(event.context.params!.id);
    if (isNaN(id)) {
      throw createError({ statusCode: 400, message: 'Invalid filter ID.' });
    }

    const body = await readBody(event);
    const validated = updateFilterSchema.parse(body);

    const updated = await useDB().update(menuFilters)
      .set({
        ...validated,
        updatedAt: new Date(),
      })
      .where(eq(menuFilters.id, id))
      .returning()
      .get();

    if (!updated) {
      throw createError({ statusCode: 404, message: 'Filter not found.' });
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
      message: 'Unable to update filter: ' + (error instanceof Error ? error.message : 'Unknown error'),
    });
  }
});
