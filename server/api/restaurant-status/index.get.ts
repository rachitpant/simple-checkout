import { TZDate } from '@date-fns/tz'
import { eq } from 'drizzle-orm'
import { useDB } from '~~/server/database'
import { operatingHours, restaurantSettings } from '~~/server/database/schema'

export default defineEventHandler(async () => {
  const db = useDB()

  const settings = await db.select()
    .from(restaurantSettings)
    .where(eq(restaurantSettings.id, 1))
    .get()

  const timezone = settings?.timezone ?? 'America/New_York'
  const now = new TZDate(new Date(), timezone)
  const dayOfWeek = now.getDay()
  const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`

  const todayHours = await db.select()
    .from(operatingHours)
    .where(eq(operatingHours.dayOfWeek, dayOfWeek))
    .get()

  const cutoffMinutes = settings?.orderCutoffMinutes ?? 40
  const splitShiftsGlobal = settings?.splitShiftsEnabled ?? false

  if (!todayHours || todayHours.isClosed) {
    const allHours = await db.select().from(operatingHours).all()
    const nextOpen = findNextOpenDay(allHours, dayOfWeek)
    return {
      isOpen: false,
      timezone,
      message: nextOpen
        ? `Closed today. Opens ${nextOpen.dayName} at ${formatTime(nextOpen.openTime)}`
        : 'Currently closed',
      todayHours: todayHours ? { openTime: todayHours.openTime, closeTime: todayHours.closeTime, isClosed: true } : null
    }
  }

  const hasSplitShift = splitShiftsGlobal
    && todayHours.splitShiftEnabled
    && todayHours.shift2OpenTime
    && todayHours.shift2CloseTime

  if (hasSplitShift) {
    return handleSplitShift(
      currentTime,
      todayHours.openTime,
      todayHours.closeTime,
      todayHours.shift2OpenTime!,
      todayHours.shift2CloseTime!,
      cutoffMinutes,
      timezone,
      todayHours
    )
  }

  // Single shift logic
  const cutoffTime = subtractMinutes(todayHours.closeTime, cutoffMinutes)
  const isBeforeOpen = currentTime < todayHours.openTime
  const isAfterCutoff = currentTime >= cutoffTime
  const isAfterClose = currentTime >= todayHours.closeTime

  if (isBeforeOpen) {
    return {
      isOpen: false,
      timezone,
      message: `Opens today at ${formatTime(todayHours.openTime)}`,
      todayHours: { openTime: todayHours.openTime, closeTime: todayHours.closeTime, isClosed: false }
    }
  }

  if (isAfterClose) {
    const allHours = await db.select().from(operatingHours).all()
    const nextOpen = findNextOpenDay(allHours, dayOfWeek)
    return {
      isOpen: false,
      timezone,
      message: nextOpen
        ? `Closed for today. Opens ${nextOpen.dayName} at ${formatTime(nextOpen.openTime)}`
        : 'Currently closed',
      todayHours: { openTime: todayHours.openTime, closeTime: todayHours.closeTime, isClosed: false }
    }
  }

  if (isAfterCutoff) {
    return {
      isOpen: false,
      timezone,
      message: `Orders closed for today. Kitchen closes at ${formatTime(todayHours.closeTime)}`,
      todayHours: { openTime: todayHours.openTime, closeTime: todayHours.closeTime, isClosed: false }
    }
  }

  return {
    isOpen: true,
    timezone,
    message: `Open until ${formatTime(todayHours.closeTime)}`,
    todayHours: { openTime: todayHours.openTime, closeTime: todayHours.closeTime, isClosed: false },
    lastOrderTime: formatTime(cutoffTime)
  }
})

function handleSplitShift(
  currentTime: string,
  shift1Open: string,
  shift1Close: string,
  shift2Open: string,
  shift2Close: string,
  cutoffMinutes: number,
  timezone: string,
  todayHours: any
) {
  const shift1Cutoff = subtractMinutes(shift1Close, cutoffMinutes)
  const shift2Cutoff = subtractMinutes(shift2Close, cutoffMinutes)

  const todayHoursBase = {
    openTime: todayHours.openTime,
    closeTime: todayHours.closeTime,
    isClosed: false,
    splitShiftEnabled: true,
    shift2OpenTime: shift2Open,
    shift2CloseTime: shift2Close
  }

  const preorderShift2 = {
    shiftIndex: 2,
    openTime: shift2Open,
    closeTime: shift2Close,
    label: `${formatTime(shift2Open)} – ${formatTime(shift2Close)}`
  }

  // Before shift 1
  if (currentTime < shift1Open) {
    return {
      isOpen: false,
      timezone,
      message: `Opens today at ${formatTime(shift1Open)}`,
      todayHours: todayHoursBase
    }
  }

  // In shift 1 (before cutoff)
  if (currentTime < shift1Cutoff) {
    return {
      isOpen: true,
      timezone,
      message: `Open until ${formatTime(shift1Close)}`,
      todayHours: todayHoursBase,
      lastOrderTime: formatTime(shift1Cutoff),
      currentShift: 1
    }
  }

  // After shift 1 cutoff, before shift 1 close — orders closed for this shift, preorder shift 2
  if (currentTime < shift1Close) {
    return {
      isOpen: false,
      timezone,
      message: `Orders closed. Kitchen closes at ${formatTime(shift1Close)}`,
      todayHours: todayHoursBase,
      currentShift: 1,
      preorder: preorderShift2
    }
  }

  // Between shifts — break time, preorder shift 2
  if (currentTime < shift2Open) {
    return {
      isOpen: false,
      timezone,
      message: `On break. Next service at ${formatTime(shift2Open)}`,
      todayHours: todayHoursBase,
      preorder: preorderShift2
    }
  }

  // In shift 2 (before cutoff)
  if (currentTime < shift2Cutoff) {
    return {
      isOpen: true,
      timezone,
      message: `Open until ${formatTime(shift2Close)}`,
      todayHours: todayHoursBase,
      lastOrderTime: formatTime(shift2Cutoff),
      currentShift: 2
    }
  }

  // After shift 2 cutoff, before shift 2 close
  if (currentTime < shift2Close) {
    return {
      isOpen: false,
      timezone,
      message: `Orders closed for today. Kitchen closes at ${formatTime(shift2Close)}`,
      todayHours: todayHoursBase,
      currentShift: 2
    }
  }

  // After shift 2 close — fully closed
  return {
    isOpen: false,
    timezone,
    message: 'Closed for today',
    todayHours: todayHoursBase
  }
}

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

function findNextOpenDay(allHours: any[], currentDay: number) {
  for (let i = 1; i <= 7; i++) {
    const day = (currentDay + i) % 7
    const hours = allHours.find(h => h.dayOfWeek === day)
    if (hours && !hours.isClosed) {
      return { dayName: DAY_NAMES[day], openTime: hours.openTime }
    }
  }
  return null
}

function subtractMinutes(time: string, minutes: number): string {
  const parts = time.split(':').map(Number)
  const h = parts[0] ?? 0
  const m = parts[1] ?? 0
  const totalMinutes = h * 60 + m - minutes
  const newH = Math.floor(totalMinutes / 60)
  const newM = totalMinutes % 60
  return `${newH.toString().padStart(2, '0')}:${newM.toString().padStart(2, '0')}`
}

function formatTime(time: string): string {
  const parts = time.split(':').map(Number)
  const h = parts[0] ?? 0
  const m = parts[1] ?? 0
  const period = h >= 12 ? 'PM' : 'AM'
  const displayH = h === 0 ? 12 : h > 12 ? h - 12 : h
  return `${displayH}:${m.toString().padStart(2, '0')} ${period}`
}
