<script setup lang="ts">
import { ArrowRight } from 'lucide-vue-next'

useHead({
  title: 'The Grove — Seasonal Kitchen, Local Farms',
  meta: [
    { name: 'description', content: 'A modern seasonal restaurant sourcing from 22 local farms. Grown nearby, cooked simply, served with care.' }
  ]
})

const imageSection = ref<HTMLElement | null>(null)
const expandProgress = ref(0)

const onScroll = () => {
  if (!imageSection.value || !import.meta.client) return
  const rect = imageSection.value.getBoundingClientRect()
  const scrollable = imageSection.value.offsetHeight - window.innerHeight
  const p = Math.max(0, Math.min(1, -rect.top / scrollable))
  expandProgress.value = p
}

onMounted(() => {
  window.addEventListener('scroll', onScroll, { passive: true })
  nextTick(onScroll)
})

onUnmounted(() => window.removeEventListener('scroll', onScroll))

const wrapperStyle = computed(() => {
  if (!import.meta.client) return {}
  const p = expandProgress.value
  const vw = window.innerWidth
  const vh = window.innerHeight
  const naturalW = Math.min(vw - 32, 1280)
  const naturalH = vw >= 768 ? 500 : 400
  return {
    width: `${naturalW + (vw - naturalW) * p}px`,
    height: `${naturalH + (vh - naturalH) * p}px`,
    borderRadius: `${16 * (1 - p)}px`,
  }
})

const imgStyle = computed(() => ({
  transform: `scale(${1 + expandProgress.value * 0.12})`,
}))
</script>

