<script setup lang="ts">
import { ShoppingCart, X, Plus, Minus, Trash2, Mail, Lock, AlertCircle, ChevronDown, LogOut, Settings, ClipboardList, Menu } from 'lucide-vue-next'
import { footerImage, brandName } from '~/data/oakayu'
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
const isMenuOpen = ref(false)

const toggleMenu = () => {
  isMenuOpen.value = !isMenuOpen.value
}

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
    <!-- Navigation -->
    <nav class="fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-100 h-[72px]">
      <div class="h-full w-full px-4 md:px-16 flex items-center justify-between">
        <!-- Logo -->
        <NuxtLink to="/" class="flex items-center">
          <BrandLogo class="h-10 w-auto" />
        </NuxtLink>

        <!-- Desktop nav links -->
        <div class="hidden md:flex items-center space-x-12">
          <NuxtLink to="/order" class="text-xl font-medium text-gray-600 hover:text-gray-900 transition-colors">Order</NuxtLink>
          <NuxtLink to="/features" class="text-xl font-medium text-gray-600 hover:text-gray-900 transition-colors">Learn more</NuxtLink>
          <NuxtLink to="/about" class="text-xl font-medium text-gray-600 hover:text-gray-900 transition-colors">About</NuxtLink>
        </div>

        <!-- Right side: Cart, Auth, Order Now, Mobile Menu -->
        <div class="flex items-center space-x-4">
          <!-- Cart icon -->
          <button
            v-if="!isCheckoutPage"
            class="text-gray-700 hover:text-gray-900 relative"
            @click="toggleCart"
          >
            <ShoppingCart class="w-5 h-5" />
            <span
              v-if="cartStore.cart?.length > 0"
              class="absolute -top-2 -right-2 bg-primary-700 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-medium"
            >
              {{ cartStore.getQuantityInCart() }}
            </span>
          </button>

          <ClientOnly>
            <div v-if="!loggedIn" class="relative">
              <button @click="openAuthModal" class="hidden md:inline-flex border border-gray-200 text-gray-700 px-6 py-2 rounded-full text-sm font-normal hover:bg-gray-50 transition-colors tracking-tight">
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
                  class="w-8 h-8 rounded-full object-cover border-2 border-gray-200"
                >
                <ChevronDown
                  class="w-4 h-4 text-gray-700"
                  :class="{ 'transform rotate-180': isUserMenuOpen }"
                />
              </button>

              <!-- Dropdown Menu -->
              <div
                v-if="isUserMenuOpen"
                class="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg py-1 ring-1 ring-black ring-opacity-5"
              >
                <div class="px-4 py-2 text-sm text-gray-700 border-b border-gray-100">
                  <p class="font-medium">
                    {{ user.name }}
                  </p>
                  <p class="text-gray-500 text-xs">
                    {{ user.email }}
                  </p>
                </div>
                <button
                  v-if="!isCheckoutPage"
                  class="w-full flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                  @click="navigateTo('/account/orders'); isUserMenuOpen = false"
                >
                  <ClipboardList class="w-4 h-4 mr-2" />
                  My Orders
                </button>
                <button
                  v-if="!isCheckoutPage && (user.isSuperAdmin || user.isSubAdmin || user.isCpa)"
                  class="w-full flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                  @click="navigateTo('/admin')"
                >
                  <Settings class="w-4 h-4 mr-2" />
                  Admin
                </button>
                <button
                  v-if="!isCheckoutPage"
                  class="w-full flex items-center px-4 py-2 text-sm text-gray-700"
                  @click="handleLogout"
                >
                  <LogOut class="w-4 h-4 mr-2" />
                  Sign out
                </button>
              </div>
            </div>
          </ClientOnly>

          <!-- Order Now button (desktop only) -->
          <NuxtLink
            to="/order"
            class="hidden md:inline-flex bg-black text-white px-6 py-2.5 rounded-full text-sm font-normal hover:bg-primary-800 transition-colors tracking-tight"
          >
            Order Now
          </NuxtLink>

          <!-- Mobile-only menu button -->
          <button @click="toggleMenu" class="md:hidden w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors">
            <X v-if="isMenuOpen" class="w-5 h-5 text-gray-700" />
            <Menu v-else class="w-5 h-5 text-gray-700" />
          </button>
        </div>
      </div>
    </nav>

    <!-- Slide-out Menu Overlay -->
    <div
      v-if="isMenuOpen"
      class="fixed inset-0 bg-black/50 z-40"
      @click="toggleMenu"
    ></div>

    <!-- Slide-out Menu Panel -->
    <div
      class="fixed top-0 right-0 h-full w-80 bg-primary-700 text-white transform transition-transform duration-300 z-40"
      :class="isMenuOpen ? 'translate-x-0' : 'translate-x-full'"
    >
      <div class="flex flex-col h-full pt-[72px]">
        <!-- Menu Links -->
        <nav class="flex-1 px-8 py-8 space-y-1">
          <NuxtLink
            to="/"
            @click="isMenuOpen = false"
            class="block py-3 text-lg font-normal text-white/90 hover:text-white border-b border-white/10 transition-colors"
          >
            Home
          </NuxtLink>
          <NuxtLink
            to="/order"
            @click="isMenuOpen = false"
            class="block py-3 text-lg font-normal text-white/90 hover:text-white border-b border-white/10 transition-colors"
          >
            Order
          </NuxtLink>
          <NuxtLink
            to="/features"
            @click="isMenuOpen = false"
            class="block py-3 text-lg font-normal text-white/90 hover:text-white border-b border-white/10 transition-colors"
          >
            Learn more
          </NuxtLink>
          <NuxtLink
            to="/about"
            @click="isMenuOpen = false"
            class="block py-3 text-lg font-normal text-white/90 hover:text-white border-b border-white/10 transition-colors"
          >
            About
          </NuxtLink>
        </nav>

        <!-- Bottom Actions -->
        <div class="px-8 pb-8 space-y-4">
          <ClientOnly>
            <button
              v-if="!loggedIn"
              @click="isMenuOpen = false; openAuthModal()"
              class="w-full py-3 rounded-full text-sm font-normal bg-white text-primary-700 hover:bg-accent transition-colors"
            >
              Sign In
            </button>
          </ClientOnly>
          <NuxtLink
            to="/order"
            @click="isMenuOpen = false"
            class="block w-full py-3 rounded-full text-sm font-normal text-center bg-black text-white hover:bg-primary-800 transition-colors"
          >
            Order Now
          </NuxtLink>
        </div>
      </div>
    </div>

    <!-- Page Content -->
    <slot />

    <!-- Footer -->
    <footer class="relative">
      <!-- Background image -->
      <div class="absolute inset-0">
        <img :src="footerImage" alt="" class="w-full h-full object-cover" />
      </div>

      <!-- White content card -->
      <div class="relative z-10 max-w-[1100px] mx-auto px-4 md:px-16 py-16 md:py-20">
        <div class="bg-white rounded-2xl p-8 md:p-12">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-12">
            <!-- Left: Logo + tagline -->
            <div>
              <BrandLogo class="h-5 w-auto mb-6" />
              <h2 class="text-4xl md:text-6xl font-normal tracking-tight leading-[1.05] mb-4">
                Where every dish<br>tells a story.
              </h2>
              <p class="text-gray-500 text-sm">
                Fresh ingredients, bold flavors, and an experience you'll savor long after the last bite.
              </p>
            </div>

            <!-- Right: Links + Social -->
            <div>
              <div class="grid grid-cols-2 gap-8 mb-8">
                <div class="space-y-3">
                  <NuxtLink to="/order" class="block text-sm hover:text-gray-600 transition-colors">Order</NuxtLink>
                  <NuxtLink to="/about" class="block text-sm hover:text-gray-600 transition-colors">About</NuxtLink>
                  <NuxtLink to="/features" class="block text-sm hover:text-gray-600 transition-colors">Our Kitchen</NuxtLink>
                  <NuxtLink to="/account/orders" class="block text-sm hover:text-gray-600 transition-colors">My Orders</NuxtLink>
                </div>
                <div class="space-y-3">
                  <a href="#" class="block text-sm hover:text-gray-600 transition-colors">Gift Cards</a>
                  <a href="#" class="block text-sm hover:text-gray-600 transition-colors">Catering</a>
                  <a href="#" class="block text-sm hover:text-gray-600 transition-colors">Contact</a>
                </div>
              </div>

              <!-- Social Icons -->
              <div class="flex items-center space-x-4">
                <a href="https://instagram.com" target="_blank" class="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-50 transition-colors">
                  <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
                </a>
                <a href="https://youtube.com" target="_blank" class="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-50 transition-colors">
                  <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>
                </a>
                <a href="https://threads.net" target="_blank" class="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-50 transition-colors">
                  <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12.186 24h-.007c-3.581-.024-6.334-1.205-8.184-3.509C2.35 18.44 1.5 15.586 1.472 12.01v-.017c.03-3.579.879-6.43 2.525-8.482C5.845 1.205 8.6.024 12.18 0h.014c2.746.02 5.043.725 6.826 2.098 1.677 1.29 2.858 3.13 3.509 5.467l-2.04.569c-1.104-3.96-3.898-5.984-8.304-6.015-2.91.022-5.11.936-6.54 2.717C4.307 6.504 3.616 8.914 3.59 12c.025 3.086.718 5.496 2.057 7.164 1.432 1.781 3.632 2.695 6.54 2.717 2.623-.02 4.358-.631 5.8-2.045 1.647-1.613 1.618-3.593 1.09-4.798-.31-.71-.873-1.3-1.634-1.75-.192 1.352-.622 2.446-1.284 3.272-.886 1.102-2.14 1.704-3.73 1.79-1.202.065-2.361-.218-3.259-.801-1.063-.689-1.685-1.74-1.752-2.96-.065-1.187.408-2.26 1.33-3.017.88-.723 2.08-1.12 3.476-1.152 1.027-.023 1.983.1 2.858.365-.04-.89-.29-1.573-.74-2.033-.558-.567-1.41-.86-2.532-.87h-.025c-.876.007-1.622.226-2.218.652l-1.143-1.647c.88-.627 1.96-.96 3.196-.987h.056c1.683.022 2.99.532 3.886 1.517.755.83 1.187 1.942 1.282 3.3.395.2.756.428 1.084.686 1.08.845 1.82 2.005 2.14 3.355.397 1.67.2 3.648-1.2 5.07C18.04 22.878 15.71 23.97 12.186 24zm-.09-8.092c-1.054.024-1.878.27-2.38.713-.44.389-.627.88-.596 1.444.038.69.402 1.262 1.025 1.61.664.372 1.483.508 2.3.462 1.102-.063 1.957-.465 2.54-1.196.473-.592.793-1.395.95-2.393-.825-.28-1.765-.443-2.796-.436l-.042-.004z"/></svg>
                </a>
                <a href="https://linkedin.com" target="_blank" class="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-50 transition-colors">
                  <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
                </a>
              </div>
            </div>
          </div>

          <!-- Bottom bar -->
          <div class="mt-10 pt-6 border-t border-gray-200 flex flex-col md:flex-row items-center justify-between gap-4">
            <p class="text-sm text-gray-500">&copy; 2025 Grove. All rights reserved.</p>
            <div class="flex items-center space-x-6">
              <a href="#" class="text-sm text-black hover:text-gray-600 underline transition-colors">Privacy Policy</a>
              <a href="#" class="text-sm text-black hover:text-gray-600 underline transition-colors">Terms of Service</a>
            </div>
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
                        class="w-8 h-8 rounded-full flex items-center justify-center border hover:text-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        :disabled="item.quantity <= 1"
                        @click="reduceQuantity(item)"
                      >
                        <Minus class="w-4 h-4" />
                      </button>
                      <span class="w-8 text-center">{{ item.quantity }}</span>
                      <button
                        class="w-8 h-8 rounded-full flex items-center justify-center border hover:text-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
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
            class="w-full bg-black text-white py-3 rounded-full font-medium hover:bg-primary-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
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
                  class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-300 focus:border-primary-300"
                  placeholder="Enter your email"
                >
              </div>
            </div>

            <button
              @click="handlePasswordReset"
              class="w-full bg-black text-white py-2 rounded-lg hover:bg-primary-800 transition-colors"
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
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-300 focus:border-primary-300"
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
                  class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-300 focus:border-primary-300"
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
                  class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-300 focus:border-primary-300"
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
                  class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-300 focus:border-primary-300"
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
                  class="rounded border-gray-300 text-primary-700 focus:ring-primary-300"
                >
                <span class="ml-2 text-sm text-gray-600">Remember me</span>
              </label>
              <button
                type="button"
                @click="handleForgotPassword"
                class="text-sm text-primary-700 hover:text-primary-600"
              >
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              class="w-full bg-black text-white py-2 rounded-lg hover:bg-primary-800 transition-colors"
            >
              {{ isSignUp ? 'Create Account' : 'Sign In' }}
            </button>
          </form>

          <p class="mt-4 text-center text-sm text-gray-600">
            {{ isSignUp ? 'Already have an account?' : "Don't have an account?" }}
            <button
              @click="toggleAuthMode"
              class="text-primary-700 hover:text-primary-600 font-medium"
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
                class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-300 focus:border-primary-300"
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
                class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-300 focus:border-primary-300"
                placeholder="Confirm new password"
                required
              >
            </div>
          </div>

          <button
            type="submit"
            :disabled="isResettingPassword"
            class="w-full bg-black text-white py-2 rounded-lg hover:bg-primary-800 transition-colors disabled:opacity-50"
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
