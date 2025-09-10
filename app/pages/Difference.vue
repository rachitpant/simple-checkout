<script setup lang="ts">
import { Milk, Star, Award, Leaf } from 'lucide-vue-next';
import { onMounted, ref } from 'vue';

const graphRef = ref<HTMLElement | null>(null);
useHead({
  title: 'The Dandy Breeze Difference — Better Milk from Jersey Cows',
  meta: [
    {
      name: 'description',
      content:
        'Higher protein, more calcium, richer flavor. Discover why milk from pasture-raised Jersey cows at Dandy Breeze Creamery is different.',
    },
    { property: 'og:site_name', content: 'Dandy Breeze Creamery' },
    { property: 'og:title', content: 'The Dandy Breeze Difference — Better Milk from Jersey Cows' },
    { property: 'og:description', content: 'Non-homogenized, pasture-raised, nutrient-rich milk from Jersey cows. Taste the difference in every bottle.' },
    { property: 'og:url', content: 'https://www.dandybreezedairy.com/difference' },
    { property: 'og:type', content: 'website' },
    { property: 'og:image', content: 'https://www.dandybreezedairy.com/difference.jpg' },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: 'The Dandy Breeze Difference — Better Milk from Jersey Cows' },
    { name: 'twitter:description', content: 'Learn why milk from Jersey cows is richer, healthier, and better tasting. The Dandy Breeze difference starts on the farm.' },
    { name: 'twitter:image', content: 'https://www.dandybreezedairy.com/difference.jpg' },
  ],
  link: [{ rel: 'canonical', href: 'https://www.dandybreezedairy.com/difference' }],
})
onMounted(() => {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate-graph');
        }
      });
    },
    { threshold: 0.2 }
  );

  if (graphRef.value) {
    observer.observe(graphRef.value);
  }
});
</script>


