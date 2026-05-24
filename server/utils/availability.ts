import { TZDate } from '@date-fns/tz'

export function isItemCurrentlyAvailable(item: {
  available: boolean
  availableStartTime?: string | null
  availableEndTime?: string | null
  availableDays?: string | null
}, timezone: string = 'America/New_York'): boolean {
  if (!item.available) return false

  // If no schedule constraints, always available
  if (!item.availableStartTime && !item.availableEndTime && !item.availableDays) return true

  const now = new TZDate(new Date(), timezone)
  const dayOfWeek = now.getDay() // 0=Sun, 6=Sat
  const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`

  // Check day constraint
  if (item.availableDays) {
    const allowedDays = item.availableDays.split(',').map(Number)
    if (!allowedDays.includes(dayOfWeek)) return false
  }

  // Check time constraint
  if (item.availableStartTime && item.availableEndTime) {
    if (currentTime < item.availableStartTime || currentTime >= item.availableEndTime) return false
  }

  return true
}

export function isItemAvailableAtTime(item: {
  available: boolean
  availableStartTime?: string | null
  availableEndTime?: string | null
  availableDays?: string | null
}, dayOfWeek: number, timeHHMM: string): boolean {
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
