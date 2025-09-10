<script setup lang="ts">
import { Milk, Cog as Cow, ShoppingCart, Star, Users, Phone, Leaf, Award, History } from 'lucide-vue-next';
useHead({
  title: 'Dandy Breeze Creamery – Farm-Fresh Jersey Cow Milk',
  meta: [
    {
      name: 'description',
      content:
        'Pasture-raised Jersey cows, family-owned dairy in Sheridan, IN. Our milk has more protein, calcium, and flavor – bottled fresh on the farm.',
    },
    { property: 'og:site_name', content: 'Dandy Breeze Creamery' },
    { property: 'og:title', content: 'Dandy Breeze Creamery – Farm-Fresh Jersey Cow Milk' },
    { property: 'og:description', content: 'Taste the difference in every bottle. Local, pasture-raised, fresh Jersey cow milk from our family farm.' },
    { property: 'og:url', content: 'https://www.dandybreezedairy.com/' },
    { property: 'og:type', content: 'website' },
    { property: 'og:image', content: 'https://www.dandybreezedairy.com/hero.jpeg' },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: 'Dandy Breeze Creamery – Farm-Fresh Jersey Cow Milk' },
    { name: 'twitter:description', content: 'Farm-fresh milk from pasture-raised Jersey cows in Sheridan, IN.' },
    { name: 'twitter:image', content: 'https://www.dandybreezedairy.com/hero.jpeg' },
  ],
  link: [{ rel: 'canonical', href: 'https://www.dandybreezedairy.com/' }],
});
const scrollToAbout = () => {
  const aboutSection = document.getElementById('about');
  if (aboutSection) {
    const y = aboutSection.getBoundingClientRect().top + window.pageYOffset - 160;
    window.scrollTo({top: y, behavior: 'smooth'});
  }
};
</script>


