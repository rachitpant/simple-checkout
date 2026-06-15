import { ref, onMounted, onBeforeUnmount, nextTick } from 'vue'

export function useScrollReveal() {
  // useState persists across client navigations — true after first hydration
  const hasHydrated = useState('scroll-reveal-hydrated', () => false)

  const isClientNav = import.meta.client && hasHydrated.value
  // Hero container: instant on client nav (no jerky scale/fade), animates on first load
  const heroLoaded = ref(isClientNav)
  // Hero content (text, CTA): always animates with staggered delays
  const heroContentLoaded = ref(false)

  // Track which sections have been revealed
  const visibleSections = ref<Set<number>>(new Set())
  // Track whether the observer has been set up (prevents flash on mount)
  const ready = ref(false)
  let observer: IntersectionObserver | null = null

  /**
   * Returns transition classes for a section.
   * Before ready: returns transition only (section visible, no opacity-0 flash).
   * After ready: returns transition + visibility classes based on observer state.
   */
  const sectionClass = (idx: number, hiddenTransform = 'translate-y-8') => {
    if (!ready.value) {
      return 'transition-all duration-700 ease-out'
    }
    if (visibleSections.value.has(idx)) {
      return 'transition-all duration-700 ease-out opacity-100 translate-y-0 translate-x-0 scale-100'
    }
    return `transition-all duration-700 ease-out opacity-0 ${hiddenTransform}`
  }

  /**
   * Returns transition classes + inline style for an individual element within a section.
   * Elements animate with a staggered delay when their parent section becomes visible.
   */
  const elementClass = (sectionIdx: number, delayMs = 0, hiddenTransform = 'translate-y-6') => {
    if (!ready.value) {
      return 'transition-all duration-700 ease-out'
    }
    if (visibleSections.value.has(sectionIdx)) {
      return 'transition-all duration-700 ease-out opacity-100 translate-y-0 translate-x-0 scale-100'
    }
    return `transition-all duration-700 ease-out opacity-0 ${hiddenTransform}`
  }

  const elementDelay = (delayMs: number) => `transition-delay: ${delayMs}ms`

  onMounted(() => {
    hasHydrated.value = true
    const viewportHeight = window.innerHeight

    if (isClientNav) {
      // Client-side navigation: mark in-viewport sections visible immediately
      document.querySelectorAll('.section-animate').forEach(el => {
        const rect = el.getBoundingClientRect()
        const idx = parseInt((el as HTMLElement).dataset.section || '0')
        if (rect.top < viewportHeight) {
          visibleSections.value.add(idx)
        }
      })
    }

    // Animate after one frame
    requestAnimationFrame(() => {
      heroLoaded.value = true
      heroContentLoaded.value = true
    })

    // Set up IntersectionObserver for below-fold sections
    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          const idx = parseInt((entry.target as HTMLElement).dataset.section || '0')
          if (entry.isIntersecting) {
            visibleSections.value.add(idx)
          }
        })
      },
      { threshold: 0.15 }
    )

    document.querySelectorAll('.section-animate').forEach(el => {
      const idx = parseInt((el as HTMLElement).dataset.section || '0')
      if (!visibleSections.value.has(idx)) {
        observer!.observe(el)
      }
    })

    // Mark ready — enables hidden state for below-fold sections
    // nextTick + rAF ensures visibleSections is populated and observer is set up first
    nextTick(() => {
      requestAnimationFrame(() => {
        ready.value = true
      })
    })
  })

  onBeforeUnmount(() => {
    observer?.disconnect()
  })

  return { visibleSections, heroLoaded, heroContentLoaded, sectionClass, elementClass, elementDelay }
}
