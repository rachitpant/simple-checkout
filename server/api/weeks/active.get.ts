import { useDB } from '~~/server/database';
import { eq } from 'drizzle-orm';
import { weeks } from '~~/server/database/schema';

export default defineEventHandler(async (event) => {
  const db = useDB();

  try {
    // Get the current active week
    const activeWeek = await db
      .select()
      .from(weeks)
      .where(eq(weeks.status, 'active'))
      .limit(1);

    if (activeWeek.length === 0) {
      throw createError({
        statusCode: 404,
        statusMessage: 'No active week found'
      });
    }

    return activeWeek[0];

  } catch (error: any) {
    if (error.statusCode) {
      throw error; // Re-throw our custom error
    }

    console.error('Error fetching active week:', error);
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to fetch active week'
    });
  }
});