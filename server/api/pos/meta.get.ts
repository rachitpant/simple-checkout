import { useDB } from '~~/server/database'
import { restaurantSettings } from '~~/server/database/schema'

// Public: venue identity + capabilities for the POS app (pre-pairing safe).
export default defineEventHandler(async () => {
  const settings = await useDB().select().from(restaurantSettings).limit(1).get()
  let tipRates: number[] = [18, 20, 25]
  try {
    const parsed = JSON.parse(settings?.tipRates ?? '')
    if (Array.isArray(parsed) && parsed.length) tipRates = parsed
  }
  catch { /* defaults */ }
  return {
    schemaVersion: 1,
    venueName: settings?.restaurantName ?? 'Restaurant',
    features: ['orders'],
    tipRates,
    serviceCharge: settings?.tipMode === 'mandatory'
      ? {
          rate: (settings.mandatoryGratuityRate ?? 18) / 100,
          threshold: settings.mandatoryGratuityThreshold
        }
      : null
  }
})
