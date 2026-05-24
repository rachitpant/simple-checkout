// stores/cart.ts
import { defineStore } from 'pinia'
import type { PaymentIntent } from '@stripe/stripe-js'
import { useCookie } from '#app'
import { type CartItem, type SelectedCartOption, ItemUnavailableError } from '~~/types'
import { getOptionsSurcharge, cartItemKey } from '~/utils/optionUtils'
import { useMenuStore } from '~/stores/menuStore'
import { isItemAvailableAtTime } from '~/composables/useAvailability'

const CART_REF_COOKIE_NAME = 'store_cart_ref'
const CART_UPDATED_COOKIE_NAME = 'store_cart_updated'
const CART_COUPON_CODE_COOKIE_NAME = 'store_cart_coupon_code'
const CART_PAYMENT_INTENT_COOKIE_NAME = 'store_payment_intent'
const CART_PICKUP_TIME_COOKIE_NAME = 'store_pickup_time'
const CART_PREORDER_SHIFT_COOKIE_NAME = 'store_preorder_shift'
const CART_TIP_TYPE_COOKIE_NAME = 'store_tip_type'
const CART_TIP_PERCENT_COOKIE_NAME = 'store_tip_percent'
const CART_TIP_CUSTOM_COOKIE_NAME = 'store_tip_custom'
const COOKIE_EXPIRES_HOURS = 2
const SAVE_DEBOUNCE_MS = 500

