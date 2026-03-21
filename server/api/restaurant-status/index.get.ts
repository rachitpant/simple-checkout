import { TZDate } from '@date-fns/tz';
import { useDB } from '~~/server/database';
import { operatingHours, restaurantSettings } from '~~/server/database/schema';
import { eq } from 'drizzle-orm';

export default defineEventHandler(async () => {
  const db = useDB();

  // Get settings for cutoff and timezone
  const settings = await db.select()
    .from(restaurantSettings)
    .where(eq(restaurantSettings.id, 1))
    .get();

  const now = new TZDate(new Date(), settings?.timezone ?? 'America/New_York');
  const dayOfWeek = now.getDay(); // 0=Sunday, 6=Saturday
  const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

  // Get today's hours
  const todayHours = await db.select()
    .from(operatingHours)
    .where(eq(operatingHours.dayOfWeek, dayOfWeek))
    .get();

  const cutoffMinutes = settings?.orderCutoffMinutes ?? 40;
  const timezone = settings?.timezone ?? 'America/New_York';

  // If no hours configured or closed today
  if (!todayHours || todayHours.isClosed) {
    // Find next open day
    const allHours = await db.select().from(operatingHours).all();
    const nextOpen = findNextOpenDay(allHours, dayOfWeek);

    return {
      isOpen: false,
      timezone,
      message: nextOpen
        ? `Closed today. Opens ${nextOpen.dayName} at ${formatTime(nextOpen.openTime)}`
        : 'Currently closed',
      todayHours: todayHours ? { openTime: todayHours.openTime, closeTime: todayHours.closeTime, isClosed: true } : null,
    };
  }

  // Calculate cutoff time (closeTime minus cutoffMinutes)
  const cutoffTime = subtractMinutes(todayHours.closeTime, cutoffMinutes);

  // Check if currently within operating hours (and before cutoff)
  const isBeforeOpen = currentTime < todayHours.openTime;
  const isAfterCutoff = currentTime >= cutoffTime;
  const isAfterClose = currentTime >= todayHours.closeTime;

  if (isBeforeOpen) {
    return {
      isOpen: false,
      timezone,
      message: `Opens today at ${formatTime(todayHours.openTime)}`,
      todayHours: { openTime: todayHours.openTime, closeTime: todayHours.closeTime, isClosed: false },
    };
  }

  if (isAfterClose) {
    const allHours = await db.select().from(operatingHours).all();
    const nextOpen = findNextOpenDay(allHours, dayOfWeek);

    return {
      isOpen: false,
      timezone,
      message: nextOpen
        ? `Closed for today. Opens ${nextOpen.dayName} at ${formatTime(nextOpen.openTime)}`
        : 'Currently closed',
      todayHours: { openTime: todayHours.openTime, closeTime: todayHours.closeTime, isClosed: false },
    };
  }

  if (isAfterCutoff) {
    return {
      isOpen: false,
      timezone,
      message: `Orders closed for today. Kitchen closes at ${formatTime(todayHours.closeTime)}`,
      todayHours: { openTime: todayHours.openTime, closeTime: todayHours.closeTime, isClosed: false },
    };
  }

  return {
    isOpen: true,
    timezone,
    message: `Open until ${formatTime(todayHours.closeTime)}`,
    todayHours: { openTime: todayHours.openTime, closeTime: todayHours.closeTime, isClosed: false },
    lastOrderTime: formatTime(cutoffTime),
  };
});

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function findNextOpenDay(allHours: any[], currentDay: number) {
  for (let i = 1; i <= 7; i++) {
    const day = (currentDay + i) % 7;
    const hours = allHours.find(h => h.dayOfWeek === day);
    if (hours && !hours.isClosed) {
      return { dayName: DAY_NAMES[day], openTime: hours.openTime };
    }
  }
  return null;
}

function subtractMinutes(time: string, minutes: number): string {
  const [h, m] = time.split(':').map(Number);
  const totalMinutes = h * 60 + m - minutes;
  const newH = Math.floor(totalMinutes / 60);
  const newM = totalMinutes % 60;
  return `${newH.toString().padStart(2, '0')}:${newM.toString().padStart(2, '0')}`;
}

function formatTime(time: string): string {
  const [h, m] = time.split(':').map(Number);
  const period = h >= 12 ? 'PM' : 'AM';
  const displayH = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return `${displayH}:${m.toString().padStart(2, '0')} ${period}`;
}
