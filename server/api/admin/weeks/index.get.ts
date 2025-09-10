
import { useDB } from '~~/server/database';
import { weeks } from '~~/server/database/schema';
import { desc, eq } from 'drizzle-orm';
import { requireAdminSession } from '~~/server/utils/auth';

export default defineEventHandler(async (event) => {
  await requireAdminSession(event);
  
  const db = useDB();
  
  try {
    // Get all weeks, ordered by start date descending
    const allWeeks = await db
      .select()
      .from(weeks)
      .orderBy(desc(weeks.startDate))
      .all();

    // Get the current active week
    const activeWeek = await db
      .select()
      .from(weeks)
      .where(eq(weeks.status, 'active'))
      .limit(1);

    return { 
      data: allWeeks,
      activeWeek: activeWeek.length > 0 ? activeWeek[0] : null
    };
  } catch (error) {
    console.error('Error fetching weeks:', error);
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to fetch weeks'
    });
  }
});
