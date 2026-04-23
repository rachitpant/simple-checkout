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
    mandatoryGratuityThreshold: restaurantSettings.mandatoryGratuityThreshold,
    tipSubjectToTax: restaurantSettings.tipSubjectToTax,
    serviceChargeSubjectToTax: restaurantSettings.serviceChargeSubjectToTax,
    tipLabel: restaurantSettings.tipLabel
  })
    .from(restaurantSettings)
    .where(eq(restaurantSettings.id, 1))
    .get()

  if (!settings || !settings.tipEnabled) {
    return { data: { enabled: false, mode: 'voluntary', rates: [], mandatoryRate: 0, mandatoryThreshold: null, subjectToTax: false, serviceChargeSubjectToTax: false, label: 'Gratuity' } }
  }

  return {
    data: {
      enabled: true,
      mode: settings.tipMode,
      rates: JSON.parse(settings.tipRates) as number[],
      mandatoryRate: settings.mandatoryGratuityRate,
      mandatoryThreshold: settings.mandatoryGratuityThreshold,
      subjectToTax: settings.tipSubjectToTax,
      serviceChargeSubjectToTax: settings.serviceChargeSubjectToTax,
      label: settings.tipLabel || 'Gratuity'
    }
  }
})
