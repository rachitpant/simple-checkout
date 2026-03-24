import { TZDate } from '@date-fns/tz';
import { useDB } from '~~/server/database';
import { operatingHours, restaurantSettings } from '~~/server/database/schema';
import { eq } from 'drizzle-orm';

export default defineEventHandler(async () => {
  const db = useDB();

  // Get settings (need timezone before creating `now`)
  const settings = await db.select()
    .from(restaurantSettings)
    .where(eq(restaurantSettings.id, 1))
    .get();

  const now = new TZDate(new Date(), settings?.timezone ?? 'America/New_York');
  const dayOfWeek = now.getDay();

  // Get today's hours
  const todayHours = await db.select()
    .from(operatingHours)
    .where(eq(operatingHours.dayOfWeek, dayOfWeek))
    .get();

  const leadMinutes = settings?.minOrderLeadMinutes ?? 20;
  const slotInterval = settings?.pickupSlotInterval ?? 15;
  const windowHours = settings?.pickupSlotWindowHours ?? 2.5;
  const cutoffMinutes = settings?.orderCutoffMinutes ?? 40;

  // If closed today or no hours configured
  if (!todayHours || todayHours.isClosed) {
    return { data: [], message: 'Restaurant is closed today' };
  }

  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const openMinutes = timeToMinutes(todayHours.openTime);
  const closeMinutes = timeToMinutes(todayHours.closeTime);
  const cutoffTime = closeMinutes - cutoffMinutes;

  // If past cutoff, no slots available
  if (currentMinutes >= cutoffTime) {
    return { data: [], message: 'Orders are closed for today' };
  }

  // First slot: at least leadMinutes from now, rounded up to next slot interval, and not before open
  const earliestMinutes = Math.max(currentMinutes + leadMinutes, openMinutes);
  const firstSlotMinutes = Math.ceil(earliestMinutes / slotInterval) * slotInterval;

  // Last slot: within windowHours from now, and before close
  // (cutoff gates placing orders, not pickup times — kitchen is open until close)
  const windowEnd = currentMinutes + (windowHours * 60);
  const lastSlotMinutes = Math.min(windowEnd, closeMinutes);

  const slots = [];
  for (let t = firstSlotMinutes; t <= lastSlotMinutes; t += slotInterval) {
    if (t > closeMinutes) break;
    slots.push({
      time: minutesToTime(t),
      available: true,
    });
  }

  return { data: slots };
});

function timeToMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

function minutesToTime(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
}
