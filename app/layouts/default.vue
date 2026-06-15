<script setup lang="ts">
import { ShoppingCart, X, Plus, Minus, Trash2, Mail, Lock, AlertCircle, ChevronDown, LogOut, Settings, ClipboardList } from 'lucide-vue-next'
import { ref, computed, onMounted } from 'vue'
import { navLinks, footerImages } from '~/data/dishora'
import { useRouter, useRoute } from 'vue-router'
import { type CartItem, ItemUnavailableError } from '~~/types'
import { showSuccessToast, showErrorToast, showInfoToast, showWarningToast } from '~/utils/toast'
import { cartItemKey, getOptionsSurcharge } from '~/utils/optionUtils'

const route = useRoute()
const config = useRuntimeConfig()

// Add computed property to check if current page is checkout
const isCheckoutPage = computed(() => route.path === '/checkout')

const { loggedIn, user, clear, fetch: refreshSession } = useUserSession()
const isUserMenuOpen = ref(false)
const profileMenuRef = ref(null)

// Sync sign-in/sign-out status when switching back to this tab
if (import.meta.client) {
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      refreshSession()
    }
  })
}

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
  <div class="min-h-screen bg-cream">
    <!-- Navigation -->
    <header class="fixed top-0 left-0 right-0 z-[1000] bg-primary">
      <div class="max-w-[1400px] mx-auto px-6 h-[84px] flex items-center justify-between">
        <!-- Left Nav Links -->
        <nav class="hidden md:flex items-center gap-8">
          <NuxtLink v-for="link in navLinks" :key="link.href" :to="link.href" class="text-accent text-xl hover:text-white transition-colors">
            {{ link.label }}
          </NuxtLink>
        </nav>

        <!-- Center Logo -->
        <NuxtLink to="/" class="absolute left-1/2 -translate-x-1/2">
          <img src="/images/logo.avif" alt="Dishora" class="h-8 md:h-10 w-auto" />
        </NuxtLink>

        <!-- Right: CTA + Cart + Auth -->
        <div class="flex items-center gap-4 ml-auto">
          <NuxtLink to="/order" class="hidden md:flex items-center gap-2 bg-accent text-primary px-6 py-2.5 rounded-full text-lg hover:bg-accent-dark transition-all">
            <span>ORDER NOW</span>
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="14" viewBox="0 0 19 16" fill="none"><path d="M18.4209 8.67476L11.6709 15.4248C11.4596 15.6361 11.1729 15.7548 10.8741 15.7548C10.5752 15.7548 10.2885 15.6361 10.0772 15.4248C9.86584 15.2134 9.74711 14.9268 9.74711 14.6279C9.74711 14.329 9.86584 14.0424 10.0772 13.831L14.9062 9.00383H1.125C0.826631 9.00383 0.540483 8.8853 0.329505 8.67432C0.118526 8.46334 0 8.17719 0 7.87883C0 7.58046 0.118526 7.29431 0.329505 7.08333C0.540483 6.87236 0.826631 6.75383 1.125 6.75383H14.9062L10.0772 1.92476C9.86584 1.71338 9.74711 1.42672 9.74711 1.12783C9.74711 0.828935 9.86584 0.542269 10.0772 0.330883C10.2885 0.119497 10.5752 0.000782013 10.8741 0.000782013C11.1729 0.000782013 11.4596 0.119497 11.6709 0.330883L18.4209 7.08088C18.5258 7.18545 18.6091 7.30954 18.6662 7.44594C18.7233 7.58234 18.7528 7.72856 18.7528 7.87611C18.7528 8.02366 18.7233 8.16989 18.6662 8.30629C18.6091 8.44268 18.5258 8.56677 18.4209 8.67134V8.67476Z" fill="currentColor"/></svg>
          </NuxtLink>

          <button v-if="!isCheckoutPage" class="text-accent hover:text-white relative transition-colors" @click="toggleCart">
            <ShoppingCart class="w-6 h-6" />
            <span v-if="cartStore.cart?.length > 0" class="absolute -top-2 -right-2 bg-accent text-primary text-xs rounded-full w-5 h-5 flex items-center justify-center">
              {{ cartStore.getQuantityInCart() }}
            </span>
          </button>

          <ClientOnly>
            <div v-if="!loggedIn" class="relative">
              <button @click="openAuthModal" class="bg-accent text-primary px-4 py-2 rounded-full text-sm hover:bg-accent-dark transition-colors">Sign In</button>
            </div>
            <div v-else-if="user" class="relative profile-menu" ref="profileMenuRef">
              <button @click.stop="toggleUserMenu" class="flex items-center space-x-2 focus:outline-none">
                <img :src="user.picture" :alt="user.name.split(' ').slice(0, 2).map(word => word.charAt(0).toUpperCase()).join('')" class="w-10 h-10 rounded-full object-cover border-4 border-accent" />
                <ChevronDown class="w-4 h-4 text-accent" :class="{ 'transform rotate-180': isUserMenuOpen }" />
              </button>
              <div v-if="isUserMenuOpen" class="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg py-1 ring-1 ring-black ring-opacity-5">
                <div class="px-4 py-2 text-sm text-primary-800 border-b border-primary-100">
                  <p>{{ user.name }}</p>
                  <p class="text-primary-300 text-xs">{{ user.email }}</p>
                </div>
                <button v-if="!isCheckoutPage" @click="navigateTo('/account/orders'); isUserMenuOpen = false" class="w-full flex items-center px-4 py-2 text-sm text-primary-800 hover:bg-primary-50">
                  <ClipboardList class="w-4 h-4 mr-2" /> My Orders
                </button>
                <button v-if="!isCheckoutPage && (user.isSuperAdmin || user.isSubAdmin || user.isCpa)" @click="navigateTo('/admin')" class="w-full flex items-center px-4 py-2 text-sm text-primary-800 hover:bg-primary-50">
                  <Settings class="w-4 h-4 mr-2" /> Admin
                </button>
                <button v-if="!isCheckoutPage" @click="handleLogout" class="w-full flex items-center px-4 py-2 text-sm text-primary-800">
                  <LogOut class="w-4 h-4 mr-2" /> Sign out
                </button>
              </div>
            </div>
          </ClientOnly>
        </div>
      </div>
    </header>

    <!-- Page Content -->
    <slot />

    <!-- Footer -->
    <footer class="bg-primary-800">
      <div class="max-w-[1400px] mx-auto px-6 pt-20 pb-16">
        <div class="flex flex-col md:flex-row justify-between gap-12">
          <div>
            <h4 class="text-accent text-lg mb-4">Contact</h4>
            <a href="mailto:hello@Dishora.com" class="text-accent-100 hover:text-white transition-colors text-lg">hello@Dishora.com</a>
          </div>
          <div>
            <h4 class="text-accent text-lg mb-4">Navigations</h4>
            <div class="flex flex-wrap gap-6">
              <NuxtLink to="/" class="text-accent-100 hover:text-white transition-colors text-lg">HOME</NuxtLink>
              <NuxtLink to="/order" class="text-accent-100 hover:text-white transition-colors text-lg">ORDER</NuxtLink>
              <NuxtLink to="/about" class="text-accent-100 hover:text-white transition-colors text-lg">ABOUT US</NuxtLink>
            </div>
          </div>
          <div>
            <h4 class="text-accent text-lg mb-4">Social Media</h4>
            <div class="flex gap-4">
              <a href="https://www.facebook.com" target="_blank" class="w-10 h-10 rounded-full border border-accent/30 flex items-center justify-center text-accent hover:bg-accent hover:text-primary transition-all">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
              </a>
              <a href="https://www.instagram.com" target="_blank" class="w-10 h-10 rounded-full border border-accent/30 flex items-center justify-center text-accent hover:bg-accent hover:text-primary transition-all">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>
              </a>
              <a href="https://x.com" target="_blank" class="w-10 h-10 rounded-full border border-accent/30 flex items-center justify-center text-accent hover:bg-accent hover:text-primary transition-all">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
              </a>
            </div>
          </div>
        </div>
        <div class="mt-12 pt-8 border-t border-primary-700 flex flex-col md:flex-row justify-between items-center gap-4">
          <p class="text-accent-100/60 text-sm">2026 &copy; <NuxtLink to="/" class="text-accent-100 hover:text-white">Dishora</NuxtLink>.</p>
        </div>
      </div>
      <div class="text-center py-12">
        <h2 class="text-accent text-4xl md:text-6xl mb-4">FOLLOW@DISHORA</h2>
        <p class="text-accent-100/70 text-lg max-w-lg mx-auto">Craving more delicious recipes? Follow @DISHORA for tasty tips and fresh inspiration.</p>
      </div>
      <div class="overflow-hidden">
        <div class="flex animate-marquee">
          <div v-for="(img, i) in [...footerImages, ...footerImages, ...footerImages]" :key="i" class="flex-shrink-0 w-60 h-48">
            <img :src="img" alt="Dishora food" class="w-full h-full object-cover" />
          </div>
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
                        class="w-8 h-8 rounded-full flex items-center justify-center border hover:text-primary transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        :disabled="item.quantity <= 1"
                        @click="reduceQuantity(item)"
                      >
                        <Minus class="w-4 h-4" />
                      </button>
                      <span class="w-8 text-center">{{ item.quantity }}</span>
                      <button
                        class="w-8 h-8 rounded-full flex items-center justify-center border hover:text-primary transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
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
                class="mt-2 text-xs text-primary italic"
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
            class="w-full bg-primary text-white py-3 rounded-full font-medium hover:bg-primary-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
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
                  class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                  placeholder="Enter your email"
                >
              </div>
            </div>

            <button
              class="w-full bg-primary text-white py-2 rounded-lg hover:bg-primary-dark transition-colors"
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
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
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
                  class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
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
                  class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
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
                  class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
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
                  class="rounded border-gray-300 text-primary focus:ring-primary"
                >
                <span class="ml-2 text-sm text-gray-600">Remember me</span>
              </label>
              <button
                type="button"
                class="text-sm text-primary hover:text-primary-dark"
                @click="handleForgotPassword"
              >
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              class="w-full bg-primary text-white py-2 rounded-lg hover:bg-primary-dark transition-colors"
            >
              {{ isSignUp ? 'Create Account' : 'Sign In' }}
            </button>
          </form>

          <p class="mt-4 text-center text-sm text-gray-600">
            {{ isSignUp ? 'Already have an account?' : "Don't have an account?" }}
            <button
              class="text-primary hover:text-primary-dark font-medium"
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
                class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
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
                class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                placeholder="Confirm new password"
                required
              >
            </div>
          </div>

          <button
            type="submit"
            :disabled="isResettingPassword"
            class="w-full bg-primary text-white py-2 rounded-lg hover:bg-primary-dark transition-colors disabled:opacity-50"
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
