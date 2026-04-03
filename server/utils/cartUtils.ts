import type { H3Event } from 'h3'
import { eq } from 'drizzle-orm'
import type { CartItem, MenuItem, SelectedCartOption } from '~~/types'
import { validateSelectedOptions } from '~~/server/utils/optionUtils'
import { useDB } from '~~/server/database'
import { pendingCarts } from '~~/server/database/schema'

export interface SimplifiedCartItem {
  menuItemId: number
  price: number
  quantity: number
  selectedOptions?: SelectedCartOption[]
  specialInstructions?: string
}

export interface ValidatedCart {
  cartRefId: string
  simplifiedCartItems: SimplifiedCartItem[]
  amount: number // total in dollars
  pricesUpdated: boolean // true if any item prices were adjusted to current DB prices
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

    if (!isItemCurrentlyAvailable(inventoryItem, timezone)) {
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

  return { cartRefId, simplifiedCartItems, amount, pricesUpdated }
}
