import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDB } from '~~/server/database'
import { restaurantSettings } from '~~/server/database/schema'
import { requireAdminSession } from '~~/server/utils/auth'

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

  return { success: true }
})