<template>
  <div class="pt-40 pb-20">
    <div class="max-w-7xl mx-auto px-4">
      <!-- Hero Section -->
      <div class="text-center mb-16">
        <h1 class="text-5xl font-bold mb-6">The Jersey Difference</h1>
        <p class="text-xl text-gray-600 max-w-3xl mx-auto">
          Our Jersey cows produce milk that's naturally richer in nutrients, creamier in texture, and more flavorful than standard milk. Here's what makes our milk special.
        </p>
      </div>

      <!-- Key Features -->
      <div class="grid md:grid-cols-3 gap-8 mb-20">
        <div class="bg-blue-50 p-8 rounded-3xl">
          <Milk class="w-12 h-12 text-blue-600 mb-6" />
          <h3 class="text-2xl font-bold mb-4">Premium Milk Quality</h3>
          <ul class="space-y-4">
            <li class="flex items-start">
              <Star class="w-5 h-5 text-blue-600 mr-2 mt-1 flex-shrink-0" />
              <span>18% more protein than standard milk</span>
            </li>
            <li class="flex items-start">
              <Star class="w-5 h-5 text-blue-600 mr-2 mt-1 flex-shrink-0" />
              <span>17% higher calcium content</span>
            </li>
            <li class="flex items-start">
              <Star class="w-5 h-5 text-blue-600 mr-2 mt-1 flex-shrink-0" />
              <span>Higher butterfat content for richer taste</span>
            </li>
          </ul>
        </div>

        <div class="bg-green-50 p-8 rounded-3xl">
          <Leaf class="w-12 h-12 text-green-600 mb-6" />
          <h3 class="text-2xl font-bold mb-4">Natural Processing</h3>
          <ul class="space-y-4">
            <li class="flex items-start">
              <Star class="w-5 h-5 text-green-600 mr-2 mt-1 flex-shrink-0" />
              <span>Never homogenized - cream rises naturally</span>
            </li>
            <li class="flex items-start">
              <Star class="w-5 h-5 text-green-600 mr-2 mt-1 flex-shrink-0" />
              <span>Gentle pasteurization preserves nutrients</span>
            </li>
            <li class="flex items-start">
              <Star class="w-5 h-5 text-green-600 mr-2 mt-1 flex-shrink-0" />
              <span>No additives or preservatives</span>
            </li>
          </ul>
        </div>

        <div class="bg-yellow-50 p-8 rounded-3xl">
          <Award class="w-12 h-12 text-yellow-600 mb-6" />
          <h3 class="text-2xl font-bold mb-4">Heritage Breed</h3>
          <ul class="space-y-4">
            <li class="flex items-start">
              <Star class="w-5 h-5 text-yellow-600 mr-2 mt-1 flex-shrink-0" />
              <span>Pure Jersey breed genetics</span>
            </li>
            <li class="flex items-start">
              <Star class="w-5 h-5 text-yellow-600 mr-2 mt-1 flex-shrink-0" />
              <span>Six centuries of breeding excellence</span>
            </li>
            <li class="flex items-start">
              <Star class="w-5 h-5 text-yellow-600 mr-2 mt-1 flex-shrink-0" />
              <span>Known for superior milk quality</span>
            </li>
          </ul>
        </div>
      </div>

      <!-- Nutritional Comparison Graph -->
      <div class="mb-20 bg-gray-50 rounded-3xl">
        <h2 class="text-3xl font-bold mb-8 pt-8 text-center">Nutritional Comparison</h2>
        <div class="mx-auto">
          <div ref="graphRef" class="relative bg-white p-8 rounded-b-2xl shadow-lg group">
            <!-- Graph Container -->
            <div class="grid md:grid-cols-2 gap-8">
              <!-- Bar Graph -->
              <!-- Bar Graph -->
              <div class="space-y-6">
                <div class="relative h-64 flex items-end">
                  <!-- Grid Lines -->
                  <div class="absolute inset-0 flex flex-col justify-between">
                    <div class="border-b border-gray-200"></div>
                    <div class="border-b border-gray-200"></div>
                    <div class="border-b border-gray-200"></div>
                    <div class="border-b border-gray-200"></div>
                    <div class="border-b border-gray-200"></div>
                  </div>

                  <!-- Y-axis Labels -->
                  <div class="absolute -left-18 inset-y-0 flex flex-col justify-between text-sm text-gray-600">
                    <span>5x</span>
                    <span>4x</span>
                    <span>3x</span>
                    <span>2x</span>
                    <span>1x</span>
                  </div>

                  <!-- Bars -->
                  <div class="flex justify-around w-full relative z-10 items-end">
                    <div class="w-24 flex flex-col items-center">
                      <div class="h-20 w-full relative">
                        <div class="absolute bottom-0 left-0 right-0 bg-[#003366] transform origin-bottom scale-y-0 transition-transform duration-1000 animate-graph-bar" style="height: 100%;">
                          <div class="bg-white text-[#003366] font-bold py-2 px-4 rounded-lg shadow absolute -top-12 left-1/2 -translate-x-1/2">
                            2X MORE
                          </div>
                        </div>
                      </div>

                    </div>

                    <div class="w-24 flex flex-col items-center">
                      <div class="h-60 w-full relative">
                        <div class="absolute bottom-0 left-0 right-0 bg-blue-400 transform origin-bottom scale-y-0 transition-transform duration-1000 delay-300 animate-graph-bar" style="height: 100%;">
                          <div class="bg-white text-blue-400 font-bold py-2 px-4 rounded-lg shadow absolute -top-12 left-1/2 -translate-x-1/2">
                            5X MORE
                          </div>
                        </div>
                      </div>

                    </div>

                  </div>

                </div>
                <div class="flex justify-around w-full relative z-10 items-end">
                  <span class="mt-2 font-bold text-gray-700">OMEGA-3<br/>FATS**</span>
                  <span class="mt-2 font-bold text-gray-700">CLA</span>
                </div>
              </div>

              <!-- Nutrient List -->
              <div class="flex flex-col justify-center mt-8 md:mt-0">
                <h3 class="text-2xl font-bold mb-6">MORE</h3>
                <ul class="space-y-4 cursive">
                  <li class="text-blue-400 text-xl">FATTY ACIDS</li>
                  <li class="text-blue-400 text-xl">VITAMIN E</li>
                  <li class="text-blue-400 text-xl">SELENIUM</li>
                  <li class="text-blue-400 text-xl">BETA-CAROTENE**</li>
                </ul>
                <div class="mt-8 text-sm text-gray-600">
                  <p>* Source: National Dairy Herd Information Association (NDHIA) Annual Report, January 2015.</p>
                  <p class="mt-2">**Pasture-Raised Jerseys are higher in ALA, an omega-3 fat that reduces inflammation in the body and has been tied to a lower risk of heart disease, stroke and type 2 diabetes.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Detailed Sections -->
      <div class="space-y-20">
        <div class="grid md:grid-cols-2 gap-12 items-center">
          <img
            src="/difference.jpg"
            alt="Jersey Cow"
            class="rounded-3xl shadow-xl"
          />
          <div>
            <h2 class="text-3xl font-bold mb-6">Why Jersey Cows?</h2>
            <p class="text-lg text-gray-700 mb-6">
              Jersey cows are renowned worldwide for producing the highest quality milk of any dairy breed. Their milk contains significantly higher levels of protein, calcium, and butterfat compared to other breeds, resulting in a naturally creamier and more nutritious product.
            </p>
            <p class="text-lg text-gray-700">
              Our herd of 85+ Jersey cows enjoys year-round pasture access, ensuring they produce the best possible milk while living happy, healthy lives.
            </p>
          </div>
        </div>

        <div class="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 class="text-3xl font-bold mb-6">Natural Processing</h2>
            <p class="text-lg text-gray-700 mb-6">
              We believe in minimal processing to preserve the natural goodness of our milk. Unlike mass-produced milk, we never homogenize our products, allowing the cream to rise naturally to the top - just like nature intended.
            </p>
            <p class="text-lg text-gray-700">
              Our gentle pasteurization process heats the milk for just 18 seconds, ensuring safety while maintaining the milk's natural flavor and nutritional benefits.
            </p>
          </div>
          <img
            src="https://images.squarespace-cdn.com/content/v1/59ff5e99914e6b058fdc070b/1601650013810-ZDDF4QCE80MEZH7I9F8X/12oz-white.png"
            alt="Milk Bottles"
            class="rounded-3xl shadow-xl"
          />
        </div>

        <div class="grid md:grid-cols-2 gap-12 items-center">
          <img
            src="https://images.squarespace-cdn.com/content/v1/59ff5e99914e6b058fdc070b/1598123627573-WPOL1NNSTWBYX3H8T3TR/DSC_8335%2B%282%29.jpeg"
            alt="Farm View"
            class="rounded-3xl shadow-xl"
          />
          <div>
            <h2 class="text-3xl font-bold mb-6">Pasture-Based Farming</h2>
            <p class="text-lg text-gray-700 mb-6">
              Our cows graze on lush Indiana pastures from spring through fall. Following traditional Irish farming practices, in summer, they enjoy fresh alfalfa, while in winter, they feed on specially preserved wet-wrapped alfalfa that maintains its nutritional value.
            </p>
            <p class="text-lg text-gray-700">
              This natural, pasture-based diet ensures our cows produce milk that's rich in beneficial nutrients and has a superior taste profile.
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.animate-graph-bar {
  @apply scale-y-0;
}

.animate-graph .animate-graph-bar {
  @apply scale-y-100;
}
@font-face {
  font-family: 'Pacifico';
  src: url('/assets/fonts/Pacifico/Pacifico-Regular.ttf') format('truetype');
  font-weight: normal;
  font-style: normal;
}
.cursive {
  font-family: 'Pacifico', sans-serif;
}
</style>