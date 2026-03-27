// stores/cart.ts
import { defineStore } from 'pinia'
import type { Stripe, PaymentIntent } from '@stripe/stripe-js'
import { useCookie } from '#app'
import { type CartItem, type SelectedCartOption, ItemUnavailableError } from '~~/types'
import { getOptionsSurcharge, cartItemKey } from '~/utils/optionUtils'
import { useMenuStore } from '~/stores/menuStore'
import type { User } from '#auth-utils'

const CART_COOKIE_NAME = 'store_shopping_cart'
const CART_COUPON_CODE_COOKIE_NAME = 'store_cart_coupon_code'
const CART_PAYMENT_INTENT_COOKIE_NAME = 'store_payment_intent'
const COOKIE_EXPIRES_HOURS = 2
const MAX_UNIQUE_CART_ITEMS = 10

export const useCartStore = defineStore('cart', () => {
  // Initialize cart from cookie
  const menuStore = useMenuStore()
  const { fetch: refreshSession } = useUserSession()

  const cartCookie = useCookie<CartItem[]>(CART_COOKIE_NAME, {
    default: () => [],
    maxAge: COOKIE_EXPIRES_HOURS * 60 * 60, // seconds
    sameSite: 'lax'
  })

  const cartCouponCode = useCookie<string>(CART_COUPON_CODE_COOKIE_NAME, {
    default: () => '',
    maxAge: COOKIE_EXPIRES_HOURS * 60 * 60, // seconds
    sameSite: 'lax'
  })

  // payment intent cookie only stores id of the payment intent.
  const paymentIntentId = useCookie<string | null>(CART_PAYMENT_INTENT_COOKIE_NAME, {
    default: () => null,
    maxAge: COOKIE_EXPIRES_HOURS * 60 * 60, // seconds
    sameSite: 'lax'
  })

  const cart = ref<CartItem[]>(migrateCartItems(cartCookie.value))
  const cartUpdated = ref(false)

  // Add payment intent state
  const paymentIntent = ref<(PaymentIntent & {
    metadata?: { [key: string]: string }
    customer?: string | null
  }) | null>(null)

  // Selected pickup time
  const pickupTime = ref<string | null>(null) // HH:MM format

  // Cart limit
  const cartLimitReached = computed(() => cart.value.length >= MAX_UNIQUE_CART_ITEMS)

  /** Migrate old cart cookies that use `product` key to `menuItem` */
  function migrateCartItems(items: any[]): CartItem[] {
    if (!items || items.length === 0) return []
    return items.map((item) => {
      if (item.product && !item.menuItem) {
        return { menuItem: item.product, quantity: item.quantity, specialInstructions: item.specialInstructions, selectedOptions: item.selectedOptions }
      }
      return item
    })
  }

  /** Strip heavy fields from menuItem to keep cookie under 4KB */
  function slimCartForCookie(items: CartItem[]) {
    return items.map(item => ({
      menuItem: {
        id: item.menuItem.id,
        name: item.menuItem.name,
        price: item.menuItem.price
      },
      quantity: item.quantity,
      ...(item.specialInstructions ? { specialInstructions: item.specialInstructions } : {}),
      ...(item.selectedOptions ? { selectedOptions: item.selectedOptions } : {})
    }))
  }

  async function init() {
    if (paymentIntentId.value) {
      const { data } = await useFetch<PaymentIntent | null>(`/api/stripe/payment-intent/${paymentIntentId.value}`, { default: () => null })
      if (data) {
        paymentIntent.value = data.value
      }
    }
  }

  // 1. Watch and persist cart to cookie, and update Stripe intent
  watch(cart, async (newCart) => {
    cartCookie.value = slimCartForCookie(newCart) as CartItem[]
    refreshCookie(CART_COOKIE_NAME)
    await nextTick()
    if (paymentIntent && paymentIntent.value?.status == 'succeeded') {
      return
    }
    if (newCart?.length > 0) {
      await updatePaymentIntent()
    }
    else {
      await cancelPaymentIntent(false)
    }
  }, { deep: true })

  // If cart cookie has changed , because user updated the cart in a different tab - resulting in cart cookie update , update the cart also.
  watch(cartCookie, async (newCartCookie) => {
    const migrated = migrateCartItems(newCartCookie)
    // Compare slim versions to avoid circular updates (cookie stores slim data, cart has full menuItem)
    if (JSON.stringify(slimCartForCookie(migrated as CartItem[])) !== JSON.stringify(slimCartForCookie(cart.value))) {
      cart.value = migrated
    }
  })

  // If payment intent id has changed because signed out in a different tab - resulting in payment intent cookie update , update the payment intent also.
  watch(paymentIntentId, async (newPaymentIntentId) => {
    if (newPaymentIntentId && newPaymentIntentId !== paymentIntent.value?.id) {
      // This will only happen when user signs out a different tab.
      await refreshSession()
      await init()
    }
  })

  // When pickup time changes, update the payment intent metadata
  watch(pickupTime, async () => {
    if (paymentIntent.value?.id && cart.value.length > 0) {
      await updatePaymentIntent()
    }
  })

  // 2. Watch and persist paymentIntent ID to cookie
  watch(paymentIntent, (newPaymentIntent) => {
    paymentIntentId.value = newPaymentIntent ? newPaymentIntent.id : null
  })

  async function applyCoupon() {
    try {
      const couponCode = cartCouponCode.value
      if (!couponCode || couponCode == '') return
      paymentIntent.value = await $fetch<PaymentIntent>('/api/stripe/apply-coupon', {
        method: 'POST',
        body: { couponCode }
      })
    }
    catch (error) {
      cartCouponCode.value = ''
      throw error
    }
  }

  async function removeCoupon() {
    cartCouponCode.value = ''
    await refreshSession()
    await updatePaymentIntent()
  }

  async function updateCartFromInventory() {
    await menuStore.fetchInventory()
    const updatedCartItems: CartItem[] = []
    for (const cartItem of cart.value) {
      // Find the current item in inventory
      const currentItem = menuStore.getVisibleAndAvailableItems.find(p => p.id === cartItem.menuItem.id)

      if (currentItem) {
        updatedCartItems.push({
          menuItem: currentItem,
          quantity: cartItem.quantity,
          specialInstructions: cartItem.specialInstructions,
          selectedOptions: cartItem.selectedOptions
        })
      }
    }
    // Compare by item IDs, quantities, and options to detect actual stock changes
    const serialize = (items: CartItem[]) => items.map(i => cartItemKey(i) + ':' + i.quantity).join(',')
    if (serialize(updatedCartItems) !== serialize(cart.value)) {
      cartUpdated.value = true
    }
    // Always hydrate cart with full menuItem data (cookie only stores slim fields)
    cart.value = updatedCartItems
    return
  }

  // Actions
  async function addItem(menuItem: CartItem['menuItem'], quantity = 1, specialInstructions?: string, selectedOptions?: SelectedCartOption[]) {
    // Get updated item
    const updatedItem = menuStore.getVisibleAndAvailableItems.find(p => p.id === menuItem.id)

    if (!updatedItem) {
      // also remove from cart.
      const index = cart.value.findIndex(item => item.menuItem.id === menuItem.id)
      if (index != -1)
        cart.value.splice(index, 1)

      throw new ItemUnavailableError('That item is not available anymore.')
    }

    // Build a temporary item to compute the key for matching
    const newItem: CartItem = { menuItem: updatedItem, quantity, specialInstructions, selectedOptions }
    const newKey = cartItemKey(newItem)

    // Find existing item with same key (same menuItemId + same options + same instructions)
    const index = cart.value.findIndex(item => cartItemKey(item) === newKey)

    // Block new unique entries beyond the limit (incrementing existing items is still allowed)
    if (index === -1 && cart.value.length >= MAX_UNIQUE_CART_ITEMS) {
      throw new Error(`Cart is limited to ${MAX_UNIQUE_CART_ITEMS} unique items. Please place a separate order for additional items.`)
    }

    const existingQuantity = index !== -1 ? cart.value[index].quantity : 0
    const finalQuantity = Math.min(existingQuantity + quantity, 10)

    if (index !== -1) {
      const existingItem = cart.value[index] as CartItem

      cart.value[index] = {
        ...existingItem,
        quantity: finalQuantity,
        ...(specialInstructions !== undefined && { specialInstructions })
      }
    }
    else {
      cart.value.push({ menuItem: updatedItem, quantity: finalQuantity, specialInstructions, selectedOptions })
    }

    // if the quantity being added is different than the original quantity request to add.
    if (finalQuantity != (existingQuantity + quantity)) {
      throw new Error(`Your cart has the maximum available items.`)
    }
  }

  function removeItem(menuItemId: number, key?: string) {
    if (key) {
      cart.value = cart.value.filter(item => cartItemKey(item) !== key)
    }
    else {
      cart.value = cart.value.filter(item => item.menuItem.id !== menuItemId)
    }
  }

  async function incrementQuantity(cartItem: CartItem) {
    await addItem(cartItem.menuItem, 1, cartItem.specialInstructions, cartItem.selectedOptions)
  }

  async function decrementQuantity(cartItem: CartItem) {
    const key = cartItemKey(cartItem)
    const itemFromCart = cart.value.find(item => cartItemKey(item) === key)
    if (!itemFromCart) return
    itemFromCart.quantity = Math.max(1, itemFromCart.quantity - 1)
  }

  function getTotalPrice(): string {
    return cart.value.reduce((total, item) => {
      const unitPrice = item.menuItem.price + getOptionsSurcharge(item.selectedOptions)
      return total + unitPrice * item.quantity
    }, 0).toFixed(2)
  }

  function getTotalStripePrice(): number {
    return cart.value.reduce((total, item) => {
      const unitPrice = item.menuItem.price + getOptionsSurcharge(item.selectedOptions)
      return total + unitPrice * item.quantity
    }, 0) * 100
  }

  function getQuantityInCart(menuItemId?: number): number {
    if (menuItemId) {
      return cart.value.find(item => item.menuItem.id === menuItemId)?.quantity ?? 0
    }
    else {
      return cart.value.reduce((total, item) => total + item.quantity, 0)
    }
  }

  async function createPaymentIntent(): Promise<PaymentIntent> {
    try {
      paymentIntent.value = await $fetch<PaymentIntent>('/api/stripe/payment-intent/create', {
        method: 'POST',
        body: { pickupTime: pickupTime.value }
      })
      paymentIntentId.value = paymentIntent.value?.id
      return paymentIntent.value
    }
    catch (error: any) {
      throw error
    }
  }

  async function updatePaymentIntent(): Promise<void> {
    if (paymentIntent.value?.id || paymentIntentId.value) {
      try {
        paymentIntent.value = await $fetch<PaymentIntent>('/api/stripe/payment-intent/update', {
          method: 'POST',
          body: { pickupTime: pickupTime.value }
        })
      }
      catch (error: any) {
        if (error.data?.statusMessage == 'CART_EMPTY') {
          await cancelPaymentIntent(false)
        }
        throw error
      }
    }
  }

  async function cancelPaymentIntent(autoRecreate = true): Promise<void> {
    try {
      const pi = paymentIntentId.value || paymentIntent.value?.id
      if (!pi) {
        return
      }
      await $fetch('/api/stripe/payment-intent/cancel', {
        method: 'POST',
        body: {
          paymentIntentId: pi
        }
      })
      // Clear local state after successful cancellation
      paymentIntent.value = null
      paymentIntentId.value = null
      cartCouponCode.value = ''
      if (autoRecreate) {
        await createPaymentIntent()
      }
    }
    catch (error: any) {
      if (error.data?.statusMessage == 'payment_intent_unexpected_state') {
        paymentIntent.value = null
        paymentIntentId.value = null
      }
      console.error('Failed to cancel payment intent:', error)
      // You might want to handle this error more gracefully
    }
  }

  // Add function to set payment intent
  function setPaymentIntent(intent: PaymentIntent) {
    paymentIntent.value = intent
  }

  return {
    cart,
    cartCookie,
    cartCouponCode,
    applyCoupon,
    removeCoupon,
    addItem,
    removeItem,
    incrementQuantity,
    decrementQuantity,
    getTotalPrice,
    getTotalStripePrice,
    getQuantityInCart,
    paymentIntent,
    paymentIntentId,
    pickupTime,
    setPaymentIntent,
    createPaymentIntent,
    updatePaymentIntent,
    cancelPaymentIntent,
    updateCartFromInventory,
    cartUpdated,
    cartLimitReached,
    init
  }
})
