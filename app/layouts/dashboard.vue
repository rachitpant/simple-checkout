<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { LogOut } from 'lucide-vue-next'
import NavItem from '~/components/NavItem.vue'
import { useOrderUpdates } from '~/lib/pushNotifications'
import { showInfoToast } from '~/utils/toast'

const { clear, fetch: refreshSession } = useUserSession()

const router = useRouter()
const isMobileMenuOpen = ref(false)

const toggleMobileMenu = () => {
  isMobileMenuOpen.value = !isMobileMenuOpen.value
}

const logout = async () => {
  await clear()
  await refreshSession()
  navigateTo('/')
}

// Show a toast and navigate to orders when a new order push arrives
useOrderUpdates((data) => {
  const body = data?.body || 'A new order has been placed.'
  showInfoToast(`🛎 ${body}`, {
    duration: 6000,
    gravity: 'bottom',
    position: 'right',
    onClick: () => router.push('/admin/orders')
  })
})
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Mobile menu button -->
    <div class="lg:hidden fixed top-0 right-0 p-4 z-50">
      <button
        class="p-2 rounded-md text-gray-700 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary"
        @click="toggleMobileMenu"
      >
        <svg
          v-if="!isMobileMenuOpen"
          xmlns="http://www.w3.org/2000/svg"
          class="h-6 w-6"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M4 6h16M4 12h16M4 18h16"
          />
        </svg>
        <svg
          v-else
          xmlns="http://www.w3.org/2000/svg"
          class="h-6 w-6"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M6 18L18 6M6 6l12 12"
          />
        </svg>
      </button>
    </div>

    <!-- Sidebar for desktop -->
    <div class="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col">
      <div class="flex flex-col flex-grow bg-white border-r border-gray-200 pt-5 pb-4 overflow-y-auto">
        <div class="flex items-center flex-shrink-0 px-4">
          <span class="text-2xl font-bold text-blue-600">Your Store</span>
        </div>
        <div class="mt-8 flex-1 flex flex-col">
          <nav class="flex-1 px-3 space-y-1">
            <NavItem
              to="/admin"
              icon="home"
            >
              Dashboard
            </NavItem>
            <NavItem
              to="/admin/orders"
              icon="shopping-cart"
            >
              Orders
            </NavItem>
            <NavItem
              to="/admin/inventory"
              icon="cube"
            >
              Menu
            </NavItem>
            <NavItem
              to="/admin/customers"
              icon="users"
            >
              Customers
            </NavItem>
            <NavItem
              to="/admin/coupons"
              icon="ticket"
            >
              Coupons
            </NavItem>
            <NavItem
              to="/admin/tax"
              icon="receipt"
            >
              Tax Rates
            </NavItem>
            <NavItem
              to="/admin/tips"
              icon="heart"
            >
              Tips
            </NavItem>
            <NavItem
              to="/admin/payouts"
              icon="banknotes"
            >
              Payouts
            </NavItem>
            <NavItem
              to="/admin/transactions"
              icon="credit-card"
            >
              Transactions
            </NavItem>
            <NavItem
              to="/admin/settings"
              icon="cog"
            >
              Settings
            </NavItem>
          </nav>
        </div>
        <div class="flex-shrink-0 flex border-t border-gray-200 p-4">
          <NavItem
            to="/"
            icon="globe"
          >
            Store Website
          </NavItem>
        </div>
        <div class="flex-shrink-0 flex border-t border-gray-200 p-4">
          <button
            class="flex-shrink-0 w-full group block"
            @click="logout"
          >
            <div class="flex items-center">
              <LogOut class="w-4 h-4 ml-3" />
              <div class="ml-2">
                <p class="text-sm font-medium text-gray-700 group-hover:text-gray-900">
                  Logout
                </p>
              </div>
            </div>
          </button>
        </div>
      </div>
    </div>

    <!-- Mobile menu -->
    <div
      v-if="isMobileMenuOpen"
      class="lg:hidden fixed inset-0 z-40"
    >
      <div
        class="fixed inset-0 bg-gray-600/75"
        @click="toggleMobileMenu"
      />
      <div class="relative flex-1 flex flex-col w-full bg-white">
        <div class="flex-1 h-0 pt-5 pb-4 overflow-y-auto">
          <div class="flex items-center flex-shrink-0 px-4">
            <span class="text-2xl font-bold text-blue-600">Your Store</span>
          </div>
          <nav class="mt-5 flex-1 px-2 space-y-1">
            <NavItem
              to="/admin"
              icon="home"
              @click="toggleMobileMenu"
            >
              Dashboard
            </NavItem>
            <NavItem
              to="/admin/orders"
              icon="shopping-cart"
              @click="toggleMobileMenu"
            >
              Orders
            </NavItem>
            <NavItem
              to="/admin/inventory"
              icon="cube"
              @click="toggleMobileMenu"
            >
              Menu
            </NavItem>
            <NavItem
              to="/admin/customers"
              icon="users"
              @click="toggleMobileMenu"
            >
              Customers
            </NavItem>
            <NavItem
              to="/admin/coupons"
              icon="ticket"
              @click="toggleMobileMenu"
            >
              Coupons
            </NavItem>
            <NavItem
              to="/admin/tax"
              icon="receipt"
              @click="toggleMobileMenu"
            >
              Tax Rates
            </NavItem>
            <NavItem
              to="/admin/tips"
              icon="heart"
              @click="toggleMobileMenu"
            >
              Tips
            </NavItem>
            <NavItem
              to="/admin/payouts"
              icon="banknotes"
              @click="toggleMobileMenu"
            >
              Payouts
            </NavItem>
            <NavItem
              to="/admin/transactions"
              icon="credit-card"
              @click="toggleMobileMenu"
            >
              Transactions
            </NavItem>
            <NavItem
              to="/admin/settings"
              icon="cog"
              @click="toggleMobileMenu"
            >
              Settings
            </NavItem>
          </nav>
        </div>
        <div class="flex-shrink-0 flex border-t border-gray-200 p-4">
          <button
            class="flex-shrink-0 w-full group block"
            @click="logout"
          >
            <div class="flex items-center">
              <div class="ml-3">
                <p class="text-sm font-medium text-gray-700 group-hover:text-gray-900">
                  Logout
                </p>
              </div>
            </div>
          </button>
        </div>
      </div>
    </div>

    <!-- Main content -->
    <div class="lg:pl-64 flex flex-col flex-1">
      <main class="flex-1">
        <div class="py-6">
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <slot />
          </div>
        </div>
      </main>
    </div>

  </div>
</template>
