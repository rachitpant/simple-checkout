<script setup lang="ts">
import {  ShoppingCart } from 'lucide-vue-next';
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
          <button class="text-gray-700 hover:text-blue-600">
            <ShoppingCart class="w-6 h-6" />
          </button>
          <button class="bg-blue-600 text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-blue-700 transition-colors">
            Sign In
          </button>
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
            <p class="text-gray-400 mb-4">Premium Jersey milk from our family farm in Sheridan, Indiana. Continuing a tradition of excellence since 1993.</p>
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
  </div>
</template>
