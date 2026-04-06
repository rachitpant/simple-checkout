import { useDB } from '~~/server/database'
import { taxCategories, taxItemOverrides } from '~~/server/database/schema'
import { getRestaurantTimezone, getRestaurantNow } from '~~/server/utils/timezone'

/**
 * Public endpoint: returns currently active tax categories with their rates.
 * Used by the frontend to calculate approximate tax before checkout.
 */
export default defineEventHandler(async () => {
  const db = useDB()
  const [categories, overrides, timezone] = await Promise.all([
    db.select().from(taxCategories).orderBy(taxCategories.sortOrder),
    db.select().from(taxItemOverrides),
    getRestaurantTimezone()
  ])

  const now = getRestaurantNow(timezone)

  const activeCategories = categories
    .filter(cat => {
      const effectiveFrom = cat.effectiveFrom instanceof Date ? cat.effectiveFrom : new Date(cat.effectiveFrom)
      const effectiveUntil = cat.effectiveUntil
        ? (cat.effectiveUntil instanceof Date ? cat.effectiveUntil : new Date(cat.effectiveUntil))
        : null
      return effectiveFrom <= now && (effectiveUntil == null || effectiveUntil > now)
    })
    .filter(cat => cat.appliesTo === 'all' || cat.appliesTo === 'takeout')
    .map(cat => ({
      id: cat.id,
      name: cat.name,
      // Use takeout rate if available, otherwise default rate (all online orders are takeout)
      rate: cat.rateTakeout ?? cat.rate,
      overrides: overrides
        .filter(o => o.taxCategoryId === cat.id)
        .map(o => ({
          menuItemId: o.menuItemId,
          rate: o.rateTakeout ?? o.rate ?? (cat.rateTakeout ?? cat.rate),
          isExempt: o.isExempt
        }))
    }))

  return { data: activeCategories }
})
