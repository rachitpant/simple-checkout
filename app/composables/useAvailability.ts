import { TZDate } from '@date-fns/tz'
import type { MenuItem } from '~~/types'

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function formatTime12h(time24: string): string {
  const [hours, minutes] = time24.split(':').map(Number)
  const suffix = hours >= 12 ? 'PM' : 'AM'
  const h = hours % 12 || 12
  return minutes === 0 ? `${h} ${suffix}` : `${h}:${minutes.toString().padStart(2, '0')} ${suffix}`
}

export function isItemCurrentlyAvailable(item: Pick<MenuItem, 'available' | 'availableStartTime' | 'availableEndTime' | 'availableDays'>, timezone?: string): boolean {
  if (!item.available) return false

  if (!item.availableStartTime && !item.availableEndTime && !item.availableDays) return true

  const now = timezone ? new TZDate(new Date(), timezone) : new Date()
  const dayOfWeek = now.getDay()
  const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`

  if (item.availableDays) {
    const allowedDays = item.availableDays.split(',').map(Number)
    if (!allowedDays.includes(dayOfWeek)) return false
  }

  if (item.availableStartTime && item.availableEndTime) {
    if (currentTime < item.availableStartTime || currentTime >= item.availableEndTime) return false
  }

  return true
}

// Check availability against a specific time (used for preorder shift filtering)
export function isItemAvailableAtTime(
  item: Pick<MenuItem, 'available' | 'availableStartTime' | 'availableEndTime' | 'availableDays'>,
  dayOfWeek: number,
  timeHHMM: string
): boolean {
  if (!item.available) return false
  if (!item.availableStartTime && !item.availableEndTime && !item.availableDays) return true

  if (item.availableDays) {
    const allowedDays = item.availableDays.split(',').map(Number)
    if (!allowedDays.includes(dayOfWeek)) return false
  }

  if (item.availableStartTime && item.availableEndTime) {
    if (timeHHMM < item.availableStartTime || timeHHMM >= item.availableEndTime) return false
  }

  return true
}

export function getScheduleLabel(item: Pick<MenuItem, 'available' | 'availableStartTime' | 'availableEndTime' | 'availableDays'>): string | null {
  if (!item.available) return null
  if (!item.availableStartTime && !item.availableEndTime && !item.availableDays) return null

  const parts: string[] = []

  // Days label
  if (item.availableDays) {
    const days = item.availableDays.split(',').map(Number).sort()
    const isWeekends = days.length === 2 && days[0] === 0 && days[1] === 6
    const isWeekdays = days.length === 5 && [1, 2, 3, 4, 5].every(d => days.includes(d))

    if (isWeekends) {
      parts.push('Weekends only')
    }
    else if (isWeekdays) {
      parts.push('Weekdays only')
    }
    else {
      parts.push(days.map(d => DAY_NAMES[d]).join(', '))
    }
  }

  // Time label
  if (item.availableStartTime && item.availableEndTime) {
    parts.push(`${formatTime12h(item.availableStartTime)} - ${formatTime12h(item.availableEndTime)}`)
  }

  return parts.length > 0 ? parts.join(', ') : null
}
