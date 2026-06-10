<script setup lang="ts">
import { ShoppingCart, X, Plus, Minus, Trash2, Mail, Lock, AlertCircle, ChevronDown, LogOut, Settings, ClipboardList } from 'lucide-vue-next'
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { type CartItem, ItemUnavailableError } from '~~/types'
import { showSuccessToast, showErrorToast, showInfoToast, showWarningToast } from '~/utils/toast'
import { cartItemKey, getOptionsSurcharge } from '~/utils/optionUtils'
import BrandLogo from '~/components/BrandLogo.vue'
import { navLinks, shopLink } from '~/data/saltandpine'

const route = useRoute()
const config = useRuntimeConfig()

// Add computed property to check if current page is checkout
const isCheckoutPage = computed(() => route.path === '/checkout')

const { loggedIn, user, clear, fetch: refreshSession } = useUserSession()
const isUserMenuOpen = ref(false)
const profileMenuRef = ref(null)

const isMobileMenuOpen = ref(false)
const isNavSmall = ref(false)
const toggleMobileMenu = () => { isMobileMenuOpen.value = !isMobileMenuOpen.value }

// Sync sign-in/sign-out status when switching back to this tab
if (import.meta.client) {
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      refreshSession()
    }
  })
}

// Nav shrink on scroll
onMounted(() => {
  window.addEventListener('scroll', () => {
    isNavSmall.value = window.scrollY > 50
  })
})

// Handle verification status on mount
onMounted(() => {
  const verified = route.query.verified as string
  const resetError = route.query.resetError as string
  const action = route.query.action as string

  if (verified === 'success') {
    showSuccessToast('🎉 Email verified successfully! Welcome!')

    // Clean up URL by removing the query parameter
    const newUrl = new URL(window.location.href)
    newUrl.searchParams.delete('verified')
    window.history.replaceState({}, '', newUrl.toString())
  }
  else if (verified === 'already') {
    showInfoToast('ℹ️ Your email is already verified!', { duration: 3000 })

    // Clean up URL
    const newUrl = new URL(window.location.href)
    newUrl.searchParams.delete('verified')
    window.history.replaceState({}, '', newUrl.toString())
  }

  if (resetError === 'invalid') {
    showWarningToast('⚠️ Password reset failed! Please try again.', { duration: 3000 })
  }

  if (action === 'resetPassword') {
    const email = route.query.email as string
    const token = route.query.token as string

    if (email && token) {
      showResetPasswordModal.value = true
    }
    else {
      // Invalid reset link
      showErrorToast('❌ Invalid password reset link. Please request a new one.')
    }
  }

  if (action === 'login') {
    const email = route.query.email as string
    if (email) {
      authForm.value.email = email
    }
    showAuthModal.value = true
    const newUrl = new URL(window.location.href)
    newUrl.searchParams.delete('action')
    newUrl.searchParams.delete('email')
    window.history.replaceState({}, '', newUrl.toString())
  }
})

const toggleUserMenu = () => {
  isUserMenuOpen.value = !isUserMenuOpen.value
}

const handleLogout = async () => {
  await clear()
  isUserMenuOpen.value = false
  await refreshSession()
  // cancel the payment intent if any to detach the user from the payment intent
  await cartStore.cancelPaymentIntent()
  // Clear user_email on the pending_carts row (session is now cleared).
  // Only needed when there's no PI — otherwise cancelPaymentIntent(true)
  // already triggers saveCartToServer() via createPaymentIntent().
  if (cartStore.cart.length > 0 && !cartStore.paymentIntentId) {
    await cartStore.saveCartToServer()
  }
  navigateTo('/order')
}

// Close the user menu when clicking outside
onClickOutside(profileMenuRef, () => {
  isUserMenuOpen.value = false
})

const router = useRouter()

const showAuthModal = ref(false)
const isSignUp = ref(false)
const rememberMe = ref(false)
const showForgotPassword = ref(false)
const showResetPasswordModal = ref(false)
// This one is on the form to set new password.
const resetPasswordError = ref('')
const isResettingPassword = ref(false)

