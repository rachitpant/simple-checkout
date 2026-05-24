import type { H3Event } from 'h3'
import { TZDate } from '@date-fns/tz'
import { eq } from 'drizzle-orm'
import { isItemAvailableAtTime } from './availability'
import type { CartItem, MenuItem, SelectedCartOption } from '~~/types'
import { validateSelectedOptions } from '~~/server/utils/optionUtils'
import { useDB } from '~~/server/database'
import { pendingCarts } from '~~/server/database/schema'
import { calculateTaxes, type TaxLineItem, type ItemTaxDetail } from '~~/server/utils/taxCalculation'

export interface SimplifiedCartItem {
  menuItemId: number
  price: number
  quantity: number
  selectedOptions?: SelectedCartOption[]
  specialInstructions?: string
  taxDetails?: { categoryName: string, rate: number, taxAmount: number }[]
  tipTaxDetails?: { categoryId: number, categoryName: string, rate: number, taxableAmount: number, taxAmount: number }[]
  serviceChargeTaxDetails?: { categoryId: number, categoryName: string, rate: number, taxableAmount: number, taxAmount: number }[]
}

export interface ValidatedCart {
  cartRefId: string
  simplifiedCartItems: SimplifiedCartItem[]
  amount: number // subtotal in dollars (before tax/coupon)
  taxAmount: number
  taxLineItems: TaxLineItem[]
  itemTaxes: Map<number, ItemTaxDetail[]> // menuItemId → per-category tax
  pricesUpdated: boolean
}

const CART_REF_COOKIE = 'store_cart_ref'

/**
 * Read cart from DB by cartRefId cookie, validate prices against current inventory,
 * and return simplified + validated cart items.
 */
export async function getValidatedCartFromDb(event: H3Event): Promise<ValidatedCart> {
  const cartRefId = getCookie(event, CART_REF_COOKIE)

  if (!cartRefId) {
    throw createError({
      statusCode: 400,
      message: 'No cart reference found'
    })
  }

  const db = useDB()
  const row = await db.select()
    .from(pendingCarts)
    .where(eq(pendingCarts.cartRefId, cartRefId))
    .get()

  if (!row) {
    throw createError({
      statusCode: 400,
      statusMessage: 'CART_EMPTY',
      message: 'Cart not found'
    })
  }

  const cartItems = JSON.parse(row.cartItems) as CartItem[]

  if (!cartItems || cartItems.length === 0) {
    throw createError({
      statusCode: 400,
      statusMessage: 'CART_EMPTY',
      message: 'Cart is empty'
    })
  }

  const preorderShiftRaw = getCookie(event, 'store_preorder_shift')
  const preorderShift = preorderShiftRaw ? JSON.parse(preorderShiftRaw) as { openTime: string } : null

  // Fetch current inventory and timezone
  const [inventory, timezone] = await Promise.all([
    $fetch<MenuItem[]>('/api/inventory'),
    getRestaurantTimezone()
  ])

  const simplifiedCartItems: SimplifiedCartItem[] = []
  let amount = 0
  let pricesUpdated = false

  for (const item of cartItems) {
    const menuItem = item.menuItem
    const inventoryItem = inventory.find(p => p.id === menuItem.id)

    if (!inventoryItem) {
      throw createError({
        statusCode: 422,
        message: `Item not found: ${menuItem.id}`
      })
    }

    const available = preorderShift
      ? isItemAvailableAtTime(inventoryItem, new TZDate(new Date(), timezone).getDay(), preorderShift.openTime)
      : isItemCurrentlyAvailable(inventoryItem, timezone)
    if (!available) {
      throw createError({
        statusCode: 422,
        message: `Item "${inventoryItem.name}" is not currently available`
      })
    }

    // Use current DB price — if it differs from cart's cached price, flag it
    if (inventoryItem.price !== menuItem.price) {
      pricesUpdated = true
    }

    let optionsSurcharge = 0
    if (item.selectedOptions && item.selectedOptions.length > 0) {
      optionsSurcharge = validateSelectedOptions(inventoryItem.options, item.selectedOptions)
    }

    const unitPrice = inventoryItem.price + optionsSurcharge
    amount += unitPrice * item.quantity
    simplifiedCartItems.push({
      menuItemId: menuItem.id,
      price: unitPrice,
      quantity: item.quantity,
      ...(item.selectedOptions ? { selectedOptions: item.selectedOptions } : {}),
      ...(item.specialInstructions ? { specialInstructions: item.specialInstructions } : {})
    })
  }

  // Calculate taxes on full subtotal (tax applies before coupon discounts)
  const taxResult = await calculateTaxes(
    simplifiedCartItems.map(item => ({
      menuItemId: item.menuItemId,
      unitPrice: item.price,
      quantity: item.quantity
    }))
  )

  // Attach per-item tax details to simplified cart items
  for (const item of simplifiedCartItems) {
    const taxes = taxResult.itemTaxes.get(item.menuItemId)
    if (taxes && taxes.length > 0) {
      item.taxDetails = taxes
    }
  }

  return {
    cartRefId,
    simplifiedCartItems,
    amount,
    taxAmount: taxResult.totalTax,
    taxLineItems: taxResult.taxLineItems,
    itemTaxes: taxResult.itemTaxes,
    pricesUpdated
  }
}
