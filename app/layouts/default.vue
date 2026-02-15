<script setup lang="ts">
import { ShoppingCart, X, Plus, Minus, Trash2, Mail, Lock, AlertCircle, ChevronDown, LogOut, Settings, ArrowUpRight, ClipboardList } from 'lucide-vue-next';
import { ref, computed, onMounted, watch } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { type CartItem, ItemUnavailableError } from '~~/types';
import { showSuccessToast, showErrorToast, showInfoToast, showWarningToast } from '~/utils/toast';
import { cartItemKey, getOptionsSurcharge } from '~/utils/optionUtils';
import { navLinks, shopLink, footerSections } from '~/data/padelthon';

const route = useRoute();
const config = useRuntimeConfig();

const isCheckoutPage = computed(() => route.path === '/checkout');

const { loggedIn, user, clear, fetch: refreshSession } = useUserSession()
const isUserMenuOpen = ref(false);
const profileMenuRef = ref(null);

const isNavScrolled = ref(false);
const isMobileMenuOpen = ref(false);

onMounted(() => {
  window.addEventListener('scroll', () => {
    isNavScrolled.value = window.scrollY > 50;
  });
});

onMounted(() => {
  const verified = route.query.verified as string;
  const resetError = route.query.resetError as string;
  const action = route.query.action as string;

  if (verified === 'success') {
    showSuccessToast("Email verified successfully! Welcome!");
    const newUrl = new URL(window.location.href);
    newUrl.searchParams.delete('verified');
    window.history.replaceState({}, '', newUrl.toString());
  } else if (verified === 'already') {
    showInfoToast("Your email is already verified!", { duration: 3000 });
    const newUrl = new URL(window.location.href);
    newUrl.searchParams.delete('verified');
    window.history.replaceState({}, '', newUrl.toString());
  }

  if (resetError === 'invalid') {
    showWarningToast("Password reset failed! Please try again.", { duration: 3000 });
  }

  if (action === 'resetPassword') {
    const email = route.query.email as string;
    const token = route.query.token as string;
    if (email && token) {
      showResetPasswordModal.value = true;
    } else {
      showErrorToast("Invalid password reset link. Please request a new one.");
    }
  }

  if (action === 'login') {
    const email = route.query.email as string;
    if (email) authForm.value.email = email;
    showAuthModal.value = true;
    const newUrl = new URL(window.location.href);
    newUrl.searchParams.delete('action');
    newUrl.searchParams.delete('email');
    window.history.replaceState({}, '', newUrl.toString());
  }
});

const toggleUserMenu = () => { isUserMenuOpen.value = !isUserMenuOpen.value; };

const handleLogout = async () => {
  await clear();
  isUserMenuOpen.value = false;
  await refreshSession();
  await cartStore.cancelPaymentIntent()
  if (cartStore.cart.length > 0 && !cartStore.paymentIntentId) {
    await cartStore.saveCartToServer()
  }
  navigateTo('/order')
};

onClickOutside(profileMenuRef, () => { isUserMenuOpen.value = false; });

const router = useRouter();
const showAuthModal = ref(false);
const isSignUp = ref(false);
const rememberMe = ref(false);
const showForgotPassword = ref(false);
const showResetPasswordModal = ref(false);
const resetPasswordError = ref('');
const isResettingPassword = ref(false);

const authForm = ref({ email: '', password: '', confirmPassword: '', name: '' });
const resetPasswordForm = ref({ password: '', confirmPassword: '' });
const authError = ref('');
const passwordResetError = ref('');
const unavailableError = ref('');
const cartStore = useCartStore();
const menuStore = useMenuStore();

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

watch(loggedIn, async (newLoggedInValue) => {
  if (newLoggedInValue && user.value && route.path !== '/order-status') {
    await cartStore.updatePaymentIntent();
  }
}, { immediate: false });

const addMoreError = ref<{ [key: number]: string }>({});
const isCartOpen = ref(false);

const toggleCart = () => {
  if (!isCartOpen.value) {
    cartStore.updateCartFromInventory()
  }
  isCartOpen.value = !isCartOpen.value;
};

const closeResetPasswordModal = () => {
  showResetPasswordModal.value = false;
  resetPasswordForm.value = { password: '', confirmPassword: '' };
  resetPasswordError.value = '';
  const newUrl = new URL(window.location.href);
  newUrl.searchParams.delete('action');
  newUrl.searchParams.delete('email');
  newUrl.searchParams.delete('token');
  window.history.replaceState({}, '', newUrl.toString());
};

