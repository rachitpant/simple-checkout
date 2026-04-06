import { useDB } from '~~/server/database'
import { taxCategories, taxItemOverrides } from '~~/server/database/schema'
import { getRestaurantTimezone, getRestaurantNow } from '~~/server/utils/timezone'

export interface TaxLineItem {
  categoryId: number
  categoryName: string
  rate: number // decimal
  taxableAmount: number // dollars
  taxAmount: number // dollars
}

export interface ItemTaxDetail {
  categoryName: string
  rate: number // decimal
  taxAmount: number // dollars
}

export interface TaxCalculationResult {
  taxLineItems: TaxLineItem[] // per-category totals for the order
  itemTaxes: Map<number, ItemTaxDetail[]> // menuItemId → per-category tax for that item
  totalTax: number // dollars
}

interface CartItemForTax {
  menuItemId: number
  unitPrice: number // dollars (base + surcharges)
  quantity: number
}

/**
 * Calculate exact taxes for a validated cart.
 * Uses takeout rates for all online orders.
 * Handles per-item overrides and exemptions.
 * Returns both order-level and per-item tax breakdowns.
 */
export async function calculateTaxes(cartItems: CartItemForTax[]): Promise<TaxCalculationResult> {
  const db = useDB()
  const [categories, overrides, timezone] = await Promise.all([
    db.select().from(taxCategories).orderBy(taxCategories.sortOrder),
    db.select().from(taxItemOverrides),
    getRestaurantTimezone()
  ])

  const now = getRestaurantNow(timezone)

  // Filter to active categories applicable to takeout
  const activeCategories = categories.filter(cat => {
    const effectiveFrom = cat.effectiveFrom instanceof Date ? cat.effectiveFrom : new Date(cat.effectiveFrom)
    const effectiveUntil = cat.effectiveUntil
      ? (cat.effectiveUntil instanceof Date ? cat.effectiveUntil : new Date(cat.effectiveUntil))
      : null
    const isActive = effectiveFrom <= now && (effectiveUntil == null || effectiveUntil > now)
    const appliesToTakeout = cat.appliesTo === 'all' || cat.appliesTo === 'takeout'
    return isActive && appliesToTakeout
  })

  const taxLineItems: TaxLineItem[] = []
  // Track per-item taxes: menuItemId → array of { categoryName, rate, taxAmount }
  const itemTaxes = new Map<number, ItemTaxDetail[]>()

  for (const category of activeCategories) {
    const defaultRate = category.rateTakeout ?? category.rate
    const categoryOverrides = overrides.filter(o => o.taxCategoryId === category.id)

    let categoryTax = 0
    let categoryTaxableAmount = 0

    for (const item of cartItems) {
      const override = categoryOverrides.find(o => o.menuItemId === item.menuItemId)

      if (override?.isExempt) continue

      const itemRate = override
        ? (override.rateTakeout ?? override.rate ?? defaultRate)
        : defaultRate

      const itemTotal = item.unitPrice * item.quantity
      const itemTax = Math.round(itemTotal * itemRate * 100) / 100

      categoryTax += itemTax
      categoryTaxableAmount += itemTotal

      // Store per-item tax
      if (itemTax > 0) {
        const existing = itemTaxes.get(item.menuItemId) || []
        existing.push({
          categoryName: category.name,
          rate: itemRate,
          taxAmount: itemTax
        })
        itemTaxes.set(item.menuItemId, existing)
      }
    }

    if (categoryTax > 0) {
      const roundedTax = Math.round(categoryTax * 100) / 100
      taxLineItems.push({
        categoryId: category.id,
        categoryName: category.name,
        rate: defaultRate,
        taxableAmount: Math.round(categoryTaxableAmount * 100) / 100,
        taxAmount: roundedTax
      })
    }
  }

  const totalTax = Math.round(taxLineItems.reduce((sum, li) => sum + li.taxAmount, 0) * 100) / 100

  return { taxLineItems, itemTaxes, totalTax }
}
