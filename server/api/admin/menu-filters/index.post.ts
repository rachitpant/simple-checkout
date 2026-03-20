import { useDB } from '~~/server/database';
import { menuFilters } from '~~/server/database/schema';
import { requireAdminSession } from '~~/server/utils/auth';
import { z } from 'zod';

const createFilterSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  sortOrder: z.number().int().default(0),
});

export default defineEventHandler(async (event) => {
  await requireAdminSession(event);

  try {
    const body = await readBody(event);
    const validated = createFilterSchema.parse(body);

    const newFilter = await useDB().insert(menuFilters)
      .values({
        ...validated,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returning()
      .get();

    setResponseStatus(event, 201);
    return { data: newFilter };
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
      message: 'Unable to create filter: ' + (error instanceof Error ? error.message : 'Unknown error'),
    });
  }
});
