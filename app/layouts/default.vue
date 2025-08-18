<script setup lang="ts">
import { ShoppingCart, X, Plus, Minus, Trash2, Mail, Lock, AlertCircle, ChevronDown, LogOut } from 'lucide-vue-next';
import { ref, computed, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { type CartItem, ProductUnavailableError } from '~~/types';
import Toastify from 'toastify-js';
import 'toastify-js/src/toastify.css';

const route = useRoute();

// Add computed property to check if current page is checkout
const isCheckoutPage = computed(() => route.path === '/checkout');

const { loggedIn, user, clear, fetch: refreshSession } = useUserSession()
const isUserMenuOpen = ref(false);
const profileMenuRef = ref(null);

// Handle verification status on mount
onMounted(() => {
  const verified = route.query.verified as string;
  const resetError = route.query.resetError as string;
  const action = route.query.action as string;

  if (verified === 'success') {
    Toastify({
      text: "🎉 Email verified successfully! Welcome to Dandy Breeze!",
      duration: 5000,
      gravity: "top",
      position: "right",
      style: {
        background: "linear-gradient(to right, #10B981, #059669)",
        borderRadius: "8px",
        fontSize: "16px",
        fontWeight: "500"
      },
      onClick: function() {
        // Close toast when clicked
      }
    }).showToast();

    // Clean up URL by removing the query parameter
    const newUrl = new URL(window.location.href);
    newUrl.searchParams.delete('verified');
    window.history.replaceState({}, '', newUrl.toString());
  } else if (verified === 'already') {
    Toastify({
      text: "ℹ️ Your email is already verified!",
      duration: 3000,
      gravity: "top",
      position: "right",
      style: {
        background: "linear-gradient(to right, #3B82F6, #2563EB)",
        borderRadius: "8px",
        fontSize: "16px",
        fontWeight: "500"
      }
    }).showToast();

    // Clean up URL
    const newUrl = new URL(window.location.href);
    newUrl.searchParams.delete('verified');
    window.history.replaceState({}, '', newUrl.toString());
  }

  if (resetError === 'invalid') {
    Toastify({
      text: "���️ Password reset failed! Please try again.",
      duration: 3000,
      gravity: "top",
      position: "right",
      style: {
        background: "linear-gradient(to right, #FF5B77, #FF3F5C)",
        borderRadius: "8px",
        fontSize: "16px",
        fontWeight: "500"
      }
    }).showToast();
  }

  if (action === 'resetPassword') {
    const email = route.query.email as string;
    const token = route.query.token as string;

    if (email && token) {
      showResetPasswordModal.value = true;
    } else {
      // Invalid reset link
      Toastify({
        text: "❌ Invalid password reset link. Please request a new one.",
        duration: 5000,
        gravity: "top",
        position: "right",
        style: {
          background: "linear-gradient(to right, #EF4444, #DC2626)",
          borderRadius: "8px",
          fontSize: "16px",
          fontWeight: "500"
        }
      }).showToast();
    }
  }
});

const toggleUserMenu = () => {
  isUserMenuOpen.value = !isUserMenuOpen.value;
};

const handleLogout = async () => {
  await clear();
  isUserMenuOpen.value = false;
  await refreshSession();
  // cancel the payment intent if any to detach the user from the payment intent
  await cartStore.cancelPaymentIntent()
  // You might want to redirect the user or perform other actions after logout
};

// Close the user menu when clicking outside
onClickOutside(profileMenuRef, () => {
  isUserMenuOpen.value = false;
});

const router = useRouter();

const showAuthModal = ref(false);
const isSignUp = ref(false);
const rememberMe = ref(false);
const showForgotPassword = ref(false);
const showResetPasswordModal = ref(false);
// This one is on the form to set new password.
const resetPasswordError = ref('');
const isResettingPassword = ref(false);

const authForm = ref({
  email: '',
  password: '',
  confirmPassword: '',
  name: ''
});

const resetPasswordForm = ref({
  password: '',
  confirmPassword: ''
});

const authError = ref('');
// This one is on the form to trigger password reset
const passwordResetError = ref('');
const unavailableError = ref('');
const cartStore = useCartStore();
const inventoryStore = useInventoryStore();

// Watch for changes in loggedIn status
watch(loggedIn, async (newLoggedInValue) => {
  if (newLoggedInValue && user.value && route.path !== '/order-status') {
    // User just logged in, update payment intent to associate with user
    await cartStore.updatePaymentIntent();
  }
}, { immediate: false });

const addMoreError = ref<{ [key: number]: string }>({});
const isCartOpen = ref(false);

const toggleCart = () => {
  // Everytime we open the side panel, we should update inventory and cart
  if (!isCartOpen.value) {
    inventoryStore.fetchInventory().then(() => {cartStore.updateCartFromInventory();});
  }
  isCartOpen.value = !isCartOpen.value;
};

const closeResetPasswordModal = () => {
  showResetPasswordModal.value = false;
  resetPasswordForm.value = {
    password: '',
    confirmPassword: ''
  };
  resetPasswordError.value = '';

  // Clean up URL parameters
  const newUrl = new URL(window.location.href);
  newUrl.searchParams.delete('action');
  newUrl.searchParams.delete('email');
  newUrl.searchParams.delete('token');
  window.history.replaceState({}, '', newUrl.toString());
};

const handleNewPasswordSubmit = async () => {
  // Validate passwords
  if (!resetPasswordForm.value.password || !resetPasswordForm.value.confirmPassword) {
    resetPasswordError.value = 'Please fill in all fields';
    return;
  }

  if (resetPasswordForm.value.password !== resetPasswordForm.value.confirmPassword) {
    resetPasswordError.value = 'Passwords do not match';
    return;
  }

  if (resetPasswordForm.value.password.length < 6) {
    resetPasswordError.value = 'Password must be at least 6 characters long';
    return;
  }

  const email = route.query.email as string;
  const token = route.query.token as string;

  if (!email || !token) {
    resetPasswordError.value = 'Invalid reset link. Please request a new password reset.';
    return;
  }

  isResettingPassword.value = true;
  resetPasswordError.value = '';

  try {
    await $fetch('/api/auth/set-new-password', {
      method: 'POST',
      body: {
        email,
        token,
        password: resetPasswordForm.value.password
      }
    });

    // Show success toast
    Toastify({
      text: "🎉 Password updated successfully and you are now logged in!",
      duration: 5000,
      gravity: "top",
      position: "right",
      style: {
        background: "linear-gradient(to right, #10B981, #059669)",
        borderRadius: "8px",
        fontSize: "16px",
        fontWeight: "500"
      }
    }).showToast();

    // Close modal and open sign in
    closeResetPasswordModal();
    await refreshSession();

  } catch (error: any) {
    console.error('Password reset error:', error);
    resetPasswordError.value = error.data?.message || error.message || 'Failed to update password. Please try again.';
  } finally {
    isResettingPassword.value = false;
  }
};

const addMoreToCart = async (cartItem: CartItem) => {
  try {
    await cartStore.incrementQuantity(cartItem)
  }
  catch (error) {
    if (error instanceof ProductUnavailableError) {
      unavailableError.value = error.message;
    }
    else if (error instanceof Error) {
      addMoreError.value[cartItem.product.id] = error.message;
    }
    else {
      addMoreError.value[cartItem.product.id] = 'An error occurred while adding more items.';
    }
    setTimeout(() => {
      addMoreError.value[cartItem.product.id] = '';
      unavailableError.value = ''
    }, 3000);
  }
}

const reduceQuantity = async (cartItem: CartItem) => {
  try {
    await cartStore.decrementQuantity(cartItem)
  }
  catch (error) {
    if (error instanceof ProductUnavailableError) {
      unavailableError.value = error.message;
    }
    setTimeout(() => {
      unavailableError.value = '';
    }, 3000);
  }
}

const proceedToCheckout = () => {
  isCartOpen.value = false;
  router.push('/checkout');
};

const openAuthModal = () => {
  showAuthModal.value = true;
  isSignUp.value = false;
  authError.value = '';
  resetAuthForm();
};

const closeAuthModal = () => {
  showAuthModal.value = false;
  showForgotPassword.value = false;
  authError.value = '';
  passwordResetError.value = '';
  resetAuthForm();
};

const toggleAuthMode = () => {
  isSignUp.value = !isSignUp.value;
  authError.value = '';
  resetAuthForm();
};

const resetAuthForm = () => {
  authForm.value = {
    email: '',
    password: '',
    confirmPassword: '',
    name: ''
  };
};



const handleSubmit = async () => {
  // Validate form
  if (!authForm.value.email || !authForm.value.password) {
    authError.value = 'Please fill in all required fields';
    return;
  }

  if (isSignUp.value && authForm.value.password !== authForm.value.confirmPassword) {
    authError.value = 'Passwords do not match';
    return;
  }

  if (isSignUp.value && authForm.value.password.length < 6) {
    authError.value = 'Password must be at least 6 characters long';
    return;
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
          redirectUrl: window.location.toString(),
        },
      });
      // Show success message and switch to login
      authError.value = 'Check your email for a verification link.';
      isSignUp.value = false;
    } else {
      // Login
      await $fetch('/api/auth/login', {
        method: 'POST',
        body: {
          email: authForm.value.email,
          password: authForm.value.password,
        },
      });
      // Close modal and refresh user session
      closeAuthModal();
      await refreshSession();
    }
  } catch (error: any) {
    authError.value = error.data?.message || error.message || 'An error occurred';
  }

};