const authForm = ref({
  email: '',
  password: '',
  confirmPassword: '',
  name: ''
})

const resetPasswordForm = ref({
  password: '',
  confirmPassword: ''
})

const authError = ref('')
// This one is on the form to trigger password reset
const passwordResetError = ref('')
const unavailableError = ref('')
const cartStore = useCartStore()
const menuStore = useMenuStore()

// Hydrate cart from DB on app startup
await cartStore.init()

// Restaurant status for disabling checkout when closed/past cutoff
const { data: restaurantStatus } = useAsyncData('restaurant-status', () =>
  $fetch<{ isOpen: boolean, message: string, timezone?: string }>('/api/restaurant-status'),
{ server: false, default: () => ({ isOpen: true, message: '', timezone: undefined as string | undefined }) }
)
const isStoreOpen = computed(() => restaurantStatus.value?.isOpen ?? true)

// Set restaurant timezone for client-side availability checks
watch(() => restaurantStatus.value?.timezone, (tz) => {
  if (tz) menuStore.timezone = tz
}, { immediate: true })

// Watch for changes in loggedIn status
watch(loggedIn, async (newLoggedInValue) => {
  if (newLoggedInValue && user.value && route.path !== '/order-status') {
    // User just logged in, update payment intent to associate with user
    await cartStore.updatePaymentIntent()
  }
}, { immediate: false })

const addMoreError = ref<{ [key: number]: string }>({})
const isCartOpen = ref(false)

const toggleCart = () => {
  // Everytime we open the side panel, we should update inventory and cart
  if (!isCartOpen.value) {
    cartStore.updateCartFromInventory()
  }
  isCartOpen.value = !isCartOpen.value
}

const closeResetPasswordModal = () => {
  showResetPasswordModal.value = false
  resetPasswordForm.value = {
    password: '',
    confirmPassword: ''
  }
  resetPasswordError.value = ''

  // Clean up URL parameters
  const newUrl = new URL(window.location.href)
  newUrl.searchParams.delete('action')
  newUrl.searchParams.delete('email')
  newUrl.searchParams.delete('token')
  window.history.replaceState({}, '', newUrl.toString())
}

const handleNewPasswordSubmit = async () => {
  // Validate passwords
  if (!resetPasswordForm.value.password || !resetPasswordForm.value.confirmPassword) {
    resetPasswordError.value = 'Please fill in all fields'
    return
  }

  if (resetPasswordForm.value.password !== resetPasswordForm.value.confirmPassword) {
    resetPasswordError.value = 'Passwords do not match'
    return
  }

  if (resetPasswordForm.value.password.length < 6) {
    resetPasswordError.value = 'Password must be at least 6 characters long'
    return
  }

  const email = route.query.email as string
  const token = route.query.token as string

  if (!email || !token) {
    resetPasswordError.value = 'Invalid reset link. Please request a new password reset.'
    return
  }

  isResettingPassword.value = true
  resetPasswordError.value = ''

  try {
    await $fetch('/api/auth/set-new-password', {
      method: 'POST',
      body: {
        email,
        token,
        password: resetPasswordForm.value.password
      }
    })

    // Show success toast
    showSuccessToast('🎉 Password updated successfully and you are now logged in!')

    closeResetPasswordModal()
    await refreshSession()
    const u = user.value
    if (u?.isSuperAdmin || u?.isSubAdmin || u?.isCpa) {
      const dest = u.isSuperAdmin ? '/admin' : u.isSubAdmin ? '/admin/orders' : '/admin/tips'
      await navigateTo(dest)
    }
  }
  catch (error: unknown) {
    const err = error as { data?: { message?: string }, message?: string }
    console.error('Password reset error:', error)
    resetPasswordError.value = err.data?.message || err.message || 'Failed to update password. Please try again.'
  }
  finally {
    isResettingPassword.value = false
  }
}