const handleNewPasswordSubmit = async () => {
  if (!resetPasswordForm.value.password || !resetPasswordForm.value.confirmPassword) {
    resetPasswordError.value = 'Please fill in all fields'; return;
  }
  if (resetPasswordForm.value.password !== resetPasswordForm.value.confirmPassword) {
    resetPasswordError.value = 'Passwords do not match'; return;
  }
  if (resetPasswordForm.value.password.length < 6) {
    resetPasswordError.value = 'Password must be at least 6 characters long'; return;
  }
  const email = route.query.email as string;
  const token = route.query.token as string;
  if (!email || !token) {
    resetPasswordError.value = 'Invalid reset link. Please request a new password reset.'; return;
  }
  isResettingPassword.value = true;
  resetPasswordError.value = '';
  try {
    await $fetch('/api/auth/set-new-password', { method: 'POST', body: { email, token, password: resetPasswordForm.value.password } });
    showSuccessToast("Password updated successfully and you are now logged in!");
    closeResetPasswordModal();
    await refreshSession();
    const u = user.value
    if (u?.isSuperAdmin || u?.isSubAdmin || u?.isCpa) {
      const dest = u.isSuperAdmin ? '/admin' : u.isSubAdmin ? '/admin/orders' : '/admin/tips'
      await navigateTo(dest)
    }
  } catch (error: any) {
    console.error('Password reset error:', error);
    resetPasswordError.value = error.data?.message || error.message || 'Failed to update password. Please try again.';
  } finally {
    isResettingPassword.value = false;
  }
};

const addMoreToCart = async (cartItem: CartItem) => {
  try { await cartStore.incrementQuantity(cartItem) }
  catch (error) {
    if (error instanceof ItemUnavailableError) { unavailableError.value = error.message; }
    else if (error instanceof Error) { addMoreError.value[cartItem.menuItem.id] = error.message; }
    else { addMoreError.value[cartItem.menuItem.id] = 'An error occurred while adding more items.'; }
    setTimeout(() => { addMoreError.value[cartItem.menuItem.id] = ''; unavailableError.value = '' }, 3000);
  }
}

const reduceQuantity = async (cartItem: CartItem) => {
  try { await cartStore.decrementQuantity(cartItem) }
  catch (error) {
    if (error instanceof ItemUnavailableError) { unavailableError.value = error.message; }
    setTimeout(() => { unavailableError.value = ''; }, 3000);
  }
}

const proceedToCheckout = () => { isCartOpen.value = false; router.push('/checkout'); };
const openAuthModal = () => { showAuthModal.value = true; isSignUp.value = false; authError.value = ''; resetAuthForm(); };
const closeAuthModal = () => { showAuthModal.value = false; showForgotPassword.value = false; authError.value = ''; passwordResetError.value = ''; resetAuthForm(); };
const toggleAuthMode = () => { isSignUp.value = !isSignUp.value; authError.value = ''; resetAuthForm(); };
const resetAuthForm = () => { authForm.value = { email: '', password: '', confirmPassword: '', name: '' }; };

const handleSubmit = async () => {
  if (!authForm.value.email || !authForm.value.password) { authError.value = 'Please fill in all required fields'; return; }
  if (isSignUp.value && authForm.value.password !== authForm.value.confirmPassword) { authError.value = 'Passwords do not match'; return; }
  if (isSignUp.value && authForm.value.password.length < 6) { authError.value = 'Password must be at least 6 characters long'; return; }
  try {
    if (isSignUp.value) {
      await $fetch('/api/auth/register', { method: 'POST', body: { email: authForm.value.email, password: authForm.value.password, name: authForm.value.name, redirectUrl: window.location.toString() } });
      authError.value = 'Check your email for a verification link.';
      isSignUp.value = false;
    } else {
      await $fetch('/api/auth/login', { method: 'POST', body: { email: authForm.value.email, password: authForm.value.password } });
      closeAuthModal();
      await refreshSession();
      const u = user.value
      if (u?.isSuperAdmin || u?.isSubAdmin || u?.isCpa) {
        const dest = u.isSuperAdmin ? '/admin' : u.isSubAdmin ? '/admin/orders' : '/admin/tips'
        await navigateTo(dest)
      }
    }
  } catch (error: any) { authError.value = error.data?.message || error.message || 'An error occurred'; }
};

