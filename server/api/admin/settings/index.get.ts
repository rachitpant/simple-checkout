import { useDB } from '~~/server/database';
import { restaurantSettings } from '~~/server/database/schema';
import { requireAdminSession } from '~~/server/utils/auth';
import { eq } from 'drizzle-orm';

export default defineEventHandler(async (event) => {
  await requireAdminSession(event);

  let settings = await useDB().select().from(restaurantSettings).where(eq(restaurantSettings.id, 1)).get();

  // Auto-create default settings row if it doesn't exist
  if (!settings) {
    settings = await useDB().insert(restaurantSettings)
      .values({
        id: 1,
        restaurantName: 'My Restaurant',
        orderCutoffMinutes: 40,
        minOrderLeadMinutes: 20,
        pickupSlotInterval: 15,
        pickupSlotWindowHours: 2.5,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returning()
      .get();
  }

  return { data: settings };
});