const handleOAuthSignIn = (provider: string) => {
  const currentPath = window.location.pathname;
  navigateTo(`/api/auth/${provider}?state=${encodeURIComponent(currentPath)}`, { external: true });
};

const handleForgotPassword = () => {
  showForgotPassword.value = true;
};

const handlePasswordReset = async () => {
  if (!authForm.value.email) {
    passwordResetError.value = 'Please enter the email address associated with your account.';
    return;
  }

  try {
    await $fetch('/api/auth/forgot-password', {
      method: 'POST',
      body: {
        email: authForm.value.email,
        redirectUrl: window.location.toString(),
      },
    });

    // Show success toast
    Toastify({
      text: "📧 Password reset instructions sent! Check your email.",
      duration: 5000,
      gravity: "top",
      position: "right",
      style: {
        background: "linear-gradient(to right, #10B981, #059669)",
        borderRadius: "8px",
        fontSize: "16px",
        fontWeight: "500"
      },
      onClick: function() {
        // Close toast when clicked
      }
    }).showToast();

    // Close the forgot password form and go back to sign in
    showForgotPassword.value = false;
    passwordResetError.value = '';

  } catch (error: any) {
    console.error('Password reset error:', error);

    // Show error toast
    Toastify({
      text: "❌ Failed to send reset email. Please try again.",
      duration: 5000,
      gravity: "top",
      position: "right",
      style: {
        background: "linear-gradient(to right, #EF4444, #DC2626)",
        borderRadius: "8px",
        fontSize: "16px",
        fontWeight: "500"
      },
      onClick: function() {
        // Close toast when clicked
      }
    }).showToast();

    passwordResetError.value = error.data?.message || error.message || 'Failed to send password reset email';
  }
};
</script>

