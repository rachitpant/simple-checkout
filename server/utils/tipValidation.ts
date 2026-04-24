import { and, eq, gte, isNull, lte, or } from 'drizzle-orm'
import { useDB } from '~~/server/database'
import { restaurantSettings, tipTaxCategories, serviceChargeTaxCategories } from '~~/server/database/schema'
import { getRestaurantNow } from '~~/server/utils/timezone'

export interface TaxDetail {
  categoryId: number
  categoryName: string
  rate: number
  taxableAmount: number
  taxAmount: number
}

export interface ValidatedTip {
  tipAmount: number
  tipTaxAmount: number
  tipTaxDetails: TaxDetail[]
  serviceChargeAmount: number
  serviceChargeTaxAmount: number
  serviceChargeTaxDetails: TaxDetail[]
}

function computeGratuityTax(
  amount: number,
  subtotal: number,
  cats: { id: number, name: string, rate: number, conditionType: string, conditionThreshold: number | null }[]
): { total: number, details: TaxDetail[] } {
  const effectiveRate = subtotal > 0 ? (amount / subtotal) * 100 : 0
  const details: TaxDetail[] = []
  let total = 0
  for (const cat of cats) {
    if (cat.conditionType === 'rate_exceeds') {
      if (cat.conditionThreshold == null || effectiveRate <= cat.conditionThreshold) continue
    }
    const taxAmt = Math.round(amount * cat.rate * 100) / 100
    total += taxAmt
    details.push({ categoryId: cat.id, categoryName: cat.name, rate: cat.rate, taxableAmount: amount, taxAmount: taxAmt })
  }
  return { total: Math.round(total * 100) / 100, details }
}

export async function validateTip(
  clientTipAmount: number,
  subtotal: number,
  _combinedTaxRate: number
): Promise<ValidatedTip> {
  const db = useDB()
  const settings = await db.select({
    tipEnabled: restaurantSettings.tipEnabled,
    tipMode: restaurantSettings.tipMode,
    mandatoryGratuityRate: restaurantSettings.mandatoryGratuityRate,
    mandatoryGratuityThreshold: restaurantSettings.mandatoryGratuityThreshold,
    tipSubjectToTax: restaurantSettings.tipSubjectToTax,
    serviceChargeSubjectToTax: restaurantSettings.serviceChargeSubjectToTax,
    timezone: restaurantSettings.timezone
  })
    .from(restaurantSettings)
    .where(eq(restaurantSettings.id, 1))
    .get()

  const empty: ValidatedTip = { tipAmount: 0, tipTaxAmount: 0, tipTaxDetails: [], serviceChargeAmount: 0, serviceChargeTaxAmount: 0, serviceChargeTaxDetails: [] }
  if (!settings || !settings.tipEnabled) return empty

  const restaurantNow = getRestaurantNow(settings.timezone ?? 'America/New_York')
  const mode = settings.tipMode
  const threshold = settings.mandatoryGratuityThreshold
  const mandatoryRate = settings.mandatoryGratuityRate
  const voluntaryAmount = Math.max(0, Math.round(clientTipAmount * 100) / 100)

  const mandatoryApplies
    = mode === 'mandatory'
    || mode === 'mixed_always_all'
    || ((mode === 'mixed_threshold' || mode === 'mixed_threshold_all') && (threshold == null || subtotal >= threshold))

  const voluntaryAllowed
    = mode === 'voluntary'
    || mode === 'mixed_always_all'
    || mode === 'mixed_threshold_all'
    || (mode === 'mixed_threshold' && threshold != null && subtotal < threshold)

  const serviceChargeAmount = mandatoryApplies ? Math.round(subtotal * mandatoryRate) / 100 : 0
  const tipAmount = voluntaryAllowed ? voluntaryAmount : 0

  let tipTaxAmount = 0
  let tipTaxDetails: TaxDetail[] = []
  if (settings.tipSubjectToTax && tipAmount > 0) {
    const cats = await db.select()
      .from(tipTaxCategories)
      .where(and(
        lte(tipTaxCategories.effectiveFrom, restaurantNow),
        or(isNull(tipTaxCategories.effectiveUntil), gte(tipTaxCategories.effectiveUntil!, restaurantNow))
      ))
    const result = computeGratuityTax(tipAmount, subtotal, cats)
    tipTaxAmount = result.total
    tipTaxDetails = result.details
  }

  let serviceChargeTaxAmount = 0
  let serviceChargeTaxDetails: TaxDetail[] = []
  if (settings.serviceChargeSubjectToTax && serviceChargeAmount > 0) {
    const cats = await db.select()
      .from(serviceChargeTaxCategories)
      .where(and(
        lte(serviceChargeTaxCategories.effectiveFrom, restaurantNow),
        or(isNull(serviceChargeTaxCategories.effectiveUntil), gte(serviceChargeTaxCategories.effectiveUntil!, restaurantNow))
      ))
    const result = computeGratuityTax(serviceChargeAmount, subtotal, cats)
    serviceChargeTaxAmount = result.total
    serviceChargeTaxDetails = result.details
  }

  return { tipAmount, tipTaxAmount, tipTaxDetails, serviceChargeAmount, serviceChargeTaxAmount, serviceChargeTaxDetails }
}
