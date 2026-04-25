import { and, eq, gte, isNull, lte, or } from 'drizzle-orm'
import { useDB } from '~~/server/database'
import { restaurantSettings, tipTaxCategories, tipTaxItemOverrides, serviceChargeTaxCategories, serviceChargeTaxItemOverrides } from '~~/server/database/schema'
import { getRestaurantNow } from '~~/server/utils/timezone'

export interface TaxDetail {
  categoryId: number
  categoryName: string
  rate: number
  taxableAmount: number
  taxAmount: number
}

export interface CartItemForGratuity {
  menuItemId: number
  price: number // unit price
  quantity: number
}

export interface ValidatedTip {
  tipAmount: number
  tipTaxAmount: number
  tipTaxDetails: TaxDetail[]
  itemTipTaxDetails: Map<number, TaxDetail[]>
  serviceChargeAmount: number
  serviceChargeTaxAmount: number
  serviceChargeTaxDetails: TaxDetail[]
  itemServiceChargeTaxDetails: Map<number, TaxDetail[]>
}

type GratuityTaxCategory = {
  id: number
  name: string
  rate: number
  conditionType: string
  conditionThreshold: number | null
}

type GratuityTaxOverride = {
  menuItemId: number
  categoryId: number
  rate: number | null
  isExempt: boolean
}

function computeProportionalGratuityTax(
  totalAmount: number,
  subtotal: number,
  cartItems: CartItemForGratuity[],
  cats: GratuityTaxCategory[],
  overrides: GratuityTaxOverride[]
): { total: number, details: TaxDetail[], itemDetails: Map<number, TaxDetail[]> } {
  const effectiveRate = subtotal > 0 ? (totalAmount / subtotal) * 100 : 0
  const orderLevelMap = new Map<number, TaxDetail>()
  const itemDetails = new Map<number, TaxDetail[]>()

  for (const cat of cats) {
    if (cat.conditionType === 'rate_exceeds') {
      if (cat.conditionThreshold == null || effectiveRate <= cat.conditionThreshold) continue
    }

    const categoryOverrides = overrides.filter(o => o.categoryId === cat.id)

    for (const item of cartItems) {
      const override = categoryOverrides.find(o => o.menuItemId === item.menuItemId)
      if (override?.isExempt) continue

      const itemRate = override?.rate != null ? override.rate : cat.rate
      const itemTotal = item.price * item.quantity
      const itemShare = subtotal > 0 ? totalAmount * (itemTotal / subtotal) : 0
      const itemTaxAmt = Math.round(itemShare * itemRate * 100) / 100
      if (itemTaxAmt === 0) continue

      // Accumulate order-level detail
      const existing = orderLevelMap.get(cat.id)
      if (existing) {
        existing.taxableAmount = Math.round((existing.taxableAmount + itemShare) * 100) / 100
        existing.taxAmount = Math.round((existing.taxAmount + itemTaxAmt) * 100) / 100
      }
      else {
        orderLevelMap.set(cat.id, {
          categoryId: cat.id,
          categoryName: cat.name,
          rate: cat.rate,
          taxableAmount: Math.round(itemShare * 100) / 100,
          taxAmount: itemTaxAmt
        })
      }

      // Accumulate per-item detail
      const itemList = itemDetails.get(item.menuItemId) || []
      const existingItem = itemList.find(d => d.categoryId === cat.id)
      if (existingItem) {
        existingItem.taxableAmount = Math.round((existingItem.taxableAmount + itemShare) * 100) / 100
        existingItem.taxAmount = Math.round((existingItem.taxAmount + itemTaxAmt) * 100) / 100
      }
      else {
        itemList.push({
          categoryId: cat.id,
          categoryName: cat.name,
          rate: itemRate,
          taxableAmount: Math.round(itemShare * 100) / 100,
          taxAmount: itemTaxAmt
        })
        itemDetails.set(item.menuItemId, itemList)
      }
    }
  }

  const details = Array.from(orderLevelMap.values())
  const total = Math.round(details.reduce((s, d) => s + d.taxAmount, 0) * 100) / 100
  return { total, details, itemDetails }
}

export async function validateTip(
  clientTipAmount: number,
  subtotal: number,
  _combinedTaxRate: number,
  cartItems: CartItemForGratuity[] = []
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

  const empty: ValidatedTip = {
    tipAmount: 0, tipTaxAmount: 0, tipTaxDetails: [], itemTipTaxDetails: new Map(),
    serviceChargeAmount: 0, serviceChargeTaxAmount: 0, serviceChargeTaxDetails: [], itemServiceChargeTaxDetails: new Map()
  }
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

  const activeWhere = and(
    lte(tipTaxCategories.effectiveFrom, restaurantNow),
    or(isNull(tipTaxCategories.effectiveUntil), gte(tipTaxCategories.effectiveUntil!, restaurantNow))
  )

  let tipTaxAmount = 0
  let tipTaxDetails: TaxDetail[] = []
  let itemTipTaxDetails = new Map<number, TaxDetail[]>()

  if (settings.tipSubjectToTax && tipAmount > 0 && cartItems.length > 0) {
    const [cats, rawOverrides] = await Promise.all([
      db.select().from(tipTaxCategories).where(activeWhere),
      db.select().from(tipTaxItemOverrides)
    ])
    const overrides: GratuityTaxOverride[] = rawOverrides.map(o => ({
      menuItemId: o.menuItemId,
      categoryId: o.tipTaxCategoryId,
      rate: o.rateTakeout ?? o.rate,
      isExempt: o.isExempt
    }))
    const result = computeProportionalGratuityTax(tipAmount, subtotal, cartItems, cats, overrides)
    tipTaxAmount = result.total
    tipTaxDetails = result.details
    itemTipTaxDetails = result.itemDetails
  }

  const scActiveWhere = and(
    lte(serviceChargeTaxCategories.effectiveFrom, restaurantNow),
    or(isNull(serviceChargeTaxCategories.effectiveUntil), gte(serviceChargeTaxCategories.effectiveUntil!, restaurantNow))
  )

  let serviceChargeTaxAmount = 0
  let serviceChargeTaxDetails: TaxDetail[] = []
  let itemServiceChargeTaxDetails = new Map<number, TaxDetail[]>()

  if (settings.serviceChargeSubjectToTax && serviceChargeAmount > 0 && cartItems.length > 0) {
    const [cats, rawOverrides] = await Promise.all([
      db.select().from(serviceChargeTaxCategories).where(scActiveWhere),
      db.select().from(serviceChargeTaxItemOverrides)
    ])
    const overrides: GratuityTaxOverride[] = rawOverrides.map(o => ({
      menuItemId: o.menuItemId,
      categoryId: o.serviceChargeTaxCategoryId,
      rate: o.rateTakeout ?? o.rate,
      isExempt: o.isExempt
    }))
    const result = computeProportionalGratuityTax(serviceChargeAmount, subtotal, cartItems, cats, overrides)
    serviceChargeTaxAmount = result.total
    serviceChargeTaxDetails = result.details
    itemServiceChargeTaxDetails = result.itemDetails
  }

  return { tipAmount, tipTaxAmount, tipTaxDetails, itemTipTaxDetails, serviceChargeAmount, serviceChargeTaxAmount, serviceChargeTaxDetails, itemServiceChargeTaxDetails }
}