<template>
  <div class="min-h-screen bg-white">
    <!-- Navigation -->
    <nav class="fixed top-0 left-0 right-0 z-50 h-40">
      <!-- Gradient background -->
      <div class="absolute inset-0 h-38 bg-gradient-to-b from-white via-white/98 via-white/97 via-white/96 via-white/95 via-white/90 via-white/80 via-white/60 via-white/40 via-white/20 to-transparent"></div>

      <!-- Navigation content -->
      <!-- Navigation content -->
      <div class="relative max-w-7xl mx-auto px-4 flex items-start justify-between pt-4">
        <!-- Logo -->
        <div class="flex items-center">
          <NuxtLink to="/">
          <img src="/logo-no-background.png" alt="Dandy Breeze Logo" class="h-32 w-auto">
          </NuxtLink>
        </div>

        <!-- Navigation Links -->
        <button class="hidden md:flex bg-white/10 backdrop-blur-md text-white px-8 py-4 rounded-full text-xl border-2 border-white/30 hover:bg-white/20 transition-all">
          <div class="flex-1 flex justify-center space-x-12">
            <NuxtLink to="/order" class="text-[#003366] hover:text-blue-600 font-medium transition-colors text-2xl">Order</NuxtLink>
            <NuxtLink to="/difference" class="text-[#003366] hover:text-blue-600 font-medium transition-colors text-2xl">The Difference</NuxtLink>
            <NuxtLink to="/story" class="text-[#003366] hover:text-blue-600 font-medium transition-colors text-2xl">Our Story</NuxtLink>
          </div>
        </button>

        <!-- Social Media Icons -->

        <!-- Cart and Sign In -->
        <div class="flex items-center space-x-4 pt-4">
          <!-- Hide cart icon on checkout page -->
          <button
            v-if="!isCheckoutPage"
            class="text-gray-700 hover:text-blue-600 relative"
            @click="toggleCart"
          >
            <ShoppingCart class="w-6 h-6" />
            <span
              v-if="cartStore.cart.length > 0"
              class="absolute -top-2 -right-2 bg-blue-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center"
            >
              {{ cartStore.getQuantityInCart() }}
            </span>
          </button>
          <div v-if="!loggedIn" class="relative">
            <button @click="openAuthModal" class="bg-blue-600 text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-blue-700 transition-colors">
              Sign In
            </button>
          </div>

          <div v-else-if="user" class="relative profile-menu" ref="profileMenuRef">
            <button
              @click.stop="toggleUserMenu"
              class="flex items-center space-x-2 focus:outline-none"
            >
              <img
                :src="user.picture"
                :alt="user.name.split(' ').slice(0, 2).map(word => word.charAt(0).toUpperCase()).join('')"
                class="w-10 h-10 rounded-full object-cover border-4 border-blue-600"
              >
              <ChevronDown
                class="w-4 h-4 text-gray-600"
                :class="{ 'transform rotate-180': isUserMenuOpen }"
              />
            </button>

            <!-- Dropdown Menu -->
            <div
              v-if="isUserMenuOpen"
              class="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg py-1 ring-1 ring-black ring-opacity-5"
            >
              <div class="px-4 py-2 text-sm text-gray-700 border-b border-gray-100">
                <p class="font-medium">{{ user.name }}</p>
                <p class="text-gray-500 text-xs">{{ user.email }}</p>
              </div>
              <button
                v-if="!isCheckoutPage"
                @click="handleLogout"
                class="w-full flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
              >
                <LogOut class="w-4 h-4 mr-2" />
                Sign out
              </button>
            </div>
          </div>
        </div>
      </div>
    </nav>

    <!-- Gradient Overlay -->
    <div class="fixed top-0 left-0 right-0 h-32 bg-gradient-to-b from-white to-transparent pointer-events-none"></div>

    <!-- Page Content -->
    <slot />

    <!-- Footer -->
    <footer class="bg-gray-900 text-white py-16">
      <div class="max-w-7xl mx-auto px-4">
        <div class="grid md:grid-cols-4 gap-12">
          <div class="col-span-2">
            <h3 class="text-3xl font-bold mb-6">Dandy Breeze</h3>
            <p class="text-gray-400 mb-4">Premium Jersey milk from our family farm in Sheridan, Indiana. Continuing a tradition of excellence since the 90s.</p>
            <div class="flex space-x-4">
              <a href="#" class="text-gray-400 hover:text-white transition-colors">Facebook</a>
              <a href="#" class="text-gray-400 hover:text-white transition-colors">Instagram</a>
              <a href="#" class="text-gray-400 hover:text-white transition-colors">Twitter</a>
            </div>
          </div>
          <div>
            <h3 class="text-xl font-bold mb-6">Quick Links</h3>
            <ul class="space-y-4">
              <li><NuxtLink to="/story" class="text-gray-400 hover:text-white transition-colors">About Us</NuxtLink></li>
              <li><NuxtLink to="/order" class="text-gray-400 hover:text-white transition-colors">Our Products</NuxtLink></li>
              <li><a href="#" class="text-gray-400 hover:text-white transition-colors">Contact</a></li>
            </ul>
          </div>
          <div>
            <h3 class="text-xl font-bold mb-6">Contact</h3>
            <ul class="space-y-4 text-gray-400">
              <li>Sheridan, Indiana</li>
              <li>info@dandybreezedairy.com</li>
              <li>(555) 123-4567</li>
            </ul>
          </div>
        </div>
        <div class="mt-12 pt-8 border-t border-gray-800 text-center text-gray-400">
          <p>&copy; 2025 Dandy Breeze Dairy. All rights reserved.</p>
        </div>
      </div>
    </footer>

    <!-- Cart Side Panel -->
    <div
      v-if="isCartOpen"
      class="fixed inset-0 bg-black bg-opacity-50 z-50"
      @click="toggleCart"
    ></div>
    <div
      class="fixed top-0 right-0 h-full w-96 bg-white shadow-2xl transform transition-transform duration-300 z-50"
      :class="isCartOpen ? 'translate-x-0' : 'translate-x-full'"
    >
      <div class="h-full flex flex-col">
        <!-- Cart Header -->
        <div class="p-6 border-b border-gray-200 flex justify-between items-center">
          <h2 class="text-2xl font-bold">Your Cart</h2>
          <button
            @click="toggleCart"
            class="text-gray-500 hover:text-gray-700 transition-colors"
          >
            <X class="w-6 h-6" />
          </button>
        </div>

        <!-- Cart Items -->
        <div class="flex-1 overflow-y-auto p-6">

          <div v-if="cartStore.cartUpdated" class="mt-2 text-red-600 flex bg-orange-200 p-4 rounded-xl mb-2">

            <AlertCircle/> &nbsp;
            Your cart has been updated to reflect the latest available stock.
            <button
              @click="cartStore.cartUpdated = false"
              class="text-gray-500 hover:text-gray-700 transition-colors"
            >
              <X class="w-4 h-4" />
            </button>
          </div>
          <div v-if="cartStore.cart.length === 0" class="text-center text-gray-500 mt-8">
            Your cart is empty
          </div>
          <div v-else class="space-y-6">
            <div
              v-if="unavailableError.length > 0"
              class="mt-2 text-red-600 text-sm flex items-center"
            >
              <AlertCircle class="w-4 h-4 mr-1" />
              {{ unavailableError }}
            </div>
            <div
              v-for="item in cartStore.cart"
              :key="item.product.id"
              class="flex flex-col bg-gray-50 p-4 rounded-xl"
            >
              <!-- Main cart item row in a flex container -->
              <div class="flex items-start space-x-4">
                <img
                  :src="item.product.image"
                  :alt="item.product.name"
                  class="w-20 h-20 object-cover rounded-lg"
                >
                <div class="flex-1">
                  <h3 class="font-medium">{{ item.product.name }}</h3>
                  <p class="text-sm text-gray-500">{{ item.product.size }}</p>
                  <div class="mt-2 flex items-center">
                    <div class="flex items-center space-x-2">
                      <button
                        @click="reduceQuantity(item)"
                        class="w-8 h-8 rounded-full flex items-center justify-center border hover:text-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        :disabled="item.quantity <= 1"
                      >
                        <Minus class="w-4 h-4" />
                      </button>
                      <span class="w-8 text-center">{{ item.quantity }}</span>
                      <button
                        @click="addMoreToCart(item)"
                        class="w-8 h-8 rounded-full flex items-center justify-center border hover:text-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        :disabled="item.quantity >= item.product.available_quantity"
                      >
                        <Plus class="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
                <div class="flex flex-col items-end space-y-2">
                  <p class="font-medium">${{ (item.product.price * item.quantity)?.toFixed(2) }}</p>
                  <button
                    @click="cartStore.removeItem(item.product.id)"
                    class="text-red-500 hover:text-red-600 transition-colors"
                  >
                    <Trash2 class="w-4 h-4" />
                  </button>
                </div>
              </div>

              <!-- Error message in its own row, outside the main flex items flow -->
              <div
                v-if="addMoreError[item.product.id]"
                class="mt-2 text-red-600 text-sm flex items-center"
              >
                <AlertCircle class="w-4 h-4 mr-1" />
                {{ addMoreError[item.product.id] }}
              </div>
            </div>
          </div>
        </div>

        <!-- Cart Footer -->
        <div class="p-6 border-t border-gray-200">
          <div class="flex justify-between items-center mb-4">
            <span class="text-lg font-medium">Total</span>
            <span class="text-2xl font-bold">${{ cartStore.getTotalPrice() }}</span>
          </div>
          <button
            class="w-full bg-blue-600 text-white py-3 rounded-full font-medium hover:bg-blue-700 transition-colors"
            :disabled="cartStore.cart.length === 0"
            @click="proceedToCheckout"
          >
            Proceed to Checkout
          </button>
        </div>
      </div>
    </div>
    <!-- Auth Modal -->
    <div v-if="showAuthModal" class="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
      <div class="bg-white rounded-2xl p-8 max-w-md w-full mx-4 relative">
        <button
          @click="closeAuthModal"
          class="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
        >
          <X class="w-6 h-6" />
        </button>

        <!-- Forgot Password Form -->
        <div v-if="showForgotPassword">
          <h2 class="text-2xl font-bold mb-6">Reset Password</h2>
          <div v-if="passwordResetError" class="mb-6 bg-red-50 text-red-600 p-4 rounded-lg flex items-start">
            <AlertCircle class="w-5 h-5 mr-2 flex-shrink-0 mt-0.5" />
            <p>{{ passwordResetError }}</p>
          </div>
          <p class="text-gray-600 mb-6">Enter your email address and we'll send you instructions to reset your password.</p>

          <div class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                Email address
              </label>
              <div class="relative">
                <Mail class="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  v-model="authForm.email"
                  class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter your email"
                >
              </div>
            </div>

            <button
              @click="handlePasswordReset"
              class="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Send Reset Instructions
            </button>

            <button
              @click="showForgotPassword = false"
              class="w-full text-gray-600 hover:text-gray-800"
            >
              Back to Sign In
            </button>
          </div>
        </div>

        <!-- Sign In/Sign Up Forms -->
        <div v-else>
          <h2 class="text-2xl font-bold mb-6">{{ isSignUp ? 'Create Account' : 'Welcome Back' }}</h2>

          <!-- OAuth Buttons -->
          <div class="space-y-3 mb-6">
            <button
              @click="handleOAuthSignIn('google')"
              class="w-full flex items-center justify-center gap-3 bg-white border border-gray-300 p-2 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <img src="https://upload.wikimedia.org/wikipedia/commons/c/c1/Google_%22G%22_logo.svg" alt="Google" class="w-6 h-6">
              Continue with Google
            </button>
            <button
              @click="handleOAuthSignIn('facebook')"
              class="w-full flex items-center justify-center gap-3 bg-[#1877F2] text-white p-2 rounded-lg hover:bg-[#1865F2] transition-colors"
            >
             <img src="https://upload.wikimedia.org/wikipedia/commons/b/b9/2023_Facebook_icon.svg" alt="Facebook" class="w-6 h-6">
              Continue with Facebook
            </button>
          </div>

          <div class="relative flex items-center justify-center mb-6">
            <div class="border-t border-gray-300 absolute w-full"></div>
            <span class="bg-white px-4 text-sm text-gray-500 relative">or continue with email</span>
          </div>

          <form @submit.prevent="handleSubmit" class="space-y-4">
            <!-- Auth Error -->
            <div v-if="authError" class="mb-6 bg-red-50 text-red-600 p-4 rounded-lg flex items-start">
              <AlertCircle class="w-5 h-5 mr-2 flex-shrink-0 mt-0.5" />
              <p>{{ authError }}</p>
            </div>

            <div v-if="isSignUp">
              <label class="block text-sm font-medium text-gray-700 mb-1">
                Full name
              </label>
              <input
                type="text"
                v-model="authForm.name"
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
                  type="email"
                  v-model="authForm.email"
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
                  type="password"
                  v-model="authForm.password"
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
                  type="password"
                  v-model="authForm.confirmPassword"
                  class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Confirm your password"
                >
              </div>
            </div>

            <div v-if="!isSignUp" class="flex items-center justify-between">
              <label class="flex items-center">
                <input
                  type="checkbox"
                  v-model="rememberMe"
                  class="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                >
                <span class="ml-2 text-sm text-gray-600">Remember me</span>
              </label>
              <button
                type="button"
                @click="handleForgotPassword"
                class="text-sm text-blue-600 hover:text-blue-700"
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
              @click="toggleAuthMode"
              class="text-blue-600 hover:text-blue-700 font-medium"
            >
              {{ isSignUp ? 'Sign in' : 'Sign up' }}
            </button>
          </p>
        </div>
      </div>
    </div>
    <!-- Reset Password Modal -->
    <div v-if="showResetPasswordModal" class="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
      <div class="bg-white rounded-2xl p-8 max-w-md w-full mx-4 relative">
        <button
          @click="closeResetPasswordModal"
          class="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
        >
          <X class="w-6 h-6" />
        </button>

        <h2 class="text-2xl font-bold mb-6">Set New Password</h2>

        <div v-if="resetPasswordError" class="mb-6 bg-red-50 text-red-600 p-4 rounded-lg flex items-start">
          <AlertCircle class="w-5 h-5 mr-2 flex-shrink-0 mt-0.5" />
          <p>{{ resetPasswordError }}</p>
        </div>

        <p class="text-gray-600 mb-6">Enter your new password below.</p>

        <form @submit.prevent="handleNewPasswordSubmit" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              New Password
            </label>
            <div class="relative">
              <Lock class="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                v-model="resetPasswordForm.password"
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
                type="password"
                v-model="resetPasswordForm.confirmPassword"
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