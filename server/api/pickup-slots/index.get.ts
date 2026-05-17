import { TZDate } from '@date-fns/tz'
import { eq } from 'drizzle-orm'
import { useDB } from '~~/server/database'
import { operatingHours, restaurantSettings } from '~~/server/database/schema'

export default defineEventHandler(async (event) => {
  const db = useDB()
  const query = getQuery(event)
  // preorderShift=2 → generate slots for shift 2, skipping cutoff check
  const preorderShift = query.preorderShift ? Number(query.preorderShift) : null

  const settings = await db.select()
    .from(restaurantSettings)
    .where(eq(restaurantSettings.id, 1))
    .get()

  const now = new TZDate(new Date(), settings?.timezone ?? 'America/New_York')
  const dayOfWeek = now.getDay()

  const todayHours = await db.select()
    .from(operatingHours)
    .where(eq(operatingHours.dayOfWeek, dayOfWeek))
    .get()

  const leadMinutes = settings?.minOrderLeadMinutes ?? 20
  const slotInterval = settings?.pickupSlotInterval ?? 15
  const windowHours = settings?.pickupSlotWindowHours ?? 2.5
  const cutoffMinutes = settings?.orderCutoffMinutes ?? 40

  if (!todayHours || todayHours.isClosed) {
    return { data: [], message: 'Restaurant is closed today' }
  }

  const currentMinutes = now.getHours() * 60 + now.getMinutes()

  // Preorder for shift 2: use shift 2 window, no cutoff check
  if (preorderShift === 2) {
    if (!todayHours.shift2OpenTime || !todayHours.shift2CloseTime) {
      return { data: [], message: 'No second shift configured for today' }
    }

    const shift2Open = timeToMinutes(todayHours.shift2OpenTime)
    const shift2Close = timeToMinutes(todayHours.shift2CloseTime)

    // Earliest slot: lead time from now, or shift 2 open — whichever is later
    const earliestMinutes = Math.max(currentMinutes + leadMinutes, shift2Open)
    const firstSlotMinutes = Math.ceil(earliestMinutes / slotInterval) * slotInterval

    const windowEnd = Math.max(currentMinutes + (windowHours * 60), shift2Open + (windowHours * 60))
    const lastSlotMinutes = Math.min(windowEnd, shift2Close)

    const slots = []
    for (let t = firstSlotMinutes; t <= lastSlotMinutes; t += slotInterval) {
      if (t > shift2Close) break
      slots.push({ time: minutesToTime(t), available: true })
    }

    return { data: slots }
  }

  // Normal single-shift logic
  const openMinutes = timeToMinutes(todayHours.openTime)
  const closeMinutes = timeToMinutes(todayHours.closeTime)
  const cutoffTime = closeMinutes - cutoffMinutes

  if (currentMinutes >= cutoffTime) {
    return { data: [], message: 'Orders are closed for today' }
  }

  const earliestMinutes = Math.max(currentMinutes + leadMinutes, openMinutes)
  const firstSlotMinutes = Math.ceil(earliestMinutes / slotInterval) * slotInterval

  const windowEnd = currentMinutes + (windowHours * 60)
  const lastSlotMinutes = Math.min(windowEnd, closeMinutes)

  const slots = []
  for (let t = firstSlotMinutes; t <= lastSlotMinutes; t += slotInterval) {
    if (t > closeMinutes) break
    slots.push({ time: minutesToTime(t), available: true })
  }

  return { data: slots }
})

function timeToMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number)
  return h * 60 + m
}

function minutesToTime(minutes: number): string {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`
}
