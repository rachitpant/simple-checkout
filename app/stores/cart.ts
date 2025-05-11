// stores/cart.ts
import { defineStore } from 'pinia';
import { useCookie } from '#app';
import { type CartItem, ProductUnavailableError } from '~~/types';
import { useInventoryStore } from '~/stores/inventoryStore';

const CART_COOKIE_NAME = 'dandy_breeze_shopping_cart'
const COOKIE_EXPIRES_HOURS = 2

export const useCartStore = defineStore('cart', () => {
  // Initialize cart from cookie
  const inventoryStore = useInventoryStore()

  const cartCookie = useCookie<CartItem[]>(CART_COOKIE_NAME, {
    default: () => [],
    maxAge: COOKIE_EXPIRES_HOURS * 60 * 60, // seconds
    sameSite: 'lax',
  })

  const cart = ref<CartItem[]>(cartCookie.value)

  // Persist cart to cookie whenever it changes
  watch(cart, (newCart) => {
    cartCookie.value = newCart
  }, { deep: true })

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

  function clearCart() {
    cart.value = []
  }

  function getTotalPrice(): string {
    return cart.value.reduce((total, item) => {
      return total + item.product.price * item.quantity
    }, 0).toFixed(2)
  }

  function getQuantityInCart(productId?: number): number {
    if (productId) {
      return cart.value.find(item => item.product.id === productId)?.quantity ?? 0;
    } else {
      return cart.value.reduce((total, item) => total + item.quantity, 0);
    }
  }

  return {
    cart,
    addItem,
    removeItem,
    incrementQuantity,
    decrementQuantity,
    clearCart,
    getTotalPrice,
    getQuantityInCart
  }
})