const addMoreToCart = async (cartItem: CartItem) => {
  try {
    await cartStore.incrementQuantity(cartItem)
  }
  catch (error) {
    if (error instanceof ItemUnavailableError) {
      unavailableError.value = error.message
    }
    else if (error instanceof Error) {
      addMoreError.value[cartItem.menuItem.id] = error.message
    }
    else {
      addMoreError.value[cartItem.menuItem.id] = 'An error occurred while adding more items.'
    }
    setTimeout(() => {
      addMoreError.value[cartItem.menuItem.id] = ''
      unavailableError.value = ''
    }, 3000)
  }
}

const reduceQuantity = async (cartItem: CartItem) => {
  try {
    await cartStore.decrementQuantity(cartItem)
  }
  catch (error) {
    if (error instanceof ItemUnavailableError) {
      unavailableError.value = error.message
    }
    setTimeout(() => {
      unavailableError.value = ''
    }, 3000)
  }
}

const proceedToCheckout = () => {
  isCartOpen.value = false
  router.push('/checkout')
}

const openAuthModal = () => {
  showAuthModal.value = true
  isSignUp.value = false
  authError.value = ''
  resetAuthForm()
}

const closeAuthModal = () => {
  showAuthModal.value = false
  showForgotPassword.value = false
  authError.value = ''
  passwordResetError.value = ''
  resetAuthForm()
}

const toggleAuthMode = () => {
  isSignUp.value = !isSignUp.value
  authError.value = ''
  resetAuthForm()
}

const resetAuthForm = () => {
  authForm.value = {
    email: '',
    password: '',
    confirmPassword: '',
    name: ''
  }
}

const handleSubmit = async () => {
  // Validate form
  if (!authForm.value.email || !authForm.value.password) {
    authError.value = 'Please fill in all required fields'
    return
  }

  if (isSignUp.value && authForm.value.password !== authForm.value.confirmPassword) {
    authError.value = 'Passwords do not match'
    return
  }

  if (isSignUp.value && authForm.value.password.length < 6) {
    authError.value = 'Password must be at least 6 characters long'
    return
  }

  try {
    if (isSignUp.value) {
      // Register
      await $fetch('/api/auth/register', {
        method: 'POST',
        body: {
          email: authForm.value.email,
          password: authForm.value.password,
          name: authForm.value.name,
          redirectUrl: window.location.toString()
        }
      })
      // Show success message and switch to login
      authError.value = 'Check your email for a verification link.'
      isSignUp.value = false
    }
    else {
      // Login
      await $fetch('/api/auth/login', {
        method: 'POST',
        body: {
          email: authForm.value.email,
          password: authForm.value.password
        }
      })
      // Close modal and refresh user session
      closeAuthModal()
      await refreshSession()
      const u = user.value
      if (u?.isSuperAdmin || u?.isSubAdmin || u?.isCpa) {
        const dest = u.isSuperAdmin ? '/admin' : u.isSubAdmin ? '/admin/orders' : '/admin/tips'
        await navigateTo(dest)
      }
    }
  }
  catch (error: unknown) {
    const err = error as { data?: { message?: string }, message?: string }
    authError.value = err.data?.message || err.message || 'An error occurred'
  }
}

const handleOAuthSignIn = (provider: string) => {
  const oauthProxyUrl = config.public.oauthProxyUrl as string
  const currentPath = window.location.pathname
  const origin = window.location.origin

  if (oauthProxyUrl) {
    // Use OAuth proxy for centralized authentication
    navigateTo(`${oauthProxyUrl}/${provider}?origin=${encodeURIComponent(origin)}&state=${encodeURIComponent(currentPath)}`, { external: true })
  }
  else {
    // Fallback to direct OAuth (for local development or direct OAuth setup)
    navigateTo(`/api/auth/${provider}?state=${encodeURIComponent(currentPath)}`, { external: true })
  }
}

const handleForgotPassword = () => {
  showForgotPassword.value = true
}

