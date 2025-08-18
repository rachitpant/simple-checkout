// stores/cart.ts
import { defineStore } from 'pinia';
import { useCookie } from '#app';
import { type CartItem, ProductUnavailableError } from '~~/types';
import { useInventoryStore } from '~/stores/inventoryStore';
import { type Stripe, type PaymentIntent } from '@stripe/stripe-js';
import type { User } from '#auth-utils'

const CART_COOKIE_NAME = 'dandy_breeze_shopping_cart'
const CART_COUPON_CODE_COOKIE_NAME = 'dandy_breeze_cart_coupon_code'
const CART_PAYMENT_INTENT_COOKIE_NAME = 'dandy_breeze_payment_intent'
const COOKIE_EXPIRES_HOURS = 2

export const useCartStore = defineStore('cart', () => {
  // Initialize cart from cookie
  const inventoryStore = useInventoryStore()
  const {  fetch: refreshSession } = useUserSession()

  const cartCookie = useCookie<CartItem[]>(CART_COOKIE_NAME, {
    default: () => [],
    maxAge: COOKIE_EXPIRES_HOURS * 60 * 60, // seconds
    sameSite: 'lax',
  })

  const cartCouponCode = useCookie<string>(CART_COUPON_CODE_COOKIE_NAME, {
    default: () => '',
    maxAge: COOKIE_EXPIRES_HOURS * 60 * 60, // seconds
    sameSite: 'lax',
  })

  // payment intent cookie only stores id of the payment intent.
  const paymentIntentId = useCookie<string | null>(CART_PAYMENT_INTENT_COOKIE_NAME, {
    default: () => null,
    maxAge: COOKIE_EXPIRES_HOURS * 60 * 60, // seconds
    sameSite: 'lax',
  })


  const cart = ref<CartItem[]>(cartCookie.value)
  const cartUpdated = ref(false)
  
  // Add payment intent state
  const paymentIntent = ref<(PaymentIntent & {
      metadata?: { [key: string]: string },
      customer?: string | null
  }) | null>(null);

  async function init() {
    if (paymentIntentId.value) {
      const { data } = await useFetch<PaymentIntent | null>(`/api/stripe/payment-intent/${paymentIntentId.value}`,  { default: () => null })
      if (data ) {
        paymentIntent.value = data.value
      }
    }
  }


  // 1. Watch and persist cart to cookie, and update Stripe intent
  watch(cart, async (newCart) => {
    cartCookie.value = newCart;
    refreshCookie(CART_COOKIE_NAME);
    await nextTick();
    if(paymentIntent && paymentIntent.value?.status == 'succeeded') {
      return;
    }
    if(newCart?.length > 0) {
      await updatePaymentIntent();
    } else {
      await cancelPaymentIntent(false);
    }

  }, { deep: true })


  // If cart cookie has changed , because user updated the cart in a different tab - resulting in cart cookie update , update the cart also.
  watch(cartCookie, async (newCartCookie) => {
    // Only update cart if the cookie value is actually different from current cart , to avoid circular updates
    if (JSON.stringify(newCartCookie) !== JSON.stringify(cart.value)) {
      cart.value = newCartCookie;
    }
  })

  // If payment intent id has changed because signed out in a different tab - resulting in payment intent cookie update , update the payment intent also.
  watch(paymentIntentId, async (newPaymentIntentId) => {
    if(newPaymentIntentId && newPaymentIntentId!== paymentIntent.value?.id) {
      // This will only happen when user signs out a different tab.
      await refreshSession();
      await init();
    }
  })

  // 2. Watch and persist paymentIntent ID to cookie
  watch(paymentIntent, (newPaymentIntent) => {
    paymentIntentId.value = newPaymentIntent ? newPaymentIntent.id: null;
  })


  async function applyCoupon() {
    try {
      const couponCode = cartCouponCode.value;
      if (!couponCode || couponCode == '') return;
      paymentIntent.value = await $fetch<PaymentIntent>('/api/stripe/apply-coupon', {
        method: 'POST',
        body: { couponCode }
      });

    } catch (error) {
      cartCouponCode.value = '';
      throw error;
    }
  }

  async function removeCoupon() {
    cartCouponCode.value = '';
    await refreshSession();
    await updatePaymentIntent();
  }

  async function updateCartFromInventory() {
    const updatedCartItems: CartItem[] = [];
    for (const cartItem of cart.value) {
      // Find the current product in inventory
      const currentProduct = inventoryStore.getVisibleAndAvailableItems.find(p => p.id === cartItem.product.id);

      if (currentProduct && currentProduct.available_quantity > 0) {
        // Product is no longer available, remove from cart
        const newQuantity = Math.min(cartItem.quantity, currentProduct.available_quantity);
        updatedCartItems.push({
          product: currentProduct,
          quantity: newQuantity
        });
      }
    }
    if (JSON.stringify(updatedCartItems) !== JSON.stringify(cart.value)) {
      cart.value = updatedCartItems;
      cartUpdated.value = true;
    }
    return;
  }

  // Actions
  async function addItem(product: CartItem['product'], quantity = 1) {
    // Refresh inventory
    await inventoryStore.fetchInventory()

    // Get updated product
    const updatedProduct = inventoryStore.getVisibleAndAvailableItems.find(p => p.id === product.id)

    if (!updatedProduct || updatedProduct.available_quantity == 0) {
      // also remove from cart.
      const index = cart.value.findIndex(item => item.product.id === product.id)
      if (index!=-1)
      cart.value.splice(index, 1)

      throw new ProductUnavailableError('That product is not available anymore.')
    }
    const existingQuantity = cart.value.find(item => item.product.id === updatedProduct.id)?.quantity?? 0
    const finalQuantity = Math.min(existingQuantity + quantity, updatedProduct.available_quantity);

    const index = cart.value.findIndex(item => item.product.id === updatedProduct.id)

    let finalItems// Update available quantity
    if (index !== -1) {
      const existingItem = cart.value[index] as CartItem // ✅ Assert the type here

      cart.value[index] = {
        ...existingItem,
        quantity: finalQuantity,
      }
    } else {
      cart.value.push({ product, quantity: finalQuantity })
    }

    // if the quantity being added is different than the original quantity request to add.
    if (finalQuantity != (existingQuantity + quantity)) {
      throw new Error(`Your cart has the maximum available items.`);
    }
  }

  function removeItem(productId: number) {
    cart.value = cart.value.filter(item => item.product.id !== productId)
  }

  async function incrementQuantity(cartItem: CartItem){
    await addItem(cartItem.product)
  }

  async function decrementQuantity(cartItem: CartItem){
    await inventoryStore.fetchInventory()
    let product = cartItem.product
    // Get updated product
    const updatedProduct = inventoryStore.getVisibleAndAvailableItems.find(p => p.id === product.id)

    if (!updatedProduct || updatedProduct.available_quantity == 0) {
      // also remove from cart.
      const index = cart.value.findIndex(item => item.product.id === product.id)
      if (index!=-1)
        cart.value.splice(index, 1)

      throw new ProductUnavailableError('That product is not available anymore.')
    }

    const itemFromCart = cart.value.find(item => item.product.id === updatedProduct.id)
    if (!itemFromCart) return
    const originalCartQuantity = itemFromCart?.quantity?? 0
    itemFromCart.quantity = Math.max(1, Math.min(updatedProduct.available_quantity, originalCartQuantity - 1))
  }

  function getTotalPrice(): string {
    return cart.value.reduce((total, item) => {
      return total + item.product.price * item.quantity
    }, 0).toFixed(2)
  }

  function getTotalStripePrice(): number {
    return cart.value.reduce((total, item) => {
      return total + item.product.price * item.quantity
    }, 0) * 100
  }

  function getQuantityInCart(productId?: number): number {
    if (productId) {
      return cart.value.find(item => item.product.id === productId)?.quantity ?? 0;
    } else {
      return cart.value.reduce((total, item) => total + item.quantity, 0);
    }
  }




  async function createPaymentIntent(): Promise<PaymentIntent> {
    try {
      paymentIntent.value = await $fetch<PaymentIntent>('/api/stripe/payment-intent/create', {
        method: 'POST',
      });
      paymentIntentId.value = paymentIntent.value?.id;
      return paymentIntent.value;
    } catch (error: any) {
      throw error;
    }
  }

  async function updatePaymentIntent(): Promise<void> {
    if (paymentIntent.value?.id || paymentIntentId.value) {
      try {
        paymentIntent.value = await $fetch<PaymentIntent>('/api/stripe/payment-intent/update', {
          method: 'POST',
        });
      } catch (error: any) {
        if(error.data?.statusMessage == "CART_EMPTY") {
          await cancelPaymentIntent(false);
        }
        throw error;
      }
    }
  }

  async function cancelPaymentIntent(autoRecreate=true): Promise<void> {

      try {
        const pi = paymentIntentId.value || paymentIntent.value?.id;
        if (!pi) {
          return;
        }
        await $fetch('/api/stripe/payment-intent/cancel', {
          method: 'POST',
          body: {
            paymentIntentId: pi
          }
        });
        // Clear local state after successful cancellation
        paymentIntent.value = null;
        paymentIntentId.value = null;
        cartCouponCode.value = '';
        if(autoRecreate) {
          await createPaymentIntent();
        }

      } catch (error: any) {
        if(error.data?.statusMessage == "payment_intent_unexpected_state") {
          paymentIntent.value = null;
          paymentIntentId.value = null;
        }
        console.error('Failed to cancel payment intent:', error);
        // You might want to handle this error more gracefully
      }
  }



  // Add function to set payment intent
  function setPaymentIntent(intent: PaymentIntent) {
    paymentIntent.value = intent;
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
    setPaymentIntent,
    createPaymentIntent,
    updatePaymentIntent,
    cancelPaymentIntent,
    updateCartFromInventory,
    cartUpdated,
    init
  }
})
