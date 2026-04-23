import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDB } from '~~/server/database'
import { restaurantSettings, taxCategories, taxItemOverrides, tipTaxCategories, tipTaxItemOverrides, serviceChargeTaxCategories, serviceChargeTaxItemOverrides } from '~~/server/database/schema'
import { requireAdminSession } from '~~/server/utils/auth'
import { getRestaurantTimezone, getRestaurantNow } from '~~/server/utils/timezone'

const tipConfigSchema = z.object({
  tipEnabled: z.boolean(),
  tipMode: z.enum(['voluntary', 'mandatory', 'mixed_threshold', 'mixed_threshold_all', 'mixed_always_all']),
  tipRates: z.array(z.coerce.number().min(1, 'Rates must be between 1 and 100').max(100, 'Rates must be between 1 and 100')).min(1).max(5),
  mandatoryGratuityRate: z.coerce.number().min(0.1).max(100),
  mandatoryGratuityThreshold: z.coerce.number().min(0).optional().nullable(),
  tipSubjectToTax: z.boolean(),
  serviceChargeSubjectToTax: z.boolean(),
  tipLabel: z.string().min(1).max(50).default('Gratuity')
})

const MANDATORY_MODES = ['mandatory', 'mixed_threshold', 'mixed_threshold_all', 'mixed_always_all']
const THRESHOLD_MODES = ['mixed_threshold', 'mixed_threshold_all']
const VOLUNTARY_MODES = ['voluntary', 'mixed_threshold', 'mixed_threshold_all', 'mixed_always_all']

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)

  const body = await readBody(event)

  // Parse with safeParse so Zod errors return 400, not 500
  const parseResult = tipConfigSchema.safeParse(body)
  if (!parseResult.success) {
    const fields: Record<string, string> = {}
    for (const err of parseResult.error.errors) {
      const key = err.path[0] as string
      if (key === 'tipRates') {
        fields.tipRates = 'All tip rates must be valid numbers between 1 and 100.'
      }
      else if (key === 'mandatoryGratuityRate') {
        fields.mandatoryGratuityRate = 'Service charge rate must be between 0.1 and 100.'
      }
      else if (key === 'mandatoryGratuityThreshold') {
        fields.mandatoryGratuityThreshold = 'Order threshold must be a valid positive number.'
      }
      else if (key === 'tipLabel') {
        fields.tipLabel = 'Receipt label is required (max 50 characters).'
      }
      else {
        fields[key] = err.message
      }
    }
    throw createError({ statusCode: 400, statusMessage: 'Validation failed', data: { fields } })
  }

  const validated = parseResult.data

  // Cross-field validations
  const fields: Record<string, string> = {}

  if (validated.tipEnabled) {
    if (MANDATORY_MODES.includes(validated.tipMode) && (!validated.mandatoryGratuityRate || validated.mandatoryGratuityRate <= 0)) {
      fields.mandatoryGratuityRate = 'Service charge rate is required.'
    }

    if (THRESHOLD_MODES.includes(validated.tipMode) && (validated.mandatoryGratuityThreshold == null || validated.mandatoryGratuityThreshold <= 0)) {
      fields.mandatoryGratuityThreshold = 'Order threshold amount is required for this mode.'
    }

    if (VOLUNTARY_MODES.includes(validated.tipMode) && validated.tipRates.some(r => !r || r <= 0)) {
      fields.tipRates = 'All tip rates must be valid numbers greater than 0.'
    }

    if (!validated.tipLabel?.trim()) {
      fields.tipLabel = 'Receipt label is required.'
    }
  }

  if (Object.keys(fields).length > 0) {
    throw createError({ statusCode: 400, statusMessage: 'Validation failed', data: { fields } })
  }

  const db = useDB()

  await db.update(restaurantSettings)
    .set({
      tipEnabled: validated.tipEnabled,
      tipMode: validated.tipMode,
      tipRates: JSON.stringify(validated.tipRates),
      mandatoryGratuityRate: validated.mandatoryGratuityRate,
      mandatoryGratuityThreshold: validated.mandatoryGratuityThreshold ?? null,
      tipSubjectToTax: validated.tipSubjectToTax,
      serviceChargeSubjectToTax: validated.serviceChargeSubjectToTax,
      tipLabel: validated.tipLabel,
      updatedAt: new Date()
    })
    .where(eq(restaurantSettings.id, 1))

  // Auto-copy sales tax config into tip_tax_categories on first enable (only if table is empty)
  if (validated.tipSubjectToTax) {
    const existing = await db.select({ id: tipTaxCategories.id }).from(tipTaxCategories).get()
    if (!existing) {
      const timezone = await getRestaurantTimezone()
      const now = getRestaurantNow(timezone)

      // Fetch currently active sales tax categories
      const [sourceCats, sourceOverrides] = await Promise.all([
        db.select().from(taxCategories).orderBy(taxCategories.sortOrder),
        db.select().from(taxItemOverrides)
      ])

      const activeCats = sourceCats.filter((cat) => {
        const from = cat.effectiveFrom instanceof Date ? cat.effectiveFrom : new Date(cat.effectiveFrom)
        const until = cat.effectiveUntil
          ? (cat.effectiveUntil instanceof Date ? cat.effectiveUntil : new Date(cat.effectiveUntil))
          : null
        return from <= now && (until == null || until > now)
      })

      for (const cat of activeCats) {
        const inserted = await db.insert(tipTaxCategories).values({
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

        const catOverrides = sourceOverrides.filter(o => o.taxCategoryId === cat.id)
        if (catOverrides.length > 0) {
          const now = new Date()
          await db.insert(tipTaxItemOverrides).values(
            catOverrides.map(o => ({
              tipTaxCategoryId: inserted.id,
              menuItemId: o.menuItemId,
              rate: o.rate,
              rateTakeout: o.rateTakeout,
              rateDinein: o.rateDinein,
              isExempt: o.isExempt,
              createdAt: now,
              updatedAt: now
            }))
          )
        }
      }
    }
  }

  // Auto-copy sales tax config into service_charge_tax_categories on first enable (only if table is empty)
  if (validated.serviceChargeSubjectToTax) {
    const existing = await db.select({ id: serviceChargeTaxCategories.id }).from(serviceChargeTaxCategories).get()
    if (!existing) {
      const timezone = await getRestaurantTimezone()
      const now = getRestaurantNow(timezone)

      const [sourceCats, sourceOverrides] = await Promise.all([
        db.select().from(taxCategories).orderBy(taxCategories.sortOrder),
        db.select().from(taxItemOverrides)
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

        const catOverrides = sourceOverrides.filter(o => o.taxCategoryId === cat.id)
        if (catOverrides.length > 0) {
          const nowDate = new Date()
          await db.insert(serviceChargeTaxItemOverrides).values(
            catOverrides.map(o => ({
              serviceChargeTaxCategoryId: inserted.id,
              menuItemId: o.menuItemId,
              rate: o.rate,
              rateTakeout: o.rateTakeout,
              rateDinein: o.rateDinein,
              isExempt: o.isExempt,
              createdAt: nowDate,
              updatedAt: nowDate
            }))
          )
        }
      }
    }
  }

  return { success: true }
})