const handleOAuthSignIn = (provider: string) => {
  const oauthProxyUrl = config.public.oauthProxyUrl as string;
  const currentPath = window.location.pathname;
  const origin = window.location.origin;
  if (oauthProxyUrl) {
    navigateTo(`${oauthProxyUrl}/${provider}?origin=${encodeURIComponent(origin)}&state=${encodeURIComponent(currentPath)}`, { external: true });
  } else {
    navigateTo(`/api/auth/${provider}?state=${encodeURIComponent(currentPath)}`, { external: true });
  }
}

const handleForgotPassword = () => { showForgotPassword.value = true; };

const handlePasswordReset = async () => {
  if (!authForm.value.email) { passwordResetError.value = 'Please enter the email address associated with your account.'; return; }
  try {
    await $fetch('/api/auth/forgot-password', { method: 'POST', body: { email: authForm.value.email, redirectUrl: window.location.toString() } });
    showSuccessToast("Password reset instructions sent! Check your email.");
    showForgotPassword.value = false;
    passwordResetError.value = '';
  } catch (error: any) {
    console.error('Password reset error:', error);
    showErrorToast("Failed to send reset email. Please try again.");
    passwordResetError.value = error.data?.message || error.message || 'Failed to send password reset email';
  }
};

const isActiveLink = (to: string) => {
  if (to === '/') return route.path === '/';
  return route.path.startsWith(to);
};
</script>

