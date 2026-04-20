import { eq } from 'drizzle-orm'
import { useDB } from '~~/server/database'
import { restaurantSettings } from '~~/server/database/schema'

export default defineEventHandler(async () => {
  const db = useDB()
  const settings = await db.select({
    tipEnabled: restaurantSettings.tipEnabled,
    tipMode: restaurantSettings.tipMode,
    tipRates: restaurantSettings.tipRates,
    mandatoryGratuityRate: restaurantSettings.mandatoryGratuityRate,
    tipSubjectToTax: restaurantSettings.tipSubjectToTax
  })
    .from(restaurantSettings)
    .where(eq(restaurantSettings.id, 1))
    .get()

  if (!settings || !settings.tipEnabled) {
    return { data: { enabled: false, mode: 'voluntary', rates: [], mandatoryRate: 0, subjectToTax: false } }
  }

  return {
    data: {
      enabled: true,
      mode: settings.tipMode,
      rates: JSON.parse(settings.tipRates) as number[],
      mandatoryRate: settings.mandatoryGratuityRate,
      subjectToTax: settings.tipSubjectToTax
    }
  }
})