const handlePasswordReset = async () => {
  if (!authForm.value.email) {
    passwordResetError.value = 'Please enter the email address associated with your account.'
    return
  }

  try {
    await $fetch('/api/auth/forgot-password', {
      method: 'POST',
      body: {
        email: authForm.value.email,
        redirectUrl: window.location.toString()
      }
    })

    // Show success toast
    showSuccessToast('📧 Password reset instructions sent! Check your email.')

    // Close the forgot password form and go back to sign in
    showForgotPassword.value = false
    passwordResetError.value = ''
  }
  catch (error: unknown) {
    console.error('Password reset error:', error)

    // Show error toast
    showErrorToast('❌ Failed to send reset email. Please try again.')

    passwordResetError.value = error.data?.message || error.message || 'Failed to send password reset email'
  }
}
</script>

<template>
  <div class="min-h-screen bg-white">
    <!-- Nav placeholder -->
    <div class="h-[82px]" />

    <!-- Navigation -->
    <nav
      class="fixed top-0 left-0 right-0 z-50 bg-white transition-all duration-1000"
      :class="isNavSmall ? 'shadow-nav' : ''"
    >
      <div class="flex items-center justify-between px-4 lg:px-6 py-2">
        <!-- Logo -->
        <div class="flex items-center flex-1">
          <NuxtLink to="/">
            <BrandLogo :width="192" :height="64" />
          </NuxtLink>
        </div>

        <!-- Desktop Nav Links -->
        <ul class="hidden lg:flex items-center space-x-5">
          <li v-for="link in navLinks" :key="link.to" class="list-none">
            <NuxtLink
              :to="link.to"
              class="font-mono-ui text-[11.6px] text-black hover:text-sb-red px-1.5 transition-colors"
            >
              {{ link.label }}
            </NuxtLink>
          </li>
        </ul>

        <!-- Right: shop link + cart + auth + mobile burger -->
        <div class="flex items-center space-x-4 flex-1 justify-end">
          <NuxtLink
            :to="shopLink.url"
            class="hidden lg:inline-flex items-center font-mono-ui text-[13px] text-black hover:text-sb-red transition-colors"
          >
            <span class="sb-arrow">{{ shopLink.text }}</span>
          </NuxtLink>

          <button
            v-if="!isCheckoutPage"
            class="text-black hover:text-sb-red relative transition-colors"
            @click="toggleCart"
          >
            <ShoppingCart class="w-5 h-5" />
            <span
              v-if="cartStore.cart?.length > 0"
              class="absolute -top-2 -right-2 bg-sb-red text-white text-[10px] w-4 h-4 flex items-center justify-center"
            >
              {{ cartStore.getQuantityInCart() }}
            </span>
          </button>

          <ClientOnly>
            <div v-if="!loggedIn" class="relative">
              <button class="sb-btn text-[11px]" @click="openAuthModal">Sign In</button>
            </div>

            <div v-else-if="user" ref="profileMenuRef" class="relative profile-menu">
              <button class="flex items-center space-x-1 focus:outline-none" @click.stop="toggleUserMenu">
                <img
                  :src="user.picture"
                  :alt="user.name.split(' ').slice(0, 2).map(word => word.charAt(0).toUpperCase()).join('')"
                  class="w-8 h-8 rounded-full object-cover border-2 border-black"
                >
                <ChevronDown class="w-3 h-3 text-black" :class="{ 'transform rotate-180': isUserMenuOpen }" />
              </button>

              <div v-if="isUserMenuOpen" class="absolute right-0 mt-2 w-48 bg-white shadow-lg py-1 ring-1 ring-black ring-opacity-5">
                <div class="px-4 py-2 text-sm text-gray-700 border-b border-gray-100">
                  <p class="font-medium">{{ user.name }}</p>
                  <p class="text-gray-500 text-xs">{{ user.email }}</p>
                </div>
                <button
                  v-if="!isCheckoutPage"
                  class="w-full flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 font-mono-ui text-[11px]"
                  @click="navigateTo('/account/orders'); isUserMenuOpen = false"
                >
                  <ClipboardList class="w-4 h-4 mr-2" />
                  My Orders
                </button>
                <button
                  v-if="!isCheckoutPage && (user.isSuperAdmin || user.isSubAdmin || user.isCpa)"
                  class="w-full flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 font-mono-ui text-[11px]"
                  @click="navigateTo('/admin')"
                >
                  <Settings class="w-4 h-4 mr-2" />
                  Admin
                </button>
                <button
                  v-if="!isCheckoutPage"
                  class="w-full flex items-center px-4 py-2 text-sm text-gray-700 font-mono-ui text-[11px]"
                  @click="handleLogout"
                >
                  <LogOut class="w-4 h-4 mr-2" />
                  Sign out
                </button>
              </div>
            </div>
          </ClientOnly>

          <!-- Mobile burger -->
          <button class="lg:hidden p-1" @click="toggleMobileMenu">
            <div class="space-y-1.5">
              <span class="block w-6 h-[1px] bg-black transition-transform" :class="isMobileMenuOpen ? 'rotate-45 translate-y-[7px]' : ''" />
              <span class="block w-6 h-[1px] bg-black transition-opacity" :class="isMobileMenuOpen ? 'opacity-0' : ''" />
              <span class="block w-6 h-[1px] bg-black transition-transform" :class="isMobileMenuOpen ? '-rotate-45 -translate-y-[7px]' : ''" />
            </div>
          </button>
        </div>
      </div>

      <!-- Mobile menu -->
      <div v-if="isMobileMenuOpen" class="lg:hidden bg-white border-t border-gray-200 px-6 py-8">
        <ul class="space-y-6">
          <li v-for="link in navLinks" :key="link.to">
            <NuxtLink
              :to="link.to"
              class="font-mono-ui text-[18px] text-black hover:text-sb-red transition-colors block"
              @click="isMobileMenuOpen = false"
            >{{ link.label }}</NuxtLink>
          </li>
          <li>
            <NuxtLink
              :to="shopLink.url"
              class="font-mono-ui text-[18px] text-black hover:text-sb-red transition-colors block sb-arrow"
              @click="isMobileMenuOpen = false"
            >{{ shopLink.text }}</NuxtLink>
          </li>
        </ul>
      </div>
    </nav>

    <!-- Page Content -->
    <slot />

    <!-- Footer -->
    <footer class="bg-white border-t border-black py-4 px-6">
      <div class="flex flex-col md:flex-row items-center justify-between">
        <div class="flex items-center space-x-6">
          <NuxtLink to="/">
            <BrandLogo :width="60" :height="30" />
          </NuxtLink>
          <div class="flex items-center space-x-4 font-mono-ui text-[11px]">
            <a href="#" class="text-black hover:text-sb-red transition-colors">Terms</a>
            <a href="#" class="text-black hover:text-sb-red transition-colors">Privacy</a>
          </div>
        </div>
        <div class="flex items-center space-x-4 mt-4 md:mt-0">
          <a href="#" class="text-black hover:text-sb-red transition-colors">
            <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
          </a>
          <a href="#" class="text-black hover:text-sb-red transition-colors">
            <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/></svg>
          </a>
          <a href="#" class="text-black hover:text-sb-red transition-colors">
            <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/></svg>
          </a>
        </div>
      </div>
    </footer>

    <!-- Cart Side Panel -->
    <div
      v-if="isCartOpen"
      class="fixed inset-0 bg-black/50 z-50"
      @click="toggleCart"
    />
    <div
      class="fixed top-0 right-0 h-full w-96 bg-white shadow-2xl transform transition-transform duration-300 z-50"
      :class="isCartOpen ? 'translate-x-0' : 'translate-x-full'"
    >
      <div class="h-full flex flex-col">
        <!-- Cart Header -->
        <div class="p-6 border-b border-gray-200 flex justify-between items-center">
          <h2 class="text-2xl font-bold">
            Your Cart
          </h2>
          <button
            class="text-gray-500 hover:text-gray-700 transition-colors"
            @click="toggleCart"
          >
            <X class="w-6 h-6" />
          </button>
        </div>

        <!-- Cart Items -->
        <div class="flex-1 overflow-y-auto p-6">
          <div
            v-if="cartStore.cartUpdated"
            class="mt-2 text-red-600 flex bg-orange-200 p-4 rounded-xl mb-2"
          >
            <AlertCircle /> &nbsp;
            Your cart has been updated to reflect the latest prices and availability.
            <button
              class="text-gray-500 hover:text-gray-700 transition-colors"
              @click="cartStore.cartUpdated = false"
            >
              <X class="w-4 h-4" />
            </button>
          </div>
          <div
            v-if="cartStore.cart?.length === 0"
            class="text-center text-gray-500 mt-8"
          >
            Your cart is empty
          </div>
          <div
            v-else
            class="space-y-6"
          >
            <div
              v-if="unavailableError.length > 0"
              class="mt-2 text-red-600 text-sm flex items-center"
            >
              <AlertCircle class="w-4 h-4 mr-1" />
              {{ unavailableError }}
            </div>
            <div
              v-for="item in cartStore.cart"
              :key="cartItemKey(item)"
              class="flex flex-col bg-gray-50 p-4 rounded-xl"
            >
              <!-- Main cart item row in a flex container -->
              <div class="flex items-start space-x-4">
                <img
                  :src="item.menuItem.image"
                  :alt="item.menuItem.name"
                  class="w-20 h-20 object-cover rounded-lg"
                >
                <div class="flex-1">
                  <h3 class="font-medium">
                    {{ item.menuItem.name }}
                  </h3>
                  <!-- Selected options -->
                  <div
                    v-if="item.selectedOptions && item.selectedOptions.length > 0"
                    class="mt-1 space-y-0.5"
                  >
                    <p
                      v-for="opt in item.selectedOptions"
                      :key="opt.groupName"
                      class="text-xs text-gray-500"
                    >
                      <span class="font-medium">{{ opt.groupName }}:</span>
                      {{ opt.choices.map(c => c.name + (c.price > 0 ? ` (+$${c.price.toFixed(2)})` : '')).join(', ') }}
                    </p>
                  </div>
                  <div class="mt-2 flex items-center">
                    <div class="flex items-center space-x-2">
                      <button
                        class="w-8 h-8 rounded-full flex items-center justify-center border hover:text-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        :disabled="item.quantity <= 1"
                        @click="reduceQuantity(item)"
                      >
                        <Minus class="w-4 h-4" />
                      </button>
                      <span class="w-8 text-center">{{ item.quantity }}</span>
                      <button
                        class="w-8 h-8 rounded-full flex items-center justify-center border hover:text-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        :disabled="item.quantity >= 10"
                        @click="addMoreToCart(item)"
                      >
                        <Plus class="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
                <div class="flex flex-col items-end space-y-2">
                  <p class="font-medium">
                    ${{ ((item.menuItem.price + getOptionsSurcharge(item.selectedOptions)) * item.quantity)?.toFixed(2) }}
                  </p>
                  <button
                    class="text-red-500 hover:text-red-600 transition-colors"
                    @click="cartStore.removeItem(item.menuItem.id, cartItemKey(item))"
                  >
                    <Trash2 class="w-4 h-4" />
                  </button>
                </div>
              </div>

              <!-- Special instructions -->
              <p
                v-if="item.specialInstructions"
                class="mt-2 text-xs text-blue-600 italic"
              >
                {{ item.specialInstructions }}
              </p>

              <!-- Error message in its own row, outside the main flex items flow -->
              <div
                v-if="addMoreError[item.menuItem.id]"
                class="mt-2 text-red-600 text-sm flex items-center"
              >
                <AlertCircle class="w-4 h-4 mr-1" />
                {{ addMoreError[item.menuItem.id] }}
              </div>
            </div>
          </div>
        </div>

        <!-- Cart Footer -->
        <div class="p-6 border-t border-gray-200">
          <div class="mb-4">
            <div class="flex justify-between items-center">
              <span class="text-lg font-medium">Subtotal</span>
              <span class="text-lg font-bold">${{ cartStore.getTotalPrice() }}</span>
            </div>
            <div
              v-if="cartStore.serviceChargeEstimate > 0"
              class="flex justify-between items-center text-sm text-gray-500 mt-1"
            >
              <span>{{ cartStore.tipConfig.label || 'Service Charge' }}</span>
              <span>${{ cartStore.serviceChargeEstimate.toFixed(2) }}</span>
            </div>
            <div
              v-if="cartStore.tipAmount > 0"
              class="flex justify-between items-center text-sm text-gray-500 mt-1"
            >
              <span>Tip</span>
              <span>${{ cartStore.tipAmount.toFixed(2) }}</span>
            </div>
            <div
              v-if="cartStore.estimatedTax > 0"
              class="flex justify-between items-center text-sm text-gray-500 mt-1"
            >
              <span>Estimated tax</span>
              <span>${{ cartStore.estimatedTax.toFixed(2) }}</span>
            </div>
          </div>
          <p
            v-if="!isStoreOpen && !cartStore.isPreorder && cartStore.cart.length > 0"
            class="text-sm text-red-600 text-center mb-2"
          >
            {{ restaurantStatus?.message || 'Restaurant is currently closed' }}
          </p>
          <button
            class="w-full bg-blue-600 text-white py-3 rounded-full font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            :disabled="cartStore.cart.length === 0 || (!isStoreOpen && !cartStore.isPreorder)"
            @click="proceedToCheckout"
          >
            Proceed to Checkout
          </button>
        </div>
      </div>
    </div>
    <!-- Auth Modal -->
    <div
      v-if="showAuthModal"
      class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center"
    >
      <div class="bg-white rounded-2xl p-8 max-w-md w-full mx-4 relative">
        <button
          class="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
          @click="closeAuthModal"
        >
          <X class="w-6 h-6" />
        </button>

        <!-- Forgot Password Form -->
        <div v-if="showForgotPassword">
          <h2 class="text-2xl font-bold mb-6">
            Reset Password
          </h2>
          <div
            v-if="passwordResetError"
            class="mb-6 bg-red-50 text-red-600 p-4 rounded-lg flex items-start"
          >
            <AlertCircle class="w-5 h-5 mr-2 flex-shrink-0 mt-0.5" />
            <p>{{ passwordResetError }}</p>
          </div>
          <p class="text-gray-600 mb-6">
            Enter your email address and we'll send you instructions to reset your password.
          </p>

          <div class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                Email address
              </label>
              <div class="relative">
                <Mail class="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  v-model="authForm.email"
                  type="email"
                  class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter your email"
                >
              </div>
            </div>

            <button
              class="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors"
              @click="handlePasswordReset"
            >
              Send Reset Instructions
            </button>

            <button
              class="w-full text-gray-600 hover:text-gray-800"
              @click="showForgotPassword = false"
            >
              Back to Sign In
            </button>
          </div>
        </div>

        <!-- Sign In/Sign Up Forms -->
        <div v-else>
          <h2 class="text-2xl font-bold mb-6">
            {{ isSignUp ? 'Create Account' : 'Welcome Back' }}
          </h2>

          <!-- OAuth Buttons -->
          <div class="space-y-3 mb-6">
            <button
              class="w-full flex items-center justify-center gap-3 bg-white border border-gray-300 p-2 rounded-lg hover:bg-gray-50 transition-colors"
              @click="handleOAuthSignIn('google')"
            >
              <img
                src="https://upload.wikimedia.org/wikipedia/commons/c/c1/Google_%22G%22_logo.svg"
                alt="Google"
                class="w-6 h-6"
              >
              Continue with Google
            </button>
            <button
              class="w-full flex items-center justify-center gap-3 bg-[#1877F2] text-white p-2 rounded-lg hover:bg-[#1865F2] transition-colors"
              @click="handleOAuthSignIn('facebook')"
            >
              <img
                src="https://upload.wikimedia.org/wikipedia/commons/b/b9/2023_Facebook_icon.svg"
                alt="Facebook"
                class="w-6 h-6"
              >
              Continue with Facebook
            </button>
          </div>

          <div class="relative flex items-center justify-center mb-6">
            <div class="border-t border-gray-300 absolute w-full" />
            <span class="bg-white px-4 text-sm text-gray-500 relative">or continue with email</span>
          </div>

          <form
            class="space-y-4"
            @submit.prevent="handleSubmit"
          >
            <!-- Auth Error -->
            <div
              v-if="authError"
              class="mb-6 bg-red-50 text-red-600 p-4 rounded-lg flex items-start"
            >
              <AlertCircle class="w-5 h-5 mr-2 flex-shrink-0 mt-0.5" />
              <p>{{ authError }}</p>
            </div>

            <div v-if="isSignUp">
              <label class="block text-sm font-medium text-gray-700 mb-1">
                Full name
              </label>
              <input
                v-model="authForm.name"
                type="text"
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter your name"
              >
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                Email address
              </label>
              <div class="relative">
                <Mail class="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  v-model="authForm.email"
                  type="email"
                  class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter your email"
                >
              </div>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                Password
              </label>
              <div class="relative">
                <Lock class="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  v-model="authForm.password"
                  type="password"
                  class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter your password"
                >
              </div>
            </div>

            <div v-if="isSignUp">
              <label class="block text-sm font-medium text-gray-700 mb-1">
                Confirm password
              </label>
              <div class="relative">
                <Lock class="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  v-model="authForm.confirmPassword"
                  type="password"
                  class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Confirm your password"
                >
              </div>
            </div>

            <div
              v-if="!isSignUp"
              class="flex items-center justify-between"
            >
              <label class="flex items-center">
                <input
                  v-model="rememberMe"
                  type="checkbox"
                  class="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                >
                <span class="ml-2 text-sm text-gray-600">Remember me</span>
              </label>
              <button
                type="button"
                class="text-sm text-blue-600 hover:text-blue-700"
                @click="handleForgotPassword"
              >
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              class="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              {{ isSignUp ? 'Create Account' : 'Sign In' }}
            </button>
          </form>

          <p class="mt-4 text-center text-sm text-gray-600">
            {{ isSignUp ? 'Already have an account?' : "Don't have an account?" }}
            <button
              class="text-blue-600 hover:text-blue-700 font-medium"
              @click="toggleAuthMode"
            >
              {{ isSignUp ? 'Sign in' : 'Sign up' }}
            </button>
          </p>
        </div>
      </div>
    </div>
    <!-- Reset Password Modal -->
    <div
      v-if="showResetPasswordModal"
      class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center"
    >
      <div class="bg-white rounded-2xl p-8 max-w-md w-full mx-4 relative">
        <button
          class="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
          @click="closeResetPasswordModal"
        >
          <X class="w-6 h-6" />
        </button>

        <h2 class="text-2xl font-bold mb-6">
          Set New Password
        </h2>

        <div
          v-if="resetPasswordError"
          class="mb-6 bg-red-50 text-red-600 p-4 rounded-lg flex items-start"
        >
          <AlertCircle class="w-5 h-5 mr-2 flex-shrink-0 mt-0.5" />
          <p>{{ resetPasswordError }}</p>
        </div>

        <p class="text-gray-600 mb-6">
          Enter your new password below.
        </p>

        <form
          class="space-y-4"
          @submit.prevent="handleNewPasswordSubmit"
        >
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              New Password
            </label>
            <div class="relative">
              <Lock class="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                v-model="resetPasswordForm.password"
                type="password"
                class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter new password"
                required
              >
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              Confirm New Password
            </label>
            <div class="relative">
              <Lock class="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                v-model="resetPasswordForm.confirmPassword"
                type="password"
                class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Confirm new password"
                required
              >
            </div>
          </div>

          <button
            type="submit"
            :disabled="isResettingPassword"
            class="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            {{ isResettingPassword ? 'Updating Password...' : 'Update Password' }}
          </button>
        </form>
      </div>
    </div>
  </div>
</template>

<style>
.cart-enter-active,
.cart-leave-active {
  transition: transform 0.3s ease;
}

.cart-enter-from,
.cart-leave-to {
  transform: translateX(100%);
}
</style>
