import { eq } from 'drizzle-orm'
import { useDB } from '~~/server/database'
import { serviceChargeTaxCategories, serviceChargeTaxItemOverrides, taxGroupRateOverrides } from '~~/server/database/schema'
import { requireAdminSession } from '~~/server/utils/auth'
import { getRestaurantTimezone, getRestaurantNow } from '~~/server/utils/timezone'

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)

  const db = useDB()
  const [categories, overrides, groupOverrides, timezone] = await Promise.all([
    db.select().from(serviceChargeTaxCategories).orderBy(serviceChargeTaxCategories.sortOrder),
    db.select().from(serviceChargeTaxItemOverrides),
    db.select().from(taxGroupRateOverrides).where(eq(taxGroupRateOverrides.targetType, 'service_charge_tax')),
    getRestaurantTimezone()
  ])

  const now = getRestaurantNow(timezone)
  const categoriesWithStatus = categories.map(cat => {
    const effectiveFrom = cat.effectiveFrom instanceof Date ? cat.effectiveFrom : new Date(cat.effectiveFrom)
    const effectiveUntil = cat.effectiveUntil
      ? (cat.effectiveUntil instanceof Date ? cat.effectiveUntil : new Date(cat.effectiveUntil))
      : null

    return {
      ...cat,
      overrides: overrides.filter(o => o.serviceChargeTaxCategoryId === cat.id),
      groupOverrides: groupOverrides.filter(g => g.taxCategoryId === cat.id),
      isCurrentlyActive: effectiveFrom <= now && (effectiveUntil == null || effectiveUntil > now),
      isFuture: effectiveFrom > now
    }
  })

  const scheduledUpdates = new Map<number, typeof categoriesWithStatus[0]>()
  for (const cat of categoriesWithStatus) {
    if (cat.isFuture && cat.lastActiveTaxId != null) {
      scheduledUpdates.set(cat.lastActiveTaxId, cat)
    }
  }

  const result = categoriesWithStatus
    .filter(cat => cat.isCurrentlyActive || (cat.isFuture && cat.lastActiveTaxId == null))
    .map(cat => ({
      ...cat,
      scheduledUpdate: scheduledUpdates.get(cat.id) || null
    }))

  return { data: result }
})