export const useCartStore = defineStore('cart', () => {
  const menuStore = useMenuStore()
  const { fetch: refreshSession } = useUserSession()

  // Tiny reference cookies (replaces the big cart cookie)
  const cartRefId = useCookie<string | null>(CART_REF_COOKIE_NAME, {
    default: () => null,
    maxAge: COOKIE_EXPIRES_HOURS * 60 * 60,
    sameSite: 'lax'
  })

  const cartLastUpdated = useCookie<string | null>(CART_UPDATED_COOKIE_NAME, {
    default: () => null,
    maxAge: COOKIE_EXPIRES_HOURS * 60 * 60,
    sameSite: 'lax'
  })

  const cartCouponCode = useCookie<string>(CART_COUPON_CODE_COOKIE_NAME, {
    default: () => '',
    maxAge: COOKIE_EXPIRES_HOURS * 60 * 60,
    sameSite: 'lax'
  })

  const paymentIntentId = useCookie<string | null>(CART_PAYMENT_INTENT_COOKIE_NAME, {
    default: () => null,
    maxAge: COOKIE_EXPIRES_HOURS * 60 * 60,
    sameSite: 'lax'
  })

  const cart = ref<CartItem[]>([])
  const cartUpdated = ref(false)
  const saving = ref(false)

  // Tip state
  interface TipConfig { enabled: boolean, mode: string, rates: number[], mandatoryRate: number, mandatoryThreshold: number | null, subjectToTax: boolean, serviceChargeSubjectToTax: boolean, label: string }
  const tipConfig = ref<TipConfig>({ enabled: false, mode: 'voluntary', rates: [], mandatoryRate: 18, mandatoryThreshold: null, subjectToTax: false, serviceChargeSubjectToTax: false, label: 'Gratuity' })
  const tipType = useCookie<'percent' | 'custom' | 'none'>(CART_TIP_TYPE_COOKIE_NAME, {
    default: () => 'none',
    maxAge: COOKIE_EXPIRES_HOURS * 60 * 60,
    sameSite: 'lax'
  })
  const tipPercent = useCookie<number>(CART_TIP_PERCENT_COOKIE_NAME, {
    default: () => 0,
    maxAge: COOKIE_EXPIRES_HOURS * 60 * 60,
    sameSite: 'lax'
  })
  const tipCustomAmount = useCookie<number>(CART_TIP_CUSTOM_COOKIE_NAME, {
    default: () => 0,
    maxAge: COOKIE_EXPIRES_HOURS * 60 * 60,
    sameSite: 'lax'
  })

  // Client-side estimate of the mandatory service charge amount
  const serviceChargeEstimate = computed(() => {
    if (!tipConfig.value.enabled) return 0
    const mode = tipConfig.value.mode
    const subtotal = parseFloat(getTotalPrice())
    const threshold = tipConfig.value.mandatoryThreshold
    const mandatoryApplies
      = mode === 'mandatory'
      || mode === 'mixed_always_all'
      || ((mode === 'mixed_threshold' || mode === 'mixed_threshold_all') && (threshold == null || subtotal >= threshold))
    if (!mandatoryApplies) return 0
    return Math.round(subtotal * tipConfig.value.mandatoryRate) / 100
  })

  // Client-side voluntary tip amount
  const tipAmount = computed(() => {
    if (!tipConfig.value.enabled) return 0
    const mode = tipConfig.value.mode
    const subtotal = parseFloat(getTotalPrice())
    const threshold = tipConfig.value.mandatoryThreshold
    const voluntaryAllowed
      = mode === 'voluntary'
      || mode === 'mixed_always_all'
      || mode === 'mixed_threshold_all'
      || (mode === 'mixed_threshold' && threshold != null && subtotal < threshold)
    if (!voluntaryAllowed) return 0
    if (tipType.value === 'none') return 0
    if (tipType.value === 'custom') return Math.round(tipCustomAmount.value * 100) / 100
    return Math.round(subtotal * tipPercent.value) / 100
  })

  async function fetchTipConfig() {
    try {
      const { data } = await $fetch<{ data: TipConfig }>('/api/tip-config')
      tipConfig.value = data
    }
    catch {
      // Tip config is optional
    }
  }

  // Tax rates for estimated tax calculation
  interface TaxRateInfo { id: number, name: string, rate: number, overrides: { menuItemId: number, rate: number, isExempt: boolean }[] }
  const taxRates = ref<TaxRateInfo[]>([])

  async function fetchTaxRates() {
    try {
      const { data } = await $fetch<{ data: TaxRateInfo[] }>('/api/tax-rates')
      taxRates.value = data
    }
    catch {
      // Tax rates are optional — don't block cart functionality
    }
  }

  const estimatedTax = computed(() => {
    if (taxRates.value.length === 0 || cart.value.length === 0) return 0
    let total = 0
    for (const category of taxRates.value) {
      for (const item of cart.value) {
        const override = category.overrides.find(o => o.menuItemId === item.menuItem.id)
        if (override?.isExempt) continue
        const rate = override ? override.rate : category.rate
        const unitPrice = item.menuItem.price + getOptionsSurcharge(item.selectedOptions)
        total += unitPrice * item.quantity * rate
      }
    }
    return Math.round(total * 100) / 100
  })

  const paymentIntent = ref<(PaymentIntent & {
    metadata?: { [key: string]: string }
    customer?: string | null
  }) | null>(null)

  const customerSessionClientSecret = ref<string | undefined>()

  const pickupTime = useCookie<string | null>(CART_PICKUP_TIME_COOKIE_NAME, {
    default: () => null,
    maxAge: COOKIE_EXPIRES_HOURS * 60 * 60,
    sameSite: 'lax'
  })

  // Preorder state — persisted in cookie so refresh doesn't lose context
  interface PreorderShift { shiftIndex: number, openTime: string, closeTime: string, label: string }
  const preorderShift = useCookie<PreorderShift | null>(CART_PREORDER_SHIFT_COOKIE_NAME, {
    default: () => null,
    maxAge: COOKIE_EXPIRES_HOURS * 60 * 60,
    sameSite: 'lax'
  })
  const isPreorder = computed(() => preorderShift.value !== null)

  function setPreorder(shift: PreorderShift | null) {
    preorderShift.value = shift
    pickupTime.value = null
  }

  function clearPreorder() {
    preorderShift.value = null
    pickupTime.value = null
  }
  // Debounce timer
  let saveTimer: ReturnType<typeof setTimeout> | null = null
  // Track the last timestamp this tab saved, to skip cross-tab watcher for own saves
  let lastSavedTimestamp: string | null = null

  /** Strip heavy fields from menuItem for DB storage */
  function slimCartItems(items: CartItem[]) {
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

  /** Save cart to server (debounced) */
  function debouncedSave() {
    if (saveTimer) clearTimeout(saveTimer)
    saveTimer = setTimeout(() => {
      void saveCartToServer()
    }, SAVE_DEBOUNCE_MS)
  }

  /** Update payment intent (debounced) */
  let piTimer: ReturnType<typeof setTimeout> | null = null
  function debouncedUpdatePI() {
    if (piTimer) clearTimeout(piTimer)
    piTimer = setTimeout(() => {
      void updatePaymentIntent()
    }, SAVE_DEBOUNCE_MS)
  }

  /** Save cart to server immediately */
  async function saveCartToServer() {
    if (saving.value) return
    saving.value = true
    try {
      const result = await $fetch<{ cartRefId: string, lastUpdatedAt: number }>('/api/cart/save', {
        method: 'POST',
        body: { cartItems: slimCartItems(cart.value) }
      })
      cartRefId.value = result.cartRefId
      lastSavedTimestamp = String(result.lastUpdatedAt)
      cartLastUpdated.value = lastSavedTimestamp
    }
    catch (error) {
      console.error('Failed to save cart to server:', error)
    }
    finally {
      saving.value = false
    }
  }

  /** Clear cart completely. Pass clearServer=false when payment succeeded — webhook handles server cleanup. */
  async function clearCart(clearServer = true) {
    cart.value = []
    paymentIntent.value = null
    paymentIntentId.value = null
    cartCouponCode.value = ''
    pickupTime.value = null
    tipType.value = 'none'
    tipPercent.value = 0
    tipCustomAmount.value = 0
    if (saveTimer) clearTimeout(saveTimer)
    if (clearServer) {
      try {
        await $fetch('/api/cart/clear', { method: 'POST' })
      }
      catch (error) {
        console.error('Failed to clear cart on server:', error)
      }
    }
    cartRefId.value = null
    cartLastUpdated.value = null
  }

  async function init() {
    // Fetch tax rates and tip config
    await Promise.all([fetchTaxRates(), fetchTipConfig()])

    // Hydrate cart from DB if cartRefId exists
    if (cartRefId.value) {
      try {
        const data = await $fetch<{ cartItems: CartItem[], lastUpdatedAt: number }>(`/api/cart/${cartRefId.value}`)
        cart.value = data.cartItems || []
        cartLastUpdated.value = String(data.lastUpdatedAt)
        // Hydrate slim items with full menuItem data from store
        await hydrateCartFromMenu()
      }
      catch (error: unknown) {
        const err = error as { statusCode?: number }
        if (err.statusCode === 404) {
          // Cart was deleted (e.g. order placed), clear local state
          cartRefId.value = null
          cartLastUpdated.value = null
        }
        console.error('Failed to hydrate cart from server:', error)
      }
    }

    // Load existing payment intent
    if (paymentIntentId.value) {
      try {
        const data = await $fetch<PaymentIntent | null>(`/api/stripe/payment-intent/${paymentIntentId.value}`)
        if (data) {
          paymentIntent.value = data
        }
      }
      catch (error) {
        console.error('Failed to load payment intent:', error)
      }
    }
  }

  /** Hydrate slim cart items with full menuItem data from menuStore */
  async function hydrateCartFromMenu() {
    if (cart.value.length === 0) return
    if (menuStore.getVisibleAndAvailableItems.length === 0) {
      await menuStore.fetchInventory()
    }
    const now = new Date()
    const hydrated: CartItem[] = []
    for (const item of cart.value) {
      const fullItem = preorderShift.value
        ? menuStore.getVisibleItems.find(p => p.id === item.menuItem.id && isItemAvailableAtTime(p, now.getDay(), preorderShift.value!.openTime))
        : menuStore.getVisibleAndAvailableItems.find(p => p.id === item.menuItem.id)
      if (fullItem) {
        hydrated.push({
          menuItem: fullItem,
          quantity: item.quantity,
          specialInstructions: item.specialInstructions,
          selectedOptions: item.selectedOptions
        })
      }
    }
    cart.value = hydrated
  }

  // Watch cart changes → debounced save to server + update payment intent
  watch(cart, async (newCart) => {
    if (newCart.length > 0) {
      debouncedSave()
    }
    else if (cartRefId.value) {
      // Last item removed — clear DB row and cookies
      if (saveTimer) clearTimeout(saveTimer)
      try {
        await $fetch('/api/cart/clear', { method: 'POST' })
      }
      catch (error) {
        console.error('Failed to clear cart on server:', error)
      }
      cartRefId.value = null
      cartLastUpdated.value = null
    }
    if (paymentIntent.value?.status == 'succeeded') {
      paymentIntent.value = null
      paymentIntentId.value = null
      return
    }
    if (newCart.length > 0) {
      debouncedUpdatePI()
    }
    else {
      if (piTimer) {
        clearTimeout(piTimer)
        piTimer = null
      }
      await cancelPaymentIntent(false)
    }
  }, { deep: true })

  // Cross-tab sync: watch cartRefId cookie — if another tab clears the cart, this goes null
  watch(cartRefId, (newVal, oldVal) => {
    if (!newVal && oldVal && cart.value.length > 0) {
      // Another tab cleared the cart
      cart.value = []
      paymentIntent.value = null
      paymentIntentId.value = null
      cartCouponCode.value = ''
      pickupTime.value = null
      tipType.value = 'none'
      tipPercent.value = 0
      tipCustomAmount.value = 0
      cartLastUpdated.value = null
    }
  })

  // Cross-tab sync: watch cartLastUpdated cookie for changes from other tabs
  watch(cartLastUpdated, async (newVal, oldVal) => {
    if (newVal && newVal === lastSavedTimestamp) {
      return
    }
    if (newVal && oldVal && newVal !== oldVal && cartRefId.value) {
      try {
        const data = await $fetch<{ cartItems: CartItem[], lastUpdatedAt: number }>(`/api/cart/${cartRefId.value}`)
        // Compare slim versions to avoid circular updates
        if (JSON.stringify(slimCartItems(data.cartItems as CartItem[])) !== JSON.stringify(slimCartItems(cart.value))) {
          cart.value = data.cartItems || []
          await hydrateCartFromMenu()
        }
      }
      catch (error) {
        console.error('Failed to sync cart from other tab:', error)
      }
    }
  })

  // Watch payment intent id cookie for cross-tab sign-out detection
  watch(paymentIntentId, async (newPaymentIntentId) => {
    if (newPaymentIntentId && newPaymentIntentId !== paymentIntent.value?.id) {
      await refreshSession()
      await init()
    }
  })

  // When pickup time or tip changes, update the payment intent
  watch(pickupTime, async () => {
    if (paymentIntent.value?.id && cart.value.length > 0) {
      await updatePaymentIntent()
    }
  })

  watch([tipAmount, serviceChargeEstimate], async () => {
    if (paymentIntent.value?.id && cart.value.length > 0) {
      await updatePaymentIntent()
    }
  })

  // Persist paymentIntent ID to cookie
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
    const now = new Date()
    const updatedCartItems: CartItem[] = []
    for (const cartItem of cart.value) {
      const currentItem = preorderShift.value
        ? menuStore.getVisibleItems.find(p => p.id === cartItem.menuItem.id && isItemAvailableAtTime(p, now.getDay(), preorderShift.value!.openTime))
        : menuStore.getVisibleAndAvailableItems.find(p => p.id === cartItem.menuItem.id)
      if (currentItem) {
        updatedCartItems.push({
          menuItem: currentItem,
          quantity: cartItem.quantity,
          specialInstructions: cartItem.specialInstructions,
          selectedOptions: cartItem.selectedOptions
        })
      }
    }
    const serialize = (items: CartItem[]) => items.map(i => cartItemKey(i) + ':' + i.quantity + ':' + i.menuItem.price).join(',')
    if (serialize(updatedCartItems) !== serialize(cart.value)) {
      cartUpdated.value = true
    }
    cart.value = updatedCartItems
  }

  async function addItem(menuItem: CartItem['menuItem'], quantity = 1, specialInstructions?: string, selectedOptions?: SelectedCartOption[]) {
    const updatedItem = preorderShift.value
      ? menuStore.getVisibleItems.find(p => p.id === menuItem.id && isItemAvailableAtTime(p, new Date().getDay(), preorderShift.value!.openTime))
      : menuStore.getVisibleAndAvailableItems.find(p => p.id === menuItem.id)

    if (!updatedItem) {
      const index = cart.value.findIndex(item => item.menuItem.id === menuItem.id)
      if (index != -1)
        cart.value.splice(index, 1)
      throw new ItemUnavailableError('That item is not available anymore.')
    }

    const newItem: CartItem = { menuItem: updatedItem, quantity, specialInstructions, selectedOptions }
    const newKey = cartItemKey(newItem)
    const index = cart.value.findIndex(item => cartItemKey(item) === newKey)

    // Total quantity across ALL variants of the same menuItemId
    const thisVariantQty = index !== -1 ? cart.value[index]!.quantity : 0
    const otherVariantsQty = cart.value
      .filter((item, i) => item.menuItem.id === updatedItem.id && i !== index)
      .reduce((sum, item) => sum + item.quantity, 0)
    const room = 10 - otherVariantsQty
    const finalQuantity = Math.min(thisVariantQty + quantity, room)

    if (finalQuantity <= 0) {
      throw new Error(`You cannot add more of this item.`)
    }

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

    if (finalQuantity !== thisVariantQty + quantity) {
      throw new Error(`You cannot add more of this item.`)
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

  function getQuantityInCart(menuItemId?: number): number {
    if (menuItemId) {
      return cart.value
        .filter(item => item.menuItem.id === menuItemId)
        .reduce((sum, item) => sum + item.quantity, 0)
    }
    else {
      return cart.value.reduce((total, item) => total + item.quantity, 0)
    }
  }

  async function createPaymentIntent(): Promise<PaymentIntent> {
    // Ensure cart is saved to server before creating payment intent
    if (saveTimer) {
      clearTimeout(saveTimer)
      saveTimer = null
    }
    await saveCartToServer()

    const result = await $fetch<{ paymentIntent: PaymentIntent, customerSessionClientSecret?: string }>('/api/stripe/payment-intent/create', {
      method: 'POST',
      body: { pickupTime: pickupTime.value, tipAmount: tipAmount.value }
    })
    customerSessionClientSecret.value = result.customerSessionClientSecret
    paymentIntent.value = result.paymentIntent
    paymentIntentId.value = result.paymentIntent?.id
    return result.paymentIntent
  }

  async function updatePaymentIntent(): Promise<void> {
    const status = paymentIntent.value?.status
    if (status === 'succeeded' || status === 'canceled' || status === 'processing') return

    if (paymentIntent.value?.id || paymentIntentId.value) {
      // Ensure cart is saved to server before updating payment intent
      if (saveTimer) {
        clearTimeout(saveTimer)
        saveTimer = null
      }
      await saveCartToServer()

      try {
        paymentIntent.value = await $fetch<PaymentIntent>('/api/stripe/payment-intent/update', {
          method: 'POST',
          body: { pickupTime: pickupTime.value, tipAmount: tipAmount.value }
        })
      }
      catch (error: unknown) {
        const err = error as { data?: { statusMessage?: string } }
        if (err.data?.statusMessage == 'CART_EMPTY') {
          await cancelPaymentIntent(false)
        }
        else if (err.data?.statusMessage !== 'INVALID_STATE') {
          throw error
        }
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
      paymentIntent.value = null
      paymentIntentId.value = null
      cartCouponCode.value = ''
      if (autoRecreate) {
        await createPaymentIntent()
      }
    }
    catch (error: unknown) {
      const err = error as { data?: { statusMessage?: string } }
      if (err.data?.statusMessage == 'payment_intent_unexpected_state') {
        paymentIntent.value = null
        paymentIntentId.value = null
      }
      console.error('Failed to cancel payment intent:', error)
    }
  }

  function setPaymentIntent(intent: PaymentIntent) {
    paymentIntent.value = intent
  }

  return {
    cart,
    cartCouponCode,
    applyCoupon,
    removeCoupon,
    addItem,
    removeItem,
    incrementQuantity,
    decrementQuantity,
    getTotalPrice,
    estimatedTax,
    tipConfig,
    tipType,
    fetchTipConfig,
    tipPercent,
    tipCustomAmount,
    tipAmount,
    serviceChargeEstimate,
    getQuantityInCart,
    paymentIntent,
    paymentIntentId,
    pickupTime,
    customerSessionClientSecret,
    setPaymentIntent,
    createPaymentIntent,
    updatePaymentIntent,
    cancelPaymentIntent,
    updateCartFromInventory,
    cartUpdated,
    saveCartToServer,
    clearCart,
    init,
    isPreorder,
    preorderShift,
    setPreorder,
    clearPreorder
  }
})
