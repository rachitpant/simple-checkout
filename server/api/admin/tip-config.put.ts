import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDB } from '~~/server/database'
import { restaurantSettings } from '~~/server/database/schema'
import { requireAdminSession } from '~~/server/utils/auth'

const tipConfigSchema = z.object({
  tipEnabled: z.boolean(),
  tipMode: z.enum(['voluntary', 'mandatory']),
  tipRates: z.array(z.number().min(0).max(100)).min(1).max(5),
  mandatoryGratuityRate: z.number().min(1).max(100),
  tipSubjectToTax: z.boolean()
})

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)

  const body = await readBody(event)
  const validated = tipConfigSchema.parse(body)

  const db = useDB()
  await db.update(restaurantSettings)
    .set({
      tipEnabled: validated.tipEnabled,
      tipMode: validated.tipMode,
      tipRates: JSON.stringify(validated.tipRates),
      mandatoryGratuityRate: validated.mandatoryGratuityRate,
      tipSubjectToTax: validated.tipSubjectToTax,
      updatedAt: new Date()
    })
    .where(eq(restaurantSettings.id, 1))

  return { success: true }
})
