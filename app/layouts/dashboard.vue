<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import NavItem from '~/components/NavItem.vue'
import Subscriptions from '~/pages/admin/Subscriptions.vue';

const router = useRouter()
const isMobileMenuOpen = ref(false)

const toggleMobileMenu = () => {
  isMobileMenuOpen.value = !isMobileMenuOpen.value
}

const logout = () => {
  // Use Nuxt's useAuth composable or your custom auth logic
  // For example:
  // const { logout } = useAuth()
  // await logout()
  navigateTo('/admin/login')
}
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Mobile menu button -->
    <div class="lg:hidden fixed top-0 right-0 p-4 z-50">
      <button @click="toggleMobileMenu" class="p-2 rounded-md text-gray-700 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary">
        <svg v-if="!isMobileMenuOpen" xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
        </svg>
        <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>

    <!-- Sidebar for desktop -->
    <div class="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col">
      <div class="flex flex-col flex-grow bg-white border-r border-gray-200 pt-5 pb-4 overflow-y-auto">
        <div class="flex items-center flex-shrink-0 px-4">
          <img src="https://tranquil-nougat-3dc6f2.netlify.app/logo.png" alt="Dandy Breeze" class="h-32 w-auto">
        </div>
        <div class="mt-8 flex-1 flex flex-col">
          <nav class="flex-1 px-3 space-y-1">
            <NavItem to="/admin" icon="home">Dashboard</NavItem>
            <NavItem to="/admin/orders" icon="shopping-cart">Orders</NavItem>
            <NavItem to="/admin/inventory" icon="cube">Inventory</NavItem>
            <NavItem to="/admin/customers" icon="users">Customers</NavItem>
            <NavItem to="/admin/subscriptions" icon="users">Subscriptions</NavItem>
            <NavItem to="/admin/gallery" icon="camera">Gallery</NavItem>
          </nav>
        </div>
        <div class="px-3 mt-6 pb-4">
          <button @click="logout" class="w-full flex items-center px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 hover:text-gray-900 rounded-md transition-colors duration-200">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-3 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Logout
          </button>
        </div>
      </div>
    </div>

    <!-- Mobile menu -->
    <div v-if="isMobileMenuOpen" class="lg:hidden fixed inset-0 z-40 bg-white">
      <div class="flex flex-col h-full p-4">
        <div class="flex justify-between items-center mb-8">
          <img src="https://tranquil-nougat-3dc6f2.netlify.app/logo.png" alt="Dandy Breeze" class="h-8">
          <button @click="toggleMobileMenu" class="text-gray-500 p-2">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <nav class="flex-1 space-y-4">
          <NavItem to="/admin" icon="home" @click="toggleMobileMenu">Dashboard</NavItem>
          <NavItem to="/admin/orders" icon="shopping-cart" @click="toggleMobileMenu">Orders</NavItem>
          <NavItem to="/admin/inventory" icon="cube" @click="toggleMobileMenu">Inventory</NavItem>
          <NavItem to="/admin/customers" icon="users" @click="toggleMobileMenu">Customers</NavItem>
          <NavItem to="/admin/subscriptions" icon="users" @click="toggleMobileMenu">Subscriptions</NavItem>
        </nav>
        <div class="mt-auto">
          <button @click="logout" class="w-full flex items-center px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 hover:text-gray-900 rounded-md">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-3 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Logout
          </button>
        </div>
      </div>
    </div>

    <!-- Main content -->
    <div class="lg:pl-64 flex flex-col">
      <main class="flex-1">
        <div class="py-6">
          <div class="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
            <slot />
          </div>
        </div>
      </main>
    </div>
  </div>
</template>