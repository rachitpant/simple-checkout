import { eq, inArray } from 'drizzle-orm'
import { useDB } from '~~/server/database'
import { taxCategories, taxItemOverrides, taxGroupRateOverrides, menuItems } from '~~/server/database/schema'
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
 * Override precedence: individual item override → tax group override → default rate.
 * Returns both order-level and per-item tax breakdowns.
 */
export async function calculateTaxes(cartItems: CartItemForTax[]): Promise<TaxCalculationResult> {
  const db = useDB()
  const menuItemIds = cartItems.map(i => i.menuItemId)

  const [categories, overrides, groupOverrides, itemGroupRows, timezone] = await Promise.all([
    db.select().from(taxCategories).orderBy(taxCategories.sortOrder),
    db.select().from(taxItemOverrides),
    db.select().from(taxGroupRateOverrides).where(eq(taxGroupRateOverrides.targetType, 'food_tax')),
    menuItemIds.length > 0
      ? db.select({ id: menuItems.id, taxGroupId: menuItems.taxGroupId }).from(menuItems).where(inArray(menuItems.id, menuItemIds))
      : Promise.resolve([] as { id: number, taxGroupId: number | null }[]),
    getRestaurantTimezone()
  ])

  const now = getRestaurantNow(timezone)
  const itemGroupMap = new Map(itemGroupRows.map(r => [r.id, r.taxGroupId]))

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
  const itemTaxes = new Map<number, ItemTaxDetail[]>()

  for (const category of activeCategories) {
    const defaultRate = category.rateTakeout ?? category.rate
    const categoryItemOverrides = overrides.filter(o => o.taxCategoryId === category.id)
    const categoryGroupOverrides = groupOverrides.filter(o => o.taxCategoryId === category.id)

    let categoryTax = 0
    let categoryTaxableAmount = 0

    for (const item of cartItems) {
      // Individual override takes precedence; fall back to group override
      const itemOverride = categoryItemOverrides.find(o => o.menuItemId === item.menuItemId)
      const groupOverride = !itemOverride
        ? (() => {
            const groupId = itemGroupMap.get(item.menuItemId)
            return groupId ? categoryGroupOverrides.find(g => g.menuItemTaxGroupId === groupId) : undefined
          })()
        : undefined
      const override = itemOverride ?? groupOverride

      if (override?.isExempt) continue

      const itemRate = override
        ? (override.rateTakeout ?? override.rate ?? defaultRate)
        : defaultRate

      const itemTotal = item.unitPrice * item.quantity
      const itemTax = Math.round(itemTotal * itemRate * 100) / 100

      categoryTax += itemTax
      categoryTaxableAmount += itemTotal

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