<template>
  <!-- Hero Section -->
  <div class="relative overflow-hidden bg-brand-green">
    <!-- Background spiral pattern -->
    <div aria-hidden="true" class="absolute inset-0 flex items-center justify-center overflow-hidden">
      <svg
        class="h-full w-full scale-[1.5] rotate-[12deg] text-white/[0.07]"
        fill="currentColor"
        preserveAspectRatio="xMidYMid slice"
        viewBox="0 0 347 325"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M123.148 2.22619C145.949 -2.41595 168.84 1.03553 183.172 15.8453C185.937 18.7027 188.192 21.714 189.987 24.8356C194.057 24.5267 198.128 24.3922 202.192 24.4361C241.275 24.8588 278.606 41.5957 307.727 72.61L309.108 74.0983L309.111 74.1012C372.579 143.355 348.672 231.428 296.858 281.498C296.853 281.502 296.847 281.508 296.842 281.512C273.063 304.424 247.344 317.899 224.047 322.642C201.246 327.284 178.355 323.833 164.023 309.023C161.246 306.153 158.983 303.128 157.184 299.992C153.005 300.316 148.824 300.458 144.65 300.411C104.922 299.959 66.9931 282.648 37.6023 250.609C37.5921 250.598 37.5811 250.587 37.571 250.576C-25.6649 181.197 -1.84641 93.1541 50.3513 43.3551C74.131 20.4433 99.8505 6.96943 123.148 2.22619ZM201.889 52.4342C199.695 52.4105 197.492 52.454 195.281 52.5602C195.254 52.7915 195.228 53.0233 195.198 53.2545C193.564 65.6556 187.684 77.767 180.855 88.5035C167.301 109.815 146.565 130.752 134.459 143.927C133.896 144.569 133.843 145.462 134.397 146.175C134.667 146.39 135.033 146.55 135.44 146.587C135.875 146.625 136.18 146.516 136.415 146.341L136.452 146.314C159.114 129.578 181.719 113.668 203.325 105.88C214.37 101.898 225.858 99.756 237.484 101.048C248.927 102.321 259.664 106.83 269.539 114.774L270.491 115.554L270.548 115.601C299.819 140.206 312.65 199.485 258.96 251.374L258.95 251.383C237.736 271.845 214.233 285.918 189.995 293.575C196.226 296.476 205.717 297.799 218.461 295.205C235.729 291.689 256.809 281.198 277.4 261.363C321.788 218.47 338.694 147.824 288.468 93.0192C264.017 66.3605 233.324 52.7741 201.889 52.4342ZM157.058 31.2272C150.825 28.3718 141.382 27.0878 128.734 29.6627C111.462 33.1792 90.3753 43.6745 69.779 63.5191C69.7609 63.5366 69.7425 63.5536 69.7243 63.5709C25.1188 106.088 8.16058 176.707 58.2351 231.681L59.3904 232.925C83.737 258.855 114.008 272.06 144.968 272.413C147.275 272.439 149.592 272.391 151.917 272.274C151.943 272.054 151.968 271.833 151.997 271.613C153.631 259.212 159.511 247.1 166.34 236.364C179.897 215.047 200.638 194.104 212.743 180.929C213.297 180.289 213.348 179.403 212.798 178.693C212.528 178.478 212.161 178.318 211.754 178.282C211.319 178.243 211.014 178.353 210.78 178.527C210.768 178.536 210.755 178.545 210.743 178.554C188.08 195.291 165.474 211.199 143.869 218.988C132.823 222.97 121.335 225.111 109.71 223.819C97.8981 222.506 86.838 217.742 76.7029 209.313C47.1276 184.813 34.623 125.34 87.8767 73.526C87.8912 73.5119 87.9061 73.498 87.9206 73.484C109.19 52.9687 132.76 38.8749 157.058 31.2272ZM165.221 58.0152C145.402 64.2935 125.669 75.9764 107.359 93.6373C65.1376 134.754 78.9361 174.379 94.2185 187.459L94.5798 187.763L94.6071 187.786C100.829 192.961 106.815 195.324 112.803 195.99C118.978 196.676 126.045 195.649 134.373 192.647C150.444 186.853 168.519 174.78 189.807 159.194L194.109 156.03C206.111 147.134 222.248 148.981 232.259 158.55L232.732 159.012L233.003 159.291C243.639 170.535 243.984 188.007 233.59 199.625C233.55 199.669 233.509 199.714 233.468 199.758C220.131 214.285 201.839 232.722 189.966 251.39C186.419 256.966 183.762 262.101 182.017 266.728C201.715 260.427 221.316 248.781 239.511 231.23C282.301 189.868 267.981 150.066 252.567 137.066C246.352 131.902 240.372 129.543 234.39 128.878C228.216 128.191 221.149 129.218 212.821 132.22C195.679 138.4 176.257 151.725 153.086 168.838L153.085 168.837C140.892 177.874 124.433 175.825 114.463 165.855C114.371 165.763 114.28 165.671 114.191 165.577C103.555 154.332 103.21 136.861 113.604 125.243L113.725 125.109C127.062 110.583 145.355 92.1456 157.228 73.4772C160.806 67.8519 163.478 62.6746 165.221 58.0152Z" />
      </svg>
    </div>

    <div class="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-20 md:pt-32 md:pb-28 text-center">
      <h1 class="display-heading text-6xl sm:text-7xl md:text-8xl lg:text-[128px] text-white mb-6">
        Cooked with love. <br> Shared with everyone.
      </h1>
      <p class="text-lg md:text-xl text-white/70 max-w-2xl mx-auto mb-10">
        At The Grove, every plate tells a story of the season. We source from 22 local farms, cook with restraint, and believe the best meals are the ones you linger over.
      </p>
      <div class="flex flex-col sm:flex-row gap-4 justify-center items-center">
        <NuxtLink
          to="/order"
          class="bg-brand-green-light text-brand-dark px-8 py-4 rounded-lg text-lg font-medium hover:bg-brand-green-light/90 transition-all inline-flex items-center gap-2"
        >
          View This Week's Menu
          <ArrowRight class="w-5 h-5" />
        </NuxtLink>
        <p class="text-sm text-white/50">
          Feeding over 500 happy guests every week
        </p>
      </div>
    </div>
  </div>

  <!-- Dining Experience Section heading -->
  <div class="bg-brand-oatmeal pt-20 pb-12 md:pt-28 md:pb-12">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="text-center">
        <p class="section-label text-brand-dark/50 mb-3">
          Dining Experience
        </p>
        <h2 class="section-heading text-4xl md:text-5xl lg:text-6xl text-brand-dark mb-6">
          A meal worth coming back for
        </h2>
        <p class="text-lg text-brand-dark/60 max-w-3xl mx-auto">
          From the first bite to the last sip, we design every detail with intention. Thoughtful plating, seasonal ingredients, and a space that invites you to slow down and stay a while.
        </p>
      </div>
    </div>
  </div>

  <!-- Scroll-driven photo expansion -->
  <div ref="imageSection" class="relative bg-brand-oatmeal" style="height: 200vh">
    <div class="sticky top-0 h-screen flex items-center justify-center overflow-hidden bg-brand-oatmeal">
      <div class="overflow-hidden" :style="wrapperStyle">
        <img
          src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200&q=80"
          alt="The Grove dining room"
          class="w-full h-full object-cover"
          :style="imgStyle"
        >
      </div>
    </div>
  </div>

  <!-- Dining Experience features grid -->
  <div class="bg-brand-oatmeal pt-12 pb-20 md:pb-28">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="grid md:grid-cols-3 gap-8">
        <div class="bg-white/50 border border-brand-dark/5 p-8 rounded-2xl">
          <h3 class="feature-heading text-brand-dark mb-3">
            Atmosphere
          </h3>
          <p class="text-brand-dark/60">
            Warm timber, natural light, and a hum of good conversation. A space designed to make an ordinary Tuesday feel like something worth celebrating.
          </p>
        </div>
        <div class="bg-white/50 border border-brand-dark/5 p-8 rounded-2xl">
          <h3 class="feature-heading text-brand-dark mb-3">
            Seasonal Menu
          </h3>
          <p class="text-brand-dark/60 mb-3">
            Our menu changes with what's growing. Every dish is a response to the season — never the same twice, always worth trying.
          </p>
          <NuxtLink
            to="/features"
            class="text-brand-orange text-sm font-medium hover:underline inline-flex items-center gap-1"
          >See the experience <ArrowRight class="w-3 h-3" /></NuxtLink>
        </div>
        <div class="bg-white/50 border border-brand-dark/5 p-8 rounded-2xl">
          <h3 class="feature-heading text-brand-dark mb-3">
            Zero Waste Kitchen
          </h3>
          <p class="text-brand-dark/60">
            We cook root-to-leaf and nose-to-tail. Offcuts become broths, trimmings become sauces. Nothing leaves the kitchen without purpose.
          </p>
        </div>
      </div>
    </div>
  </div>

  <!-- Testimonial 1 -->
  <div class="bg-[#e8ddd0] py-16">
    <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex flex-col md:flex-row items-center gap-8">
        <img
          src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&q=80"
          alt="Marcus"
          class="w-20 h-20 rounded-full object-cover flex-shrink-0"
        >
        <div>
          <p class="text-lg md:text-xl text-brand-dark/80 italic mb-4">
            "The Grove is the only restaurant where I asked to meet the farmer — and they pointed me to a chalkboard listing every supplier by name. That transparency alone earned my loyalty."
          </p>
          <div>
            <p class="font-bold text-brand-dark">
              Marcus Lin
            </p>
            <p class="text-sm text-brand-dark/50">
              Regular guest
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- From the Garden Section (green bg) -->
  <div class="bg-brand-green py-20 md:py-28">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="text-center mb-16">
        <p class="section-label text-brand-green-light/70 mb-3">
          From the Garden
        </p>
        <h2 class="section-heading text-4xl md:text-5xl lg:text-6xl text-brand-green-light mb-6">
          Every dish starts at the farm
        </h2>
        <p class="text-lg text-white/70 max-w-3xl mx-auto">
          We work closely with our farming partners to understand what's growing, what's thriving, and what's about to peak. Our menu follows nature's pace — not the other way around.
        </p>
      </div>

      <div class="grid md:grid-cols-3 gap-8">
        <div class="bg-white/10 border border-white/10 p-8 rounded-2xl">
          <h3 class="feature-heading text-brand-green-light mb-3">
            22 Local Partners
          </h3>
          <p class="text-white/70 mb-3">
            Within 80 miles of our kitchen. We know every farmer by name and visit their land before putting anything on our menu.
          </p>
          <NuxtLink
            to="/about"
            class="text-brand-green-light text-sm font-medium hover:underline inline-flex items-center gap-1"
          >Meet the team <ArrowRight class="w-3 h-3" /></NuxtLink>
        </div>
        <div class="bg-white/10 border border-white/10 p-8 rounded-2xl">
          <h3 class="feature-heading text-brand-green-light mb-3">
            Seasonal Rotation
          </h3>
          <p class="text-white/70 mb-3">
            The menu shifts every four to six weeks as harvests change. Subscribe to our weekly update and never miss what's new.
          </p>
          <NuxtLink
            to="/features"
            class="text-brand-green-light text-sm font-medium hover:underline inline-flex items-center gap-1"
          >See the experience <ArrowRight class="w-3 h-3" /></NuxtLink>
        </div>
        <div class="bg-white/10 border border-white/10 p-8 rounded-2xl">
          <h3 class="feature-heading text-brand-green-light mb-3">
            Responsible Kitchen
          </h3>
          <p class="text-white/70 mb-3">
            Compostable packaging, electric delivery fleet, energy-efficient kitchen. We try to leave the land a little better than we found it.
          </p>
          <NuxtLink
            to="/features"
            class="text-brand-green-light text-sm font-medium hover:underline inline-flex items-center gap-1"
          >Our promise <ArrowRight class="w-3 h-3" /></NuxtLink>
        </div>
      </div>
    </div>
  </div>

  <!-- Testimonial 2 -->
  <div class="bg-[#e8ddd0] py-16">
    <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex flex-col md:flex-row items-center gap-8">
        <img
          src="https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&q=80"
          alt="Sophie"
          class="w-20 h-20 rounded-full object-cover flex-shrink-0"
        >
        <div>
          <p class="text-lg md:text-xl text-brand-dark/80 italic mb-4">
            "I've been bringing clients here for two years. The food is consistently stunning and the team always makes guests feel genuinely welcome — not just like a table to be turned."
          </p>
          <div>
            <p class="font-bold text-brand-dark">
              Sophie Nakamura
            </p>
            <p class="text-sm text-brand-dark/50">
              Events director
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- From Our Kitchen Section (oatmeal bg) -->
  <div class="bg-brand-oatmeal py-20 md:py-28">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="text-center mb-16">
        <p class="section-label text-brand-dark/50 mb-3">
          From Our Kitchen
        </p>
        <h2 class="section-heading text-4xl md:text-5xl lg:text-6xl text-brand-dark mb-6">
          Simple, done exceptionally well
        </h2>
        <p class="text-lg text-brand-dark/60 max-w-3xl mx-auto">
          We don't chase trends. We take great ingredients, apply just enough heat and skill, and let them speak for themselves. Three things define everything we cook.
        </p>
      </div>

      <div class="grid md:grid-cols-3 gap-8">
        <div class="bg-white/50 border border-brand-dark/5 p-8 rounded-2xl">
          <h3 class="feature-heading text-brand-dark mb-3">
            The Wood Oven
          </h3>
          <p class="text-brand-dark/60 mb-3">
            Our 900°C stone oven is the heart of the kitchen. Flatbreads, roasted mains, charred vegetables — fire transforms everything it touches.
          </p>
          <NuxtLink
            to="/features"
            class="text-brand-orange text-sm font-medium hover:underline inline-flex items-center gap-1"
          >See the menu <ArrowRight class="w-3 h-3" /></NuxtLink>
        </div>
        <div class="bg-white/50 border border-brand-dark/5 p-8 rounded-2xl">
          <h3 class="feature-heading text-brand-dark mb-3">
            Daily Specials
          </h3>
          <p class="text-brand-dark/60 mb-3">
            Every morning our chef writes a handful of dishes based on what just arrived from the farms. Limited quantities. Worth asking about.
          </p>
          <NuxtLink
            to="/order"
            class="text-brand-orange text-sm font-medium hover:underline inline-flex items-center gap-1"
          >Order now <ArrowRight class="w-3 h-3" /></NuxtLink>
        </div>
        <div class="bg-white/50 border border-brand-dark/5 p-8 rounded-2xl">
          <h3 class="feature-heading text-brand-dark mb-3">
            Natural Wines
          </h3>
          <p class="text-brand-dark/60 mb-3">
            A carefully chosen list of low-intervention wines sourced from small producers. Nothing overly complicated — just honest bottles that pair well with honest food.
          </p>
        </div>
      </div>
    </div>
  </div>

  <!-- CTA Section -->
  <div class="relative bg-brand-pink py-20 md:py-28 overflow-hidden">
    <!-- Background spiral pattern -->
    <div aria-hidden="true" class="absolute inset-0 flex items-center justify-center overflow-hidden">
      <svg
        class="h-full w-full scale-[1.4] -rotate-[10deg] text-brand-dark/[0.05]"
        fill="currentColor"
        preserveAspectRatio="xMidYMid slice"
        viewBox="0 0 347 325"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M123.148 2.22619C145.949 -2.41595 168.84 1.03553 183.172 15.8453C185.937 18.7027 188.192 21.714 189.987 24.8356C194.057 24.5267 198.128 24.3922 202.192 24.4361C241.275 24.8588 278.606 41.5957 307.727 72.61L309.108 74.0983L309.111 74.1012C372.579 143.355 348.672 231.428 296.858 281.498C296.853 281.502 296.847 281.508 296.842 281.512C273.063 304.424 247.344 317.899 224.047 322.642C201.246 327.284 178.355 323.833 164.023 309.023C161.246 306.153 158.983 303.128 157.184 299.992C153.005 300.316 148.824 300.458 144.65 300.411C104.922 299.959 66.9931 282.648 37.6023 250.609C37.5921 250.598 37.5811 250.587 37.571 250.576C-25.6649 181.197 -1.84641 93.1541 50.3513 43.3551C74.131 20.4433 99.8505 6.96943 123.148 2.22619ZM201.889 52.4342C199.695 52.4105 197.492 52.454 195.281 52.5602C195.254 52.7915 195.228 53.0233 195.198 53.2545C193.564 65.6556 187.684 77.767 180.855 88.5035C167.301 109.815 146.565 130.752 134.459 143.927C133.896 144.569 133.843 145.462 134.397 146.175C134.667 146.39 135.033 146.55 135.44 146.587C135.875 146.625 136.18 146.516 136.415 146.341L136.452 146.314C159.114 129.578 181.719 113.668 203.325 105.88C214.37 101.898 225.858 99.756 237.484 101.048C248.927 102.321 259.664 106.83 269.539 114.774L270.491 115.554L270.548 115.601C299.819 140.206 312.65 199.485 258.96 251.374L258.95 251.383C237.736 271.845 214.233 285.918 189.995 293.575C196.226 296.476 205.717 297.799 218.461 295.205C235.729 291.689 256.809 281.198 277.4 261.363C321.788 218.47 338.694 147.824 288.468 93.0192C264.017 66.3605 233.324 52.7741 201.889 52.4342ZM157.058 31.2272C150.825 28.3718 141.382 27.0878 128.734 29.6627C111.462 33.1792 90.3753 43.6745 69.779 63.5191C69.7609 63.5366 69.7425 63.5536 69.7243 63.5709C25.1188 106.088 8.16058 176.707 58.2351 231.681L59.3904 232.925C83.737 258.855 114.008 272.06 144.968 272.413C147.275 272.439 149.592 272.391 151.917 272.274C151.943 272.054 151.968 271.833 151.997 271.613C153.631 259.212 159.511 247.1 166.34 236.364C179.897 215.047 200.638 194.104 212.743 180.929C213.297 180.289 213.348 179.403 212.798 178.693C212.528 178.478 212.161 178.318 211.754 178.282C211.319 178.243 211.014 178.353 210.78 178.527C210.768 178.536 210.755 178.545 210.743 178.554C188.08 195.291 165.474 211.199 143.869 218.988C132.823 222.97 121.335 225.111 109.71 223.819C97.8981 222.506 86.838 217.742 76.7029 209.313C47.1276 184.813 34.623 125.34 87.8767 73.526C87.8912 73.5119 87.9061 73.498 87.9206 73.484C109.19 52.9687 132.76 38.8749 157.058 31.2272ZM165.221 58.0152C145.402 64.2935 125.669 75.9764 107.359 93.6373C65.1376 134.754 78.9361 174.379 94.2185 187.459L94.5798 187.763L94.6071 187.786C100.829 192.961 106.815 195.324 112.803 195.99C118.978 196.676 126.045 195.649 134.373 192.647C150.444 186.853 168.519 174.78 189.807 159.194L194.109 156.03C206.111 147.134 222.248 148.981 232.259 158.55L232.732 159.012L233.003 159.291C243.639 170.535 243.984 188.007 233.59 199.625C233.55 199.669 233.509 199.714 233.468 199.758C220.131 214.285 201.839 232.722 189.966 251.39C186.419 256.966 183.762 262.101 182.017 266.728C201.715 260.427 221.316 248.781 239.511 231.23C282.301 189.868 267.981 150.066 252.567 137.066C246.352 131.902 240.372 129.543 234.39 128.878C228.216 128.191 221.149 129.218 212.821 132.22C195.679 138.4 176.257 151.725 153.086 168.838L153.085 168.837C140.892 177.874 124.433 175.825 114.463 165.855C114.371 165.763 114.28 165.671 114.191 165.577C103.555 154.332 103.21 136.861 113.604 125.243L113.725 125.109C127.062 110.583 145.355 92.1456 157.228 73.4772C160.806 67.8519 163.478 62.6746 165.221 58.0152Z" />
      </svg>
    </div>
    <div class="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
      <!-- Decorative leaf icon -->
      <div class="flex justify-center mb-8">
        <svg
          class="w-[150px] md:w-[200px] text-brand-orange"
          fill="currentColor"
          viewBox="0 0 347 325"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M123.148 2.22619C145.949-2.41595 168.84 1.03553 183.172 15.8453C185.937 18.7027 188.192 21.714 189.987 24.8356C194.057 24.5267 198.128 24.3922 202.192 24.4361C241.275 24.8588 278.606 41.5957 307.727 72.61L309.108 74.0983L309.111 74.1012C372.579 143.355 348.672 231.428 296.858 281.498C296.853 281.502 296.847 281.508 296.842 281.512C273.063 304.424 247.344 317.899 224.047 322.642C201.246 327.284 178.355 323.833 164.023 309.023C161.246 306.153 158.983 303.128 157.184 299.992C153.005 300.316 148.824 300.458 144.65 300.411C104.922 299.959 66.9931 282.648 37.6023 250.609C37.5921 250.598 37.5811 250.587 37.571 250.576C-25.6649 181.197-1.84641 93.1541 50.3513 43.3551C74.131 20.4433 99.8505 6.96943 123.148 2.22619Z" />
        </svg>
      </div>

      <h2 class="section-heading text-4xl md:text-5xl lg:text-6xl text-brand-dark mb-8">
        Your next great meal is just around the corner
      </h2>
      <div class="flex flex-col items-center gap-4">
        <NuxtLink
          to="/order"
          class="bg-brand-orange text-white px-8 py-4 rounded-lg text-lg font-medium hover:bg-secondary-dark transition-all inline-flex items-center gap-2"
        >
          View This Week's Menu
        </NuxtLink>
        <p class="text-sm text-brand-dark/50">
          Order ahead or walk in — no booking fee, ever
        </p>
      </div>
    </div>
  </div>
</template>