<template>
    <!-- Hero Section -->
    <div
      class="h-screen bg-cover bg-center relative overflow-hidden pt-16"
      :style="{
         backgroundImage: 'url(\'/hero.jpeg\')',
      }"
    >
      <div class="absolute inset-0 bg-gradient-to-r from-blue-900/80 to-black/50"></div>
      <div class="absolute inset-0 flex items-center">
        <div class="max-w-7xl mx-auto px-4 w-full">
          <div class="max-w-3xl">
            <h1 class="text-7xl md:text-8xl font-bold mb-4 text-white leading-tight animate-fade-in" style="text-shadow: 2px 2px #0040ff;">
              Pure. <br />
              Fresh. <br />
              <span class="text-blue-400">Natural.</span>
            </h1>
            <p class="text-2xl md:text-3xl mb-8 text-blue-100 font-light">
              Premium Jersey milk from our family farm to your table
            </p>
            <div class="flex gap-4">
              <NuxtLink
                to="/order"
                class="bg-blue-600 text-white px-8 py-4 rounded-full text-xl font-bold hover:bg-blue-700 transition-all transform hover:scale-105 inline-block"
              >
                Order Fresh Milk Now
              </NuxtLink>
              <a
                @click.prevent="scrollToAbout"
                href="#about"
                class="bg-white/10 backdrop-blur-md text-white px-8 py-4 rounded-full text-xl border-2 border-white/30 hover:bg-white/20 transition-all inline-block"
              >
                Learn Our Story
              </a>
            </div>
          </div>
        </div>
      </div>
      <div class="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-white to-transparent h-32"></div>
    </div>

    <!-- Stats Banner -->
    <div class="bg-blue-900 text-white py-8 relative">
      <div class="max-w-7xl mx-auto px-4">
        <div class="grid md:grid-cols-4 gap-8 text-center">
          <div>
            <div class="text-4xl font-bold text-blue-400">85+</div>
            <div class="text-sm mt-2">Jersey Cows</div>
          </div>
          <div>
            <div class="text-4xl font-bold text-blue-400">30+</div>
            <div class="text-sm mt-2">Years Experience</div>
          </div>
          <div>
            <div class="text-4xl font-bold text-blue-400">115</div>
            <div class="text-sm mt-2">Year Old Barn</div>
          </div>
          <div>
            <div class="text-4xl font-bold text-blue-400">100%</div>
            <div class="text-sm mt-2">Pasture-based.</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Features Grid -->
    <div class="py-20" id="difference">
      <div class="max-w-7xl mx-auto px-4">
        <div class="grid md:grid-cols-2 gap-8">
          <div class="bg-blue-50 p-12 rounded-3xl relative overflow-hidden">
            <div class="absolute top-0 right-0 w-32 h-32 bg-blue-100 rounded-full -mr-16 -mt-16"></div>
            <Cow class="w-12 h-12 text-blue-600 mb-6" />
            <h3 class="text-3xl font-bold mb-4">Premium Jersey Cows</h3>
            <p class="text-gray-700 text-lg mb-6">
              Our herd of 85 Jersey cows produces milk that's naturally higher in protein, calcium, and phosphorus. These heritage breed cows have been perfecting their milk for six centuries.
            </p>
            <ul class="space-y-3">
              <li class="flex items-center">
                <Star class="w-5 h-5 text-blue-600 mr-2" />
                <span>18% more protein than average milk</span>
              </li>
              <li class="flex items-center">
                <Star class="w-5 h-5 text-blue-600 mr-2" />
                <span>17% more calcium content</span>
              </li>
              <li class="flex items-center">
                <Star class="w-5 h-5 text-blue-600 mr-2" />
                <span>Rich, creamy taste</span>
              </li>
            </ul>
          </div>
          <div class="bg-green-50 p-12 rounded-3xl relative overflow-hidden">
            <div class="absolute top-0 right-0 w-32 h-32 bg-green-100 rounded-full -mr-16 -mt-16"></div>
            <Leaf class="w-12 h-12 text-green-600 mb-6" />
            <h3 class="text-3xl font-bold mb-4">Pasture-Based Farming</h3>
            <p class="text-gray-700 text-lg mb-6">
              Our cows graze year-round on Indiana pastures, enjoying fresh alfalfa in summer and specially preserved wet-wrapped alfalfa in winter, using traditional Irish farming techniques.
            </p>
            <ul class="space-y-3">
              <li class="flex items-center">
                <Star class="w-5 h-5 text-green-600 mr-2" />
                <span>100% pasture-fed cows</span>
              </li>
              <li class="flex items-center">
                <Star class="w-5 h-5 text-green-600 mr-2" />
                <span>Year-round pasture access</span>
              </li>
              <li class="flex items-center">
                <Star class="w-5 h-5 text-green-600 mr-2" />
                <span>Irish-inspired feed preservation</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>

    <!-- Process Section -->
    <div class="py-20 bg-gray-900 text-white">
      <div class="max-w-7xl mx-auto px-4">
        <h2 class="text-4xl md:text-5xl font-bold text-center mb-16">The Dandy Breeze Difference</h2>
        <div class="grid md:grid-cols-3 gap-12">
          <div class="text-center">
            <div class="bg-blue-900 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
              <Milk class="w-12 h-12 text-blue-400" />
            </div>
            <h3 class="text-2xl font-bold mb-4">Never Homogenized</h3>
            <p class="text-gray-400">
              We keep it natural - cream rises to the top! Just shake well before enjoying. Your body will thank you for the natural fat processing.
            </p>
          </div>
          <div class="text-center">
            <div class="bg-blue-900 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
              <Award class="w-12 h-12 text-blue-400" />
            </div>
            <h3 class="text-2xl font-bold mb-4">Gentle Pasteurization</h3>
            <p class="text-gray-400">
              Pasteurized for just 18 seconds to preserve the natural taste while ensuring safety. No over-processing here!
            </p>
          </div>
          <div class="text-center">
            <div class="bg-blue-900 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
              <History class="w-12 h-12 text-blue-400" />
            </div>
            <h3 class="text-2xl font-bold mb-4">Historic Heritage</h3>
            <p class="text-gray-400">
              Operating from our 115-year-old barn, complete with its famous basketball court in the hayloft - a true piece of Indiana history!
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- About Section with Image Grid -->
    <div class="py-20" id="about">
      <div class="max-w-7xl mx-auto px-4">
        <div class="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 class="text-5xl font-bold mb-8">Our Story</h2>
            <p class="text-xl text-gray-600 mb-6">
              The Dandy Breeze is more than just a dairy - it's a 30-year dream realized by Tom and Sally Waitt, Purdue University graduates in Farm and Agricultural Science.
            </p>
            <p class="text-xl text-gray-600 mb-8">
              Since 2017, we've been bringing our farm-fresh, premium Jersey milk directly to Indiana families, continuing a tradition of excellence that spans generations.
            </p>
            <button class="bg-blue-600 text-white px-8 py-4 rounded-full text-xl hover:bg-blue-700 transition-all transform hover:scale-105">
              Read Our Full Story
            </button>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <img
              src="https://images.squarespace-cdn.com/content/v1/59ff5e99914e6b058fdc070b/1598123749582-ICGW1WGMZ7RGHM1FHUBM/IMG_0001.JPG?format=500w"
              alt="Jersey Cow"
              class="rounded-2xl shadow-xl w-full h-48 object-cover"
            />
            <img
              src="https://images.squarespace-cdn.com/content/v1/59ff5e99914e6b058fdc070b/1598123627573-WPOL1NNSTWBYX3H8T3TR/DSC_8335%2B%282%29.jpeg?format=750w"
              alt="Farm View"
              class="rounded-2xl shadow-xl w-full h-48 object-cover"
            />
            <img
              src="https://images.squarespace-cdn.com/content/v1/59ff5e99914e6b058fdc070b/1601650013810-ZDDF4QCE80MEZH7I9F8X/12oz-white.png?format=1000w"
              alt="Milk Bottles"
              class="rounded-2xl shadow-xl w-full h-48 object-cover"
            />
            <img
              src="https://images.squarespace-cdn.com/content/v1/59ff5e99914e6b058fdc070b/1598123475916-6PYY4VJT2RI9EYLIOEMA/DSC_8398%2B%282%29.jpeg"
              alt="Historic Barn"
              class="rounded-2xl shadow-xl w-full h-48 object-cover"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- Testimonials with Modern Design -->
    <div class="py-20 bg-gray-50">
      <div class="max-w-7xl mx-auto px-4">
        <h2 class="text-5xl font-bold text-center mb-16">What Our Customers Say</h2>
        <div class="grid md:grid-cols-3 gap-8">
          <div class="bg-white p-8 rounded-3xl shadow-xl transform hover:-translate-y-2 transition-all">
            <div class="flex items-center mb-6">
              <div class="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <Users class="w-6 h-6 text-blue-600" />
              </div>
              <div class="ml-4">
                <h3 class="font-bold text-lg">Sarah Johnson</h3>
                <p class="text-gray-500">Local Customer</p>
              </div>
            </div>
            <p class="text-gray-600 text-lg">
              "The best milk I've ever tasted! You can really taste the difference of pasture-raised cows. My kids love the cream on top!"
            </p>
          </div>
          <div class="bg-white p-8 rounded-3xl shadow-xl transform hover:-translate-y-2 transition-all">
            <div class="flex items-center mb-6">
              <div class="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <Users class="w-6 h-6 text-blue-600" />
              </div>
              <div class="ml-4">
                <h3 class="font-bold text-lg">Mike Thompson</h3>
                <p class="text-gray-500">Weekly Subscriber</p>
              </div>
            </div>
            <p class="text-gray-600 text-lg">
              "Supporting local farmers while getting premium quality milk - it's a win-win! The Waitt family's dedication shows in every bottle."
            </p>
          </div>
          <div class="bg-white p-8 rounded-3xl shadow-xl transform hover:-translate-y-2 transition-all">
            <div class="flex items-center mb-6">
              <div class="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <Users class="w-6 h-6 text-blue-600" />
              </div>
              <div class="ml-4">
                <h3 class="font-bold text-lg">Emily Davis</h3>
                <p class="text-gray-500">Chef</p>
              </div>
            </div>
            <p class="text-gray-600 text-lg">
              "As a professional chef, I'm particular about ingredients. Dandy Breeze's milk is simply unmatched in quality and taste."
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- CTA Section with Bold Design -->
    <div class="relative py-20 overflow-hidden" id="order">
      <div class="absolute inset-0 bg-blue-600 transform -skew-y-6"></div>
      <div class="relative max-w-7xl mx-auto px-4 text-center">
        <h2 class="text-5xl font-bold text-white mb-8">Ready to Taste the Difference?</h2>
        <p class="text-xl text-blue-100 mb-12 max-w-2xl mx-auto">
          Experience the pure, rich taste of premium Jersey milk fresh from our family farm.
        </p>
        <div class="flex flex-col md:flex-row justify-center gap-6">
          <button class="bg-white text-blue-600 px-8 py-4 rounded-full text-xl font-bold hover:bg-gray-100 transition-all transform hover:scale-105 flex items-center justify-center">
            <ShoppingCart class="w-6 h-6 mr-2" />
            Order Fresh Milk Now
          </button>
          <button class="border-2 border-white text-white px-8 py-4 rounded-full text-xl hover:bg-white hover:text-blue-600 transition-all flex items-center justify-center">
            <Phone class="w-6 h-6 mr-2" />
            Contact Us
          </button>
        </div>
      </div>
    </div>
</template>

