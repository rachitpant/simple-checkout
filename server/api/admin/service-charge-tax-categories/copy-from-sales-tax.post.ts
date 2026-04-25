import { eq, gt, isNull, or } from 'drizzle-orm'
import { useDB } from '~~/server/database'
import { taxCategories, taxItemOverrides, taxGroupRateOverrides, serviceChargeTaxCategories, serviceChargeTaxItemOverrides } from '~~/server/database/schema'
import { requireAdminSession } from '~~/server/utils/auth'
import { getRestaurantTimezone, getRestaurantNow } from '~~/server/utils/timezone'

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)

  const db = useDB()
  const timezone = await getRestaurantTimezone()
  const now = getRestaurantNow(timezone)

  // Block only if there's an active or future-scheduled row (not expired historical rows)
  const activeOrFuture = await db.select({ id: serviceChargeTaxCategories.id })
    .from(serviceChargeTaxCategories)
    .where(or(isNull(serviceChargeTaxCategories.effectiveUntil), gt(serviceChargeTaxCategories.effectiveUntil, now)))
    .get()
  if (activeOrFuture) {
    throw createError({ statusCode: 409, message: 'Service charge tax categories already exist. Use Copy only on an empty table.' })
  }

  const [sourceCats, sourceItemOverrides, sourceGroupOverrides] = await Promise.all([
    db.select().from(taxCategories).orderBy(taxCategories.sortOrder),
    db.select().from(taxItemOverrides),
    db.select().from(taxGroupRateOverrides).where(eq(taxGroupRateOverrides.targetType, 'food_tax'))
  ])

  const activeCats = sourceCats.filter((cat) => {
    const from = cat.effectiveFrom instanceof Date ? cat.effectiveFrom : new Date(cat.effectiveFrom)
    const until = cat.effectiveUntil
      ? (cat.effectiveUntil instanceof Date ? cat.effectiveUntil : new Date(cat.effectiveUntil))
      : null
    return from <= now && (until == null || until > now)
  })

  for (const cat of activeCats) {
    const inserted = await db.insert(serviceChargeTaxCategories).values({
      name: cat.name,
      description: cat.description,
      rate: cat.rate,
      rateTakeout: cat.rateTakeout,
      rateDinein: cat.rateDinein,
      appliesTo: cat.appliesTo,
      effectiveFrom: new Date(),
      effectiveUntil: null,
      sortOrder: cat.sortOrder,
      externalId: cat.externalId,
      sourceTaxCategoryId: cat.id
    }).returning().get()

    const catItemOverrides = sourceItemOverrides.filter(o => o.taxCategoryId === cat.id)
    if (catItemOverrides.length > 0) {
      const ts = new Date()
      await db.insert(serviceChargeTaxItemOverrides).values(
        catItemOverrides.map(o => ({
          serviceChargeTaxCategoryId: inserted.id,
          menuItemId: o.menuItemId,
          rate: o.rate,
          rateTakeout: o.rateTakeout,
          rateDinein: o.rateDinein,
          isExempt: o.isExempt,
          createdAt: ts,
          updatedAt: ts
        }))
      )
    }

    const catGroupOverrides = sourceGroupOverrides.filter(g => g.taxCategoryId === cat.id)
    if (catGroupOverrides.length > 0) {
      await db.insert(taxGroupRateOverrides).values(
        catGroupOverrides.map(g => ({
          targetType: 'service_charge_tax' as const,
          taxCategoryId: inserted.id,
          menuItemTaxGroupId: g.menuItemTaxGroupId,
          rate: g.rate,
          rateTakeout: g.rateTakeout,
          rateDinein: g.rateDinein,
          isExempt: g.isExempt
        }))
      )
    }
  }

  return { success: true }
})
