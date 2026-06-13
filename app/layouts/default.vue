<script setup lang="ts">
import { ShoppingCart, X, Plus, Minus, Trash2, Mail, Lock, AlertCircle, ChevronDown, LogOut, Settings, ClipboardList, Menu } from 'lucide-vue-next'
import { ref, computed, onMounted } from 'vue'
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
const isMobileNavOpen = ref(false)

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
  <div class="min-h-screen bg-zeal-gray">
    <!-- Announcement Bar -->
    <div class="bg-white border-b border-gray-200 text-center py-2.5 text-sm text-zeal-dark">
      Order Online for Pickup &ndash; Ready in 20&ndash;30 Minutes
    </div>

    <!-- Navigation -->
    <nav class="sticky top-0 z-50 bg-zeal-gray border-b border-gray-200">
      <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center justify-between h-16">
          <!-- Left: Nav Links -->
          <div class="flex items-center">
            <button class="md:hidden p-2 text-zeal-dark" @click="isMobileNavOpen = !isMobileNavOpen">
              <X v-if="isMobileNavOpen" class="w-6 h-6" />
              <Menu v-else class="w-6 h-6" />
            </button>
            <div class="hidden md:flex items-center space-x-8">
              <NuxtLink to="/order" class="text-zeal-dark hover:text-primary transition-colors text-sm font-medium">Menu</NuxtLink>
              <NuxtLink to="/features" class="text-zeal-dark hover:text-primary transition-colors text-sm font-medium">How We Cook</NuxtLink>
              <NuxtLink to="/about" class="text-zeal-dark hover:text-primary transition-colors text-sm font-medium">Our Story</NuxtLink>
            </div>
          </div>

          <!-- Center: Logo -->
          <div class="absolute left-1/2 -translate-x-1/2">
            <NuxtLink to="/" class="block">
              <img src="/images/brand/zeal-logo.svg" alt="ZEAL" class="h-7" />
            </NuxtLink>
          </div>

          <!-- Right: Cart + Sign In -->
          <div class="flex items-center space-x-3">
            <!-- Cart icon -->
            <button
              v-if="!isCheckoutPage"
              class="w-10 h-10 rounded-full border border-zeal-border flex items-center justify-center text-zeal-dark hover:border-primary hover:text-primary transition-colors relative"
              @click="toggleCart"
            >
              <ShoppingCart class="w-4 h-4" />
              <span
                v-if="cartStore.cart?.length > 0"
                class="absolute -top-1 -right-1 bg-primary text-white text-[10px] rounded-full w-4 h-4 flex items-center justify-center"
              >
                {{ cartStore.getQuantityInCart() }}
              </span>
            </button>
          <ClientOnly>
            <div v-if="!loggedIn" class="relative">
              <button
                class="bg-primary text-white px-5 py-2 rounded-full text-sm font-medium hover:bg-primary-dark transition-colors"
                @click="openAuthModal"
              >
                Sign In
              </button>
            </div>

            <div
              v-else-if="user"
              ref="profileMenuRef"
              class="relative profile-menu"
            >
              <button
                class="flex items-center space-x-2 focus:outline-none"
                @click.stop="toggleUserMenu"
              >
                <img
                  :src="user.picture"
                  :alt="user.name.split(' ').slice(0, 2).map(word => word.charAt(0).toUpperCase()).join('')"
                  class="w-10 h-10 rounded-full object-cover border-2 border-primary"
                >
                <ChevronDown
                  class="w-4 h-4 text-zeal-text"
                  :class="{ 'transform rotate-180': isUserMenuOpen }"
                />
              </button>

              <!-- Dropdown Menu -->
              <div
                v-if="isUserMenuOpen"
                class="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg py-1 ring-1 ring-black ring-opacity-5"
              >
                <div class="px-4 py-2 text-sm text-zeal-dark border-b border-gray-100">
                  <p class="font-medium">{{ user.name }}</p>
                  <p class="text-zeal-muted text-xs">{{ user.email }}</p>
                </div>
                <button
                  v-if="!isCheckoutPage"
                  class="w-full flex items-center px-4 py-2 text-sm text-zeal-dark hover:bg-gray-50"
                  @click="navigateTo('/account/orders'); isUserMenuOpen = false"
                >
                  <ClipboardList class="w-4 h-4 mr-2" />
                  My Orders
                </button>
                <button
                  v-if="!isCheckoutPage && (user.isSuperAdmin || user.isSubAdmin || user.isCpa)"
                  class="w-full flex items-center px-4 py-2 text-sm text-zeal-dark hover:bg-gray-50"
                  @click="navigateTo('/admin')"
                >
                  <Settings class="w-4 h-4 mr-2" />
                  Admin
                </button>
                <button
                  v-if="!isCheckoutPage"
                  class="w-full flex items-center px-4 py-2 text-sm text-zeal-dark"
                  @click="handleLogout"
                >
                  <LogOut class="w-4 h-4 mr-2" />
                  Sign out
                </button>
              </div>
            </div>
          </ClientOnly>
        </div>
      </div>
      </div>
      <!-- Mobile nav drawer -->
      <div v-if="isMobileNavOpen" class="md:hidden border-t border-gray-200 bg-zeal-gray px-4 py-4 flex flex-col gap-4">
        <NuxtLink to="/order" class="text-zeal-dark hover:text-primary transition-colors text-sm font-medium" @click="isMobileNavOpen = false">Menu</NuxtLink>
        <NuxtLink to="/features" class="text-zeal-dark hover:text-primary transition-colors text-sm font-medium" @click="isMobileNavOpen = false">How We Cook</NuxtLink>
        <NuxtLink to="/about" class="text-zeal-dark hover:text-primary transition-colors text-sm font-medium" @click="isMobileNavOpen = false">Our Story</NuxtLink>
      </div>
    </nav>

    <!-- Page Content -->
    <slot />

    <!-- Footer -->
    <footer class="bg-zeal-dark text-white">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div class="grid md:grid-cols-4 gap-12">
          <div>
            <img src="/images/brand/zeal-logo.svg" alt="Ember" class="h-8 brightness-0 invert mb-6" />
            <p class="text-gray-400 text-sm mb-4">Wood-fire kitchen. Local farms. Order online for pickup.</p>
            <div class="flex items-center border border-gray-700 rounded-lg px-3 py-2">
              <Mail class="w-4 h-4 text-gray-400 mr-2 flex-shrink-0" />
              <input type="email" placeholder="Your email for updates" class="bg-transparent text-sm text-gray-300 placeholder-gray-500 w-full focus:outline-none" />
            </div>
          </div>
          <div>
            <h3 class="text-lg font-semibold text-white mb-6">Quick Links</h3>
            <ul class="space-y-3">
              <li><NuxtLink to="/" class="text-gray-400 hover:text-white transition-colors text-sm">Home</NuxtLink></li>
              <li><NuxtLink to="/order" class="text-gray-400 hover:text-white transition-colors text-sm">Menu</NuxtLink></li>
              <li><NuxtLink to="/features" class="text-gray-400 hover:text-white transition-colors text-sm">How We Cook</NuxtLink></li>
              <li><NuxtLink to="/about" class="text-gray-400 hover:text-white transition-colors text-sm">Our Story</NuxtLink></li>
            </ul>
          </div>
          <div>
            <h3 class="text-lg font-semibold text-white mb-6">From the Menu</h3>
            <ul class="space-y-3">
              <li><NuxtLink to="/order" class="text-gray-400 hover:text-white transition-colors text-sm">Starters</NuxtLink></li>
              <li><NuxtLink to="/order" class="text-gray-400 hover:text-white transition-colors text-sm">Mains</NuxtLink></li>
              <li><NuxtLink to="/order" class="text-gray-400 hover:text-white transition-colors text-sm">Bowls & Sides</NuxtLink></li>
              <li><NuxtLink to="/order" class="text-gray-400 hover:text-white transition-colors text-sm">Drinks</NuxtLink></li>
            </ul>
          </div>
          <div>
            <h3 class="text-lg font-semibold text-white mb-6">Info</h3>
            <ul class="space-y-3">
              <li><a href="#" class="text-gray-400 hover:text-white transition-colors text-sm">Allergen Info</a></li>
              <li><a href="#" class="text-gray-400 hover:text-white transition-colors text-sm">Refund Policy</a></li>
              <li><a href="#" class="text-gray-400 hover:text-white transition-colors text-sm">Contact Us</a></li>
              <li><a href="#" class="text-gray-400 hover:text-white transition-colors text-sm">Terms of Service</a></li>
            </ul>
          </div>
        </div>
        <div class="mt-12 pt-8 border-t border-gray-800 flex flex-col md:flex-row justify-between items-center text-sm text-gray-500">
          <p>&copy; {{ new Date().getFullYear() }} Ember Kitchen. All rights reserved.</p>
          <div class="flex space-x-6 mt-4 md:mt-0">
            <a href="#" class="hover:text-white transition-colors">Privacy policy</a>
            <a href="#" class="hover:text-white transition-colors">Terms of service</a>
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
                class="text-sm text-primary hover:text-primary"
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
              class="text-primary hover:text-primary font-medium"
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
