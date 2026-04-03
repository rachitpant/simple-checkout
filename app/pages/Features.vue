<script setup lang="ts">
import { Milk, Star, Award, Leaf } from 'lucide-vue-next'
import { onMounted, ref } from 'vue'

const graphRef = ref<HTMLElement | null>(null)
useHead({
  title: 'Features - Your Store Name',
  meta: [
    { name: 'description', content: 'Discover what makes our products special. Quality, sustainability, and excellence.' }
  ]
})

onMounted(() => {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate-graph')
        }
      })
    },
    { threshold: 0.2 }
  )

  if (graphRef.value) {
    observer.observe(graphRef.value)
  }
})
</script>

<template>
  <div class="pt-40 pb-20">
    <div class="max-w-7xl mx-auto px-4">
      <!-- Hero Section -->
      <div class="text-center mb-16">
        <h1 class="text-5xl font-bold mb-6">
          What Makes Us Different
        </h1>
        <p class="text-xl text-gray-600 max-w-3xl mx-auto">
          We're committed to quality, sustainability, and excellence. Here's what sets our products apart from the competition.
        </p>
      </div>

      <!-- Key Features -->
      <div class="grid md:grid-cols-3 gap-8 mb-20">
        <div class="bg-blue-50 p-8 rounded-3xl">
          <Milk class="w-12 h-12 text-blue-600 mb-6" />
          <h3 class="text-2xl font-bold mb-4">
            Premium Quality
          </h3>
          <ul class="space-y-4">
            <li class="flex items-start">
              <Star class="w-5 h-5 text-blue-600 mr-2 mt-1 flex-shrink-0" />
              <span>Carefully sourced ingredients</span>
            </li>
            <li class="flex items-start">
              <Star class="w-5 h-5 text-blue-600 mr-2 mt-1 flex-shrink-0" />
              <span>Quality tested products</span>
            </li>
            <li class="flex items-start">
              <Star class="w-5 h-5 text-blue-600 mr-2 mt-1 flex-shrink-0" />
              <span>Premium experience guaranteed</span>
            </li>
          </ul>
        </div>

        <div class="bg-green-50 p-8 rounded-3xl">
          <Leaf class="w-12 h-12 text-green-600 mb-6" />
          <h3 class="text-2xl font-bold mb-4">
            Sustainable Practices
          </h3>
          <ul class="space-y-4">
            <li class="flex items-start">
              <Star class="w-5 h-5 text-green-600 mr-2 mt-1 flex-shrink-0" />
              <span>Eco-friendly packaging</span>
            </li>
            <li class="flex items-start">
              <Star class="w-5 h-5 text-green-600 mr-2 mt-1 flex-shrink-0" />
              <span>Responsible sourcing</span>
            </li>
            <li class="flex items-start">
              <Star class="w-5 h-5 text-green-600 mr-2 mt-1 flex-shrink-0" />
              <span>Community focused operations</span>
            </li>
          </ul>
        </div>

        <div class="bg-yellow-50 p-8 rounded-3xl">
          <Award class="w-12 h-12 text-yellow-600 mb-6" />
          <h3 class="text-2xl font-bold mb-4">
            Award Winning
          </h3>
          <ul class="space-y-4">
            <li class="flex items-start">
              <Star class="w-5 h-5 text-yellow-600 mr-2 mt-1 flex-shrink-0" />
              <span>Industry recognized excellence</span>
            </li>
            <li class="flex items-start">
              <Star class="w-5 h-5 text-yellow-600 mr-2 mt-1 flex-shrink-0" />
              <span>Years of expertise</span>
            </li>
            <li class="flex items-start">
              <Star class="w-5 h-5 text-yellow-600 mr-2 mt-1 flex-shrink-0" />
              <span>Customer satisfaction guaranteed</span>
            </li>
          </ul>
        </div>
      </div>

      <!-- Comparison Graph -->
      <div class="mb-20 bg-gray-50 rounded-3xl">
        <h2 class="text-3xl font-bold mb-8 pt-8 text-center">
          Why Choose Us
        </h2>
        <div class="mx-auto">
          <div
            ref="graphRef"
            class="relative bg-white p-8 rounded-b-2xl shadow-lg group"
          >
            <div class="grid md:grid-cols-2 gap-8">
              <!-- Bar Graph -->
              <div class="space-y-6">
                <div class="relative h-64 flex items-end">
                  <!-- Grid Lines -->
                  <div class="absolute inset-0 flex flex-col justify-between">
                    <div class="border-b border-gray-200" />
                    <div class="border-b border-gray-200" />
                    <div class="border-b border-gray-200" />
                    <div class="border-b border-gray-200" />
                    <div class="border-b border-gray-200" />
                  </div>

                  <!-- Bars -->
                  <div class="flex justify-around w-full relative z-10 items-end">
                    <div class="w-24 flex flex-col items-center">
                      <div class="h-20 w-full relative">
                        <div
                          class="absolute bottom-0 left-0 right-0 bg-[#003366] transform origin-bottom scale-y-0 transition-transform duration-1000 animate-graph-bar"
                          style="height: 100%;"
                        >
                          <div class="bg-white text-[#003366] font-bold py-2 px-4 rounded-lg shadow absolute -top-12 left-1/2 -translate-x-1/2">
                            2X BETTER
                          </div>
                        </div>
                      </div>
                    </div>

                    <div class="w-24 flex flex-col items-center">
                      <div class="h-60 w-full relative">
                        <div
                          class="absolute bottom-0 left-0 right-0 bg-blue-400 transform origin-bottom scale-y-0 transition-transform duration-1000 delay-300 animate-graph-bar"
                          style="height: 100%;"
                        >
                          <div class="bg-white text-blue-400 font-bold py-2 px-4 rounded-lg shadow absolute -top-12 left-1/2 -translate-x-1/2">
                            5X BETTER
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div class="flex justify-around w-full relative z-10 items-end">
                  <span class="mt-2 font-bold text-gray-700">QUALITY</span>
                  <span class="mt-2 font-bold text-gray-700">VALUE</span>
                </div>
              </div>

              <!-- Benefits List -->
              <div class="flex flex-col justify-center mt-8 md:mt-0">
                <h3 class="text-2xl font-bold mb-6">
                  BENEFITS
                </h3>
                <ul class="space-y-4 cursive">
                  <li class="text-blue-400 text-xl">
                    PREMIUM QUALITY
                  </li>
                  <li class="text-blue-400 text-xl">
                    GREAT VALUE
                  </li>
                  <li class="text-blue-400 text-xl">
                    LOCAL SUPPORT
                  </li>
                  <li class="text-blue-400 text-xl">
                    SUSTAINABILITY
                  </li>
                </ul>
                <div class="mt-8 text-sm text-gray-600">
                  <p>* Based on customer satisfaction surveys.</p>
                  <p class="mt-2">
                    Our commitment to quality and sustainability sets us apart.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Detailed Sections -->
      <div class="space-y-20">
        <div class="grid md:grid-cols-2 gap-12 items-center">
          <div class="bg-gray-200 rounded-3xl h-64 flex items-center justify-center">
            <span class="text-gray-500 text-lg">Product Image Placeholder</span>
          </div>
          <div>
            <h2 class="text-3xl font-bold mb-6">
              Premium Quality
            </h2>
            <p class="text-lg text-gray-700 mb-6">
              We source only the finest materials and ingredients for our products. Our commitment to quality means you get the best experience every time.
            </p>
            <p class="text-lg text-gray-700">
              Every product goes through rigorous quality checks to ensure it meets our high standards before reaching you.
            </p>
          </div>
        </div>

        <div class="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 class="text-3xl font-bold mb-6">
              Our Process
            </h2>
            <p class="text-lg text-gray-700 mb-6">
              We believe in doing things the right way. Our process is designed to maximize quality while minimizing environmental impact.
            </p>
            <p class="text-lg text-gray-700">
              From sourcing to delivery, every step is carefully managed to ensure you receive the best possible product.
            </p>
          </div>
          <div class="bg-gray-200 rounded-3xl h-64 flex items-center justify-center">
            <span class="text-gray-500 text-lg">Process Image Placeholder</span>
          </div>
        </div>

        <div class="grid md:grid-cols-2 gap-12 items-center">
          <div class="bg-gray-200 rounded-3xl h-64 flex items-center justify-center">
            <span class="text-gray-500 text-lg">Sustainability Image Placeholder</span>
          </div>
          <div>
            <h2 class="text-3xl font-bold mb-6">
              Sustainable Practices
            </h2>
            <p class="text-lg text-gray-700 mb-6">
              We're committed to sustainability in everything we do. From eco-friendly packaging to responsible sourcing, we take our environmental responsibility seriously.
            </p>
            <p class="text-lg text-gray-700">
              By choosing our products, you're supporting sustainable business practices and helping build a better future.
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
@font-face {
  font-family: 'Pacifico';
  src: url('/assets/fonts/Pacifico/Pacifico-Regular.ttf') format('truetype');
  font-weight: normal;
  font-style: normal;
}

.cursive {
  font-family: 'Pacifico', cursive;
}

.animate-graph-bar {
  @apply scale-y-0;
}

.animate-graph .animate-graph-bar {
  @apply scale-y-100;
}
</style>
