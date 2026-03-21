import { TZDate } from '@date-fns/tz';
import { useDB } from '~~/server/database';
import { restaurantSettings } from '~~/server/database/schema';
import { eq } from 'drizzle-orm';

export async function getRestaurantTimezone(): Promise<string> {
  const db = useDB();
  const settings = await db.select({ timezone: restaurantSettings.timezone })
    .from(restaurantSettings)
    .where(eq(restaurantSettings.id, 1))
    .get();
  return settings?.timezone ?? 'America/New_York';
}

export function getRestaurantNow(timezone: string): TZDate {
  return new TZDate(new Date(), timezone);
}
