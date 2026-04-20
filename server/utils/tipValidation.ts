import { eq } from 'drizzle-orm'
import { useDB } from '~~/server/database'
import { restaurantSettings } from '~~/server/database/schema'

export interface ValidatedTip {
  tipAmount: number
  tipSubjectToTax: boolean
  tipTaxAmount: number // additional tax on the tip (if subject to tax)
}

/**
 * Validate and compute the tip amount server-side.
 * For mandatory gratuity: recalculate from the subtotal (ignore client amount).
 * For voluntary: accept the client amount.
 * If tip is subject to tax, compute the additional tax.
 */
export async function validateTip(
  clientTipAmount: number,
  subtotal: number,
  combinedTaxRate: number // sum of all active tax rates as decimal
): Promise<ValidatedTip> {
  const db = useDB()
  const settings = await db.select({
    tipEnabled: restaurantSettings.tipEnabled,
    tipMode: restaurantSettings.tipMode,
    mandatoryGratuityRate: restaurantSettings.mandatoryGratuityRate,
    tipSubjectToTax: restaurantSettings.tipSubjectToTax
  })
    .from(restaurantSettings)
    .where(eq(restaurantSettings.id, 1))
    .get()

  if (!settings || !settings.tipEnabled) {
    return { tipAmount: 0, tipSubjectToTax: false, tipTaxAmount: 0 }
  }

  let tipAmount: number

  if (settings.tipMode === 'mandatory') {
    // Server computes the mandatory gratuity — ignore client amount
    tipAmount = Math.round(subtotal * settings.mandatoryGratuityRate) / 100
  }
  else {
    // Voluntary — accept client amount (but ensure non-negative)
    tipAmount = Math.max(0, Math.round(clientTipAmount * 100) / 100)
  }

  let tipTaxAmount = 0
  if (settings.tipSubjectToTax && tipAmount > 0 && combinedTaxRate > 0) {
    tipTaxAmount = Math.round(tipAmount * combinedTaxRate * 100) / 100
  }

  return {
    tipAmount,
    tipSubjectToTax: settings.tipSubjectToTax,
    tipTaxAmount
  }
}
