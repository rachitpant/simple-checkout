<script setup lang="ts">
useHead({
  title: 'Our Story — Neon Stack',
  meta: [
    { name: 'description', content: 'The story behind Neon Stack — late-night smash burgers on SE Division in Portland, Oregon.' }
  ]
})

const { heroLoaded, heroContentLoaded, sectionClass } = useScrollReveal()

const milestones = [
  { year: '2022', title: 'The window opens', desc: "Sam opens a to-go window on Division Street with one flat-top, one sauce recipe, and no plan to expand. Sells out in 3 hours on day one." },
  { year: '2023', title: 'Bard Ranch joins', desc: "Bard Family Farms in Silverton agrees to supply beef daily. First restaurant partnership for the fourth-generation cattle ranch." },
  { year: '2023', title: '14 seats added', desc: "We knocked out a wall, added a counter, and called it a dining room. Line got longer anyway." },
  { year: '2024', title: 'Online ordering', desc: "Built our own pickup ordering system so you don't have to wait in line if you don't want to. The line is still there for walk-ins." },
]
</script>

<template>
  <div>
    <!-- Hero -->
    <section
      class="px-4 sm:px-6 pt-[72px] transition-all duration-700 ease-out"
      :class="heroLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-[0.97]'"
    >
      <div class="max-w-[1272px] mx-auto">
        <div class="relative bg-[#0a0a0a] rounded-[32px] sm:rounded-[48px] overflow-hidden min-h-[480px] lg:min-h-[560px]">
          <img
            src="https://images.unsplash.com/photo-1590947132387-155cc02f3212?w=1400&q=80"
            alt="Neon Stack kitchen"
            class="absolute inset-0 w-full h-full object-cover opacity-60"
          >
          <div class="absolute top-0 left-0 right-0 h-1 bg-[#ff5c00]" />
          <div class="relative z-[2] flex flex-col h-full min-h-[480px] lg:min-h-[560px] p-8 sm:p-12 lg:p-16 justify-end">
            <div
              class="inline-flex items-center bg-[#ff5c00]/20 border border-[#ff5c00]/40 text-[#ff8040] text-xs font-bold uppercase tracking-widest px-4 py-1.5 rounded-full mb-6 w-fit transition-all duration-700 ease-out"
              :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'"
              style="transition-delay: 100ms"
            >
              SE Portland, Oregon
            </div>
            <h1
              class="text-white text-4xl sm:text-5xl lg:text-[64px] font-bold leading-[1.05] tracking-[-1px] mb-6 max-w-2xl transition-all duration-700 ease-out"
              :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'"
              style="transition-delay: 200ms"
            >
              A burger built to shut you up
            </h1>
            <p
              class="text-white/70 text-base sm:text-lg max-w-lg transition-all duration-700 ease-out"
              :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'"
              style="transition-delay: 400ms"
            >
              We opened Neon Stack because Portland needed a smash burger that actually tasted like something. That's it. That's the whole story.
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- Quote -->
    <section
      class="section-animate py-20"
      :class="sectionClass(0)"
      data-section="0"
    >
      <div class="max-w-[1272px] mx-auto px-4 sm:px-6">
        <div class="max-w-3xl mx-auto border-l-4 border-[#ff5c00] pl-10">
          <p class="text-[#0a0a0a] text-2xl sm:text-3xl lg:text-[36px] font-bold leading-[1.3] tracking-[-0.48px] mb-6">
            "I've worked in fine dining for eight years. I got tired of food that tastes like effort. A smash burger should taste like joy. So I quit and opened this."
          </p>
          <p class="text-[#888] text-sm font-semibold uppercase tracking-widest">
            — Sam Okafor, Founder
          </p>
        </div>
      </div>
    </section>

    <!-- Story + image -->
    <section
      class="section-animate py-20"
      :class="sectionClass(1)"
      data-section="1"
    >
      <div class="max-w-[1272px] mx-auto px-4 sm:px-6">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <p class="text-[#ff5c00] text-xs font-bold uppercase tracking-widest mb-4">
              The beginning
            </p>
            <h2 class="text-[#0a0a0a] text-3xl sm:text-[40px] font-bold leading-tight tracking-[-0.48px] mb-6">
              Opened in a 400 sq ft space. Still there.
            </h2>
            <p class="text-[#444] text-base leading-relaxed mb-4">
              Sam Okafor spent eight years in fine dining — Portland, New York, Copenhagen. He came back to SE Portland in 2022, rented the smallest commercial kitchen on Division Street, and started serving smash burgers out of a to-go window.
            </p>
            <p class="text-[#444] text-base leading-relaxed mb-4">
              There were no tables. No seating. Just a flat-top, a hood, and a line that wrapped around the block on opening night.
            </p>
            <p class="text-[#444] text-base leading-relaxed">
              We added 14 seats in 2023. The line is still there.
            </p>
          </div>
          <div class="bg-[#0a0a0a] rounded-[32px] overflow-hidden aspect-[4/3]">
            <img
              src="https://images.unsplash.com/photo-1600891964599-f61ba0e24092?w=800&q=80"
              alt="Neon Stack kitchen"
              class="w-full h-full object-cover opacity-80"
            >
          </div>
        </div>
      </div>
    </section>

    <!-- Timeline -->
    <section
      class="section-animate py-20"
      :class="sectionClass(2)"
      data-section="2"
    >
      <div class="max-w-[1272px] mx-auto px-4 sm:px-6">
        <div class="bg-[#0a0a0a] rounded-[32px] p-8 sm:p-12 lg:p-16">
          <p class="text-[#ff5c00] text-xs font-bold uppercase tracking-widest mb-4">
            The story
          </p>
          <h2 class="text-white text-3xl sm:text-[40px] font-bold leading-tight tracking-[-0.48px] mb-12">
            How we got here
          </h2>

          <div class="max-w-2xl space-y-0">
            <div
              v-for="(milestone, idx) in milestones"
              :key="milestone.year"
              class="flex gap-8 py-8 border-b border-[#222]"
            >
              <div class="w-16 flex-shrink-0">
                <span class="text-[#ff5c00] font-bold text-lg">{{ milestone.year }}</span>
              </div>
              <div>
                <h3 class="text-white text-xl font-bold tracking-[-0.48px] mb-2">
                  {{ milestone.title }}
                </h3>
                <p class="text-[#a0a0a0] text-base leading-relaxed">
                  {{ milestone.desc }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- CTA -->
    <section
      class="section-animate py-20"
      :class="sectionClass(3)"
      data-section="3"
    >
      <div class="max-w-[1272px] mx-auto px-4 sm:px-6">
        <div class="bg-[#ff5c00] rounded-[32px] px-8 sm:px-16 py-16 text-center">
          <p class="text-white/80 text-xs font-bold uppercase tracking-widest mb-4">
            Hours
          </p>
          <h2 class="text-white text-3xl sm:text-[48px] font-bold leading-tight tracking-[-0.48px] mb-4">
            Mon–Thu: 11am–midnight<br>Fri–Sat: 11am–2am<br>Sun: noon–11pm
          </h2>
          <p class="text-white/80 text-base mb-10">
            4218 SE Division St, Portland, OR 97202 · Parking in the back
          </p>
          <NuxtLink
            to="/order"
            class="inline-flex items-center bg-white text-[#ff5c00] px-8 py-3.5 rounded-full font-bold text-base hover:bg-gray-50 transition-colors"
          >
            Order for pickup
          </NuxtLink>
        </div>
      </div>
    </section>
  </div>
</template>