<template>
  <div class="min-h-screen bg-[#f4f3ea]">
    <div class="h-[72px]"></div>

    <!-- Navigation - Padelthon style -->
    <nav
      class="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
      :class="isNavScrolled ? 'bg-[#f4f3ea]/95 backdrop-blur-md shadow-sm' : 'bg-[#f4f3ea]'"
    >
      <div class="max-w-[1272px] mx-auto px-4 sm:px-6">
        <div class="flex items-center justify-between h-[72px]">
          <NuxtLink to="/" class="flex-shrink-0">
            <BrandLogo :width="38" :height="24" />
          </NuxtLink>

          <!-- Center Nav - pill active state like Padelthon -->
          <div class="hidden lg:flex items-center gap-1">
            <NuxtLink
              v-for="link in navLinks" :key="link.to" :to="link.to"
              class="px-4 py-1.5 rounded-full text-base transition-all duration-200"
              :class="isActiveLink(link.to) ? 'bg-[#0d1991] text-[#f4f3ea] font-medium' : 'text-[#1a1a17] hover:text-[#365001]'"
            >{{ link.label }}</NuxtLink>
          </div>

          <div class="flex items-center gap-3">
            <button
              v-if="!isCheckoutPage"
              class="relative flex items-center justify-center w-10 h-10 rounded-full bg-[#1a1a17]/5 border border-[#1a1a17]/5 hover:bg-[#1a1a17]/10 transition-colors"
              @click="toggleCart"
            >
              <ShoppingCart class="w-4 h-4 text-[#1a1a17]" />
              <span v-if="cartStore.cart?.length > 0" class="absolute -top-1 -right-1 bg-[#d1f44b] text-[#365001] text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-medium">
                {{ cartStore.getQuantityInCart() }}
              </span>
            </button>

            <ClientOnly>
              <div v-if="!loggedIn" class="relative hidden sm:block">
                <button @click="openAuthModal" class="text-[#1a1a17] hover:text-[#365001] text-sm transition-colors">Sign In</button>
              </div>
              <div v-else-if="user" class="relative profile-menu" ref="profileMenuRef">
                <button @click.stop="toggleUserMenu" class="flex items-center gap-1 focus:outline-none">
                  <img :src="user.picture" :alt="user.name.split(' ').slice(0, 2).map(word => word.charAt(0).toUpperCase()).join('')" class="w-8 h-8 rounded-full object-cover border-2 border-[#d5d3bd]">
                  <ChevronDown class="w-3 h-3 text-[#4a4838]" :class="{ 'transform rotate-180': isUserMenuOpen }" />
                </button>
                <div v-if="isUserMenuOpen" class="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-lg py-1 ring-1 ring-black/5">
                  <div class="px-4 py-3 text-sm text-[#1a1a17] border-b border-[#d5d3bd]">
                    <p class="font-semibold">{{ user.name }}</p>
                    <p class="text-[#7a7860] text-xs">{{ user.email }}</p>
                  </div>
                  <button v-if="!isCheckoutPage" @click="navigateTo('/account/orders'); isUserMenuOpen = false" class="w-full flex items-center px-4 py-2 text-sm text-[#4a4838] hover:bg-[#f4f3ea]">
                    <ClipboardList class="w-4 h-4 mr-2" /> My Orders
                  </button>
                  <button v-if="!isCheckoutPage && (user.isSuperAdmin || user.isSubAdmin || user.isCpa)" @click="navigateTo('/admin')" class="w-full flex items-center px-4 py-2 text-sm text-[#4a4838] hover:bg-[#f4f3ea]">
                    <Settings class="w-4 h-4 mr-2" /> Admin
                  </button>
                  <button v-if="!isCheckoutPage" @click="handleLogout" class="w-full flex items-center px-4 py-2 text-sm text-[#4a4838] hover:bg-[#f4f3ea]">
                    <LogOut class="w-4 h-4 mr-2" /> Sign out
                  </button>
                </div>
              </div>
            </ClientOnly>

            <NuxtLink :to="shopLink.url" class="hidden sm:inline-flex items-center gap-2 bg-[#d1f44b] text-[#365001] px-5 py-2 rounded-full text-sm font-medium hover:brightness-105 transition-all">
              {{ shopLink.text }}
              <ArrowUpRight class="w-4 h-4" />
            </NuxtLink>

            <button class="lg:hidden p-1" @click="isMobileMenuOpen = !isMobileMenuOpen">
              <div class="w-8 h-8 bg-[#1a1a17] rounded-lg flex items-center justify-center">
                <div class="space-y-1" v-if="!isMobileMenuOpen">
                  <span class="block w-3.5 h-[1.5px] bg-[#f4f3ea]"></span>
                  <span class="block w-3.5 h-[1.5px] bg-[#f4f3ea]"></span>
                </div>
                <X v-else class="w-3.5 h-3.5 text-[#f4f3ea]" />
              </div>
            </button>
          </div>
        </div>
      </div>

      <div v-if="isMobileMenuOpen" class="lg:hidden bg-[#f4f3ea] border-t border-[#d5d3bd] px-6 py-6">
        <ul class="space-y-4">
          <li v-for="link in navLinks" :key="link.to">
            <NuxtLink :to="link.to" class="text-lg font-medium block transition-colors" :class="isActiveLink(link.to) ? 'text-[#0d1991]' : 'text-[#1a1a17] hover:text-[#365001]'" @click="isMobileMenuOpen = false">{{ link.label }}</NuxtLink>
          </li>
          <li>
            <NuxtLink :to="shopLink.url" class="inline-flex items-center gap-2 bg-[#d1f44b] text-[#365001] px-6 py-2.5 rounded-full text-sm font-medium" @click="isMobileMenuOpen = false">
              {{ shopLink.text }} <ArrowUpRight class="w-4 h-4" />
            </NuxtLink>
          </li>
        </ul>
      </div>
    </nav>

    <slot />

    <!-- Footer -->
    <footer class="bg-[#eae9de] border-t border-[#d5d3bd] mt-16">
      <div class="max-w-[1272px] mx-auto px-4 sm:px-6 py-16 lg:py-20">
        <div class="flex flex-col lg:flex-row justify-between gap-12 mb-12">
          <div class="max-w-sm">
            <BrandLogo :width="38" :height="24" class="mb-6" />
            <p class="text-[#7a7860] text-sm leading-relaxed">We source local, cook seasonal, and serve every plate like it matters. Because it does.</p>
          </div>
          <div class="flex flex-wrap gap-16">
            <div v-for="section in footerSections" :key="section.title">
              <h4 class="text-xs font-medium text-[#7a7860] uppercase tracking-[0.15em] mb-4">{{ section.title }}</h4>
              <ul class="space-y-3">
                <li v-for="link in section.links" :key="link.label">
                  <NuxtLink :to="link.href" class="text-[#1a1a17] hover:text-[#365001] text-sm transition-colors">{{ link.label }}</NuxtLink>
                </li>
              </ul>
            </div>
          </div>
        </div>
        <div class="border-t border-[#d5d3bd] pt-6 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p class="text-[#7a7860] text-sm">&copy; {{ new Date().getFullYear() }} Ember &amp; Grain. All rights reserved.</p>
        </div>
      </div>
    </footer>

    <!-- Cart Side Panel -->
    <div v-if="isCartOpen" class="fixed inset-0 bg-black/50 z-50" @click="toggleCart"></div>
    <div class="fixed top-0 right-0 h-full w-96 bg-white shadow-2xl transform transition-transform duration-300 z-50" :class="isCartOpen ? 'translate-x-0' : 'translate-x-full'">
      <div class="h-full flex flex-col">
        <div class="p-6 border-b border-[#d5d3bd] flex justify-between items-center">
          <h2 class="text-xl font-semibold text-[#1a1a17]">Your Cart</h2>
          <button @click="toggleCart" class="text-[#4a4838] hover:text-[#1a1a17] transition-colors"><X class="w-6 h-6" /></button>
        </div>
        <div class="flex-1 overflow-y-auto p-6">
          <div v-if="cartStore.cartUpdated" class="mt-2 text-red-600 flex bg-amber-50 p-4 rounded-2xl mb-2">
            <AlertCircle/> &nbsp; Your cart has been updated to reflect the latest available stock.
            <button @click="cartStore.cartUpdated = false" class="text-[#4a4838] hover:text-[#1a1a17] transition-colors"><X class="w-4 h-4" /></button>
          </div>
          <div v-if="cartStore.cart?.length === 0" class="text-center text-[#7a7860] mt-8 text-sm">Your cart is empty</div>
          <div v-else class="space-y-6">
            <div v-if="unavailableError.length > 0" class="mt-2 text-red-600 text-sm flex items-center"><AlertCircle class="w-4 h-4 mr-1" /> {{ unavailableError }}</div>
            <div v-for="item in cartStore.cart" :key="cartItemKey(item)" class="flex flex-col bg-[#f4f3ea] p-4 rounded-2xl">
              <div class="flex items-start space-x-4">
                <img :src="item.menuItem.image" :alt="item.menuItem.name" class="w-20 h-20 object-cover rounded-xl">
                <div class="flex-1">
                  <h3 class="font-semibold text-[#1a1a17] text-sm">{{ item.menuItem.name }}</h3>
                  <div class="mt-2 flex items-center">
                    <div class="flex items-center space-x-2">
                      <button @click="reduceQuantity(item)" class="w-7 h-7 rounded-full flex items-center justify-center border border-[#d5d3bd] hover:bg-[#eae9de] transition-colors disabled:opacity-50 disabled:cursor-not-allowed" :disabled="item.quantity <= 1"><Minus class="w-3 h-3" /></button>
                      <span class="w-6 text-center text-sm">{{ item.quantity }}</span>
                      <button @click="addMoreToCart(item)" class="w-7 h-7 rounded-full flex items-center justify-center border border-[#d5d3bd] hover:bg-[#eae9de] transition-colors disabled:opacity-50 disabled:cursor-not-allowed" :disabled="item.quantity >= 10"><Plus class="w-3 h-3" /></button>
                    </div>
                  </div>
                </div>
                <div class="flex flex-col items-end space-y-2">
                  <p class="font-semibold text-[#1a1a17] text-sm">${{ ((item.menuItem.price + getOptionsSurcharge(item.selectedOptions)) * item.quantity)?.toFixed(2) }}</p>
                  <button @click="cartStore.removeItem(item.menuItem.id, cartItemKey(item))" class="text-red-500 hover:text-red-600 transition-colors"><Trash2 class="w-4 h-4" /></button>
                </div>
              </div>
              <div v-if="addMoreError[item.menuItem.id]" class="mt-2 text-red-600 text-sm flex items-center"><AlertCircle class="w-4 h-4 mr-1" /> {{ addMoreError[item.menuItem.id] }}</div>
            </div>
          </div>
        </div>
        <div class="p-6 border-t border-[#d5d3bd]">
          <div class="flex justify-between items-center mb-4">
            <span class="text-sm text-[#7a7860]">Total</span>
            <span class="text-2xl font-semibold text-[#1a1a17]">${{ cartStore.getTotalPrice() }}</span>
          </div>
          <p v-if="!isStoreOpen && !cartStore.isPreorder && cartStore.cart.length > 0" class="text-sm text-red-600 text-center mb-2">
            {{ restaurantStatus?.message || 'Restaurant is currently closed' }}
          </p>
          <button class="w-full bg-[#d1f44b] text-[#365001] py-3 rounded-full font-medium hover:brightness-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed" :disabled="cartStore.cart.length === 0 || (!isStoreOpen && !cartStore.isPreorder)" @click="proceedToCheckout">Proceed to Checkout</button>
        </div>
      </div>
    </div>

    <!-- Auth Modal -->
    <div v-if="showAuthModal" class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
      <div class="bg-white rounded-[24px] p-8 max-w-md w-full mx-4 relative">
        <button @click="closeAuthModal" class="absolute top-6 right-6 text-[#4a4838] hover:text-[#1a1a17]"><X class="w-6 h-6" /></button>
        <div v-if="showForgotPassword">
          <h2 class="text-2xl font-semibold text-[#1a1a17] mb-6">Reset Password</h2>
          <div v-if="passwordResetError" class="mb-6 bg-red-50 text-red-600 p-4 rounded-2xl flex items-start"><AlertCircle class="w-5 h-5 mr-2 flex-shrink-0 mt-0.5" /><p class="text-sm">{{ passwordResetError }}</p></div>
          <p class="text-[#7a7860] mb-6 text-sm">Enter your email address and we'll send you instructions to reset your password.</p>
          <div class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-[#1a1a17] mb-1">Email address</label>
              <div class="relative">
                <Mail class="w-5 h-5 text-[#7a7860] absolute left-3 top-1/2 -translate-y-1/2" />
                <input type="email" v-model="authForm.email" class="w-full pl-10 pr-4 py-3 border border-[#d5d3bd] rounded-2xl focus:ring-2 focus:ring-[#0d1991] focus:border-transparent text-sm" placeholder="Enter your email">
              </div>
            </div>
            <button @click="handlePasswordReset" class="w-full bg-[#d1f44b] text-[#365001] py-3 rounded-full font-medium hover:brightness-105 transition-all">Send Reset Instructions</button>
            <button @click="showForgotPassword = false" class="w-full text-[#7a7860] hover:text-[#1a1a17] text-sm">Back to Sign In</button>
          </div>
        </div>
        <div v-else>
          <h2 class="text-2xl font-semibold text-[#1a1a17] mb-6">{{ isSignUp ? 'Create Account' : 'Welcome Back' }}</h2>
          <div class="space-y-3 mb-6">
            <button @click="handleOAuthSignIn('google')" class="w-full flex items-center justify-center gap-3 bg-white border border-[#d5d3bd] p-3 rounded-full hover:bg-[#f4f3ea] transition-colors text-sm">
              <img src="https://upload.wikimedia.org/wikipedia/commons/c/c1/Google_%22G%22_logo.svg" alt="Google" class="w-5 h-5"> Continue with Google
            </button>
            <button @click="handleOAuthSignIn('facebook')" class="w-full flex items-center justify-center gap-3 bg-[#1877F2] text-white p-3 rounded-full hover:bg-[#1865F2] transition-colors text-sm">
              <img src="https://upload.wikimedia.org/wikipedia/commons/b/b9/2023_Facebook_icon.svg" alt="Facebook" class="w-5 h-5"> Continue with Facebook
            </button>
          </div>
          <div class="relative flex items-center justify-center mb-6">
            <div class="border-t border-[#d5d3bd] absolute w-full"></div>
            <span class="bg-white px-4 text-sm text-[#7a7860] relative">or continue with email</span>
          </div>
          <form @submit.prevent="handleSubmit" class="space-y-4">
            <div v-if="authError" class="mb-4 bg-red-50 text-red-600 p-4 rounded-2xl flex items-start"><AlertCircle class="w-5 h-5 mr-2 flex-shrink-0 mt-0.5" /><p class="text-sm">{{ authError }}</p></div>
            <div v-if="isSignUp">
              <label class="block text-sm font-medium text-[#1a1a17] mb-1">Full name</label>
              <input type="text" v-model="authForm.name" class="w-full px-4 py-3 border border-[#d5d3bd] rounded-2xl focus:ring-2 focus:ring-[#0d1991] focus:border-transparent text-sm" placeholder="Enter your name">
            </div>
            <div>
              <label class="block text-sm font-medium text-[#1a1a17] mb-1">Email address</label>
              <div class="relative"><Mail class="w-5 h-5 text-[#7a7860] absolute left-3 top-1/2 -translate-y-1/2" /><input type="email" v-model="authForm.email" class="w-full pl-10 pr-4 py-3 border border-[#d5d3bd] rounded-2xl focus:ring-2 focus:ring-[#0d1991] focus:border-transparent text-sm" placeholder="Enter your email"></div>
            </div>
            <div>
              <label class="block text-sm font-medium text-[#1a1a17] mb-1">Password</label>
              <div class="relative"><Lock class="w-5 h-5 text-[#7a7860] absolute left-3 top-1/2 -translate-y-1/2" /><input type="password" v-model="authForm.password" class="w-full pl-10 pr-4 py-3 border border-[#d5d3bd] rounded-2xl focus:ring-2 focus:ring-[#0d1991] focus:border-transparent text-sm" placeholder="Enter your password"></div>
            </div>
            <div v-if="isSignUp">
              <label class="block text-sm font-medium text-[#1a1a17] mb-1">Confirm password</label>
              <div class="relative"><Lock class="w-5 h-5 text-[#7a7860] absolute left-3 top-1/2 -translate-y-1/2" /><input type="password" v-model="authForm.confirmPassword" class="w-full pl-10 pr-4 py-3 border border-[#d5d3bd] rounded-2xl focus:ring-2 focus:ring-[#0d1991] focus:border-transparent text-sm" placeholder="Confirm your password"></div>
            </div>
            <div v-if="!isSignUp" class="flex items-center justify-between">
              <label class="flex items-center"><input type="checkbox" v-model="rememberMe" class="rounded border-[#d5d3bd] text-[#0d1991] focus:ring-[#0d1991]"><span class="ml-2 text-sm text-[#7a7860]">Remember me</span></label>
              <button type="button" @click="handleForgotPassword" class="text-sm text-[#1a1a17] hover:underline">Forgot password?</button>
            </div>
            <button type="submit" class="w-full bg-[#d1f44b] text-[#365001] py-3 rounded-full font-medium hover:brightness-105 transition-all">{{ isSignUp ? 'Create Account' : 'Sign In' }}</button>
          </form>
          <p class="mt-4 text-center text-sm text-[#7a7860]">
            {{ isSignUp ? 'Already have an account?' : "Don't have an account?" }}
            <button @click="toggleAuthMode" class="text-[#1a1a17] hover:underline font-medium ml-1">{{ isSignUp ? 'Sign in' : 'Sign up' }}</button>
          </p>
        </div>
      </div>
    </div>

    <!-- Reset Password Modal -->
    <div v-if="showResetPasswordModal" class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
      <div class="bg-white rounded-[24px] p-8 max-w-md w-full mx-4 relative">
        <button @click="closeResetPasswordModal" class="absolute top-6 right-6 text-[#4a4838] hover:text-[#1a1a17]"><X class="w-6 h-6" /></button>
        <h2 class="text-2xl font-semibold text-[#1a1a17] mb-6">Set New Password</h2>
        <div v-if="resetPasswordError" class="mb-6 bg-red-50 text-red-600 p-4 rounded-2xl flex items-start"><AlertCircle class="w-5 h-5 mr-2 flex-shrink-0 mt-0.5" /><p class="text-sm">{{ resetPasswordError }}</p></div>
        <p class="text-[#7a7860] mb-6 text-sm">Enter your new password below.</p>
        <form @submit.prevent="handleNewPasswordSubmit" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-[#1a1a17] mb-1">New Password</label>
            <div class="relative"><Lock class="w-5 h-5 text-[#7a7860] absolute left-3 top-1/2 -translate-y-1/2" /><input type="password" v-model="resetPasswordForm.password" class="w-full pl-10 pr-4 py-3 border border-[#d5d3bd] rounded-2xl focus:ring-2 focus:ring-[#0d1991] focus:border-transparent text-sm" placeholder="Enter new password" required></div>
          </div>
          <div>
            <label class="block text-sm font-medium text-[#1a1a17] mb-1">Confirm New Password</label>
            <div class="relative"><Lock class="w-5 h-5 text-[#7a7860] absolute left-3 top-1/2 -translate-y-1/2" /><input type="password" v-model="resetPasswordForm.confirmPassword" class="w-full pl-10 pr-4 py-3 border border-[#d5d3bd] rounded-2xl focus:ring-2 focus:ring-[#0d1991] focus:border-transparent text-sm" placeholder="Confirm new password" required></div>
          </div>
          <button type="submit" :disabled="isResettingPassword" class="w-full bg-[#d1f44b] text-[#365001] py-3 rounded-full font-medium hover:brightness-105 transition-all disabled:opacity-50">{{ isResettingPassword ? 'Updating Password...' : 'Update Password' }}</button>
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
