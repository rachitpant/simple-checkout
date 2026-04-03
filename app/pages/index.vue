<script setup lang="ts">
import { Users } from 'lucide-vue-next'

useHead({
  title: 'Your Store Name',
  meta: [
    { name: 'description', content: 'Your store description goes here.' }
  ]
})
</script>

<template>
  <!-- Hero Section -->
  <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-600 to-blue-800 pt-20">
    <div class="text-center text-white px-4">
      <h1 class="text-6xl md:text-8xl font-bold mb-6">
        Your Store Name
      </h1>
      <p class="text-xl md:text-2xl mb-8 text-blue-100 max-w-2xl mx-auto">
        Your tagline or value proposition goes here. Describe what makes your store special.
      </p>
      <div class="flex flex-col sm:flex-row gap-4 justify-center">
        <NuxtLink
          to="/order"
          class="bg-white text-blue-600 px-8 py-4 rounded-full text-xl font-bold hover:bg-gray-100 transition-all"
        >
          Shop Now
        </NuxtLink>
        <NuxtLink
          to="/about"
          class="border-2 border-white text-white px-8 py-4 rounded-full text-xl hover:bg-white hover:text-blue-600 transition-all"
        >
          Learn More
        </NuxtLink>
      </div>
    </div>
  </div>

  <!-- Features Section -->
  <div class="py-20 bg-white">
    <div class="max-w-6xl mx-auto px-4">
      <h2 class="text-4xl font-bold text-center mb-12">
        Why Choose Us
      </h2>
      <div class="grid md:grid-cols-3 gap-8">
        <div class="text-center p-6">
          <div class="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span class="text-2xl">1</span>
          </div>
          <h3 class="text-xl font-bold mb-2">
            Feature One
          </h3>
          <p class="text-gray-600">
            Description of your first key feature or benefit.
          </p>
        </div>
        <div class="text-center p-6">
          <div class="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span class="text-2xl">2</span>
          </div>
          <h3 class="text-xl font-bold mb-2">
            Feature Two
          </h3>
          <p class="text-gray-600">
            Description of your second key feature or benefit.
          </p>
        </div>
        <div class="text-center p-6">
          <div class="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span class="text-2xl">3</span>
          </div>
          <h3 class="text-xl font-bold mb-2">
            Feature Three
          </h3>
          <p class="text-gray-600">
            Description of your third key feature or benefit.
          </p>
        </div>
      </div>
    </div>
  </div>

  <!-- Testimonials Section -->
  <div class="py-20 bg-gray-50">
    <div class="max-w-7xl mx-auto px-4">
      <h2 class="text-4xl font-bold text-center mb-12">
        What Our Customers Say
      </h2>
      <div class="grid md:grid-cols-3 gap-8">
        <div class="bg-white p-8 rounded-3xl shadow-lg">
          <div class="flex items-center mb-6">
            <div class="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
              <Users class="w-6 h-6 text-blue-600" />
            </div>
            <div class="ml-4">
              <h3 class="font-bold text-lg">
                Customer Name
              </h3>
              <p class="text-gray-500">
                Location
              </p>
            </div>
          </div>
          <p class="text-gray-600 text-lg">
            "Add a customer testimonial here. What did they love about your product or service?"
          </p>
        </div>
        <div class="bg-white p-8 rounded-3xl shadow-lg">
          <div class="flex items-center mb-6">
            <div class="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
              <Users class="w-6 h-6 text-blue-600" />
            </div>
            <div class="ml-4">
              <h3 class="font-bold text-lg">
                Customer Name
              </h3>
              <p class="text-gray-500">
                Location
              </p>
            </div>
          </div>
          <p class="text-gray-600 text-lg">
            "Add another customer testimonial here. Highlight a different benefit or experience."
          </p>
        </div>
        <div class="bg-white p-8 rounded-3xl shadow-lg">
          <div class="flex items-center mb-6">
            <div class="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
              <Users class="w-6 h-6 text-blue-600" />
            </div>
            <div class="ml-4">
              <h3 class="font-bold text-lg">
                Customer Name
              </h3>
              <p class="text-gray-500">
                Location
              </p>
            </div>
          </div>
          <p class="text-gray-600 text-lg">
            "Add a third testimonial here. Social proof helps build trust with new customers."
          </p>
        </div>
      </div>
    </div>
  </div>

  <!-- CTA Section -->
  <div class="py-20 bg-blue-600">
    <div class="max-w-4xl mx-auto px-4 text-center">
      <h2 class="text-4xl font-bold mb-4 text-white">
        Ready to Get Started?
      </h2>
      <p class="text-xl text-blue-100 mb-8">
        Join our customers and experience the difference.
      </p>
      <NuxtLink
        to="/order"
        class="bg-white text-blue-600 px-8 py-4 rounded-full text-xl font-bold hover:bg-gray-100 transition-all inline-block"
      >
        Browse Products
      </NuxtLink>
    </div>
  </div>
</template>
