import { ref, onMounted, onBeforeUnmount, nextTick } from 'vue'

export function useScrollReveal() {
  const hasHydrated = useState('scroll-reveal-hydrated', () => false)

  const isClientNav = import.meta.client && hasHydrated.value
  const heroLoaded = ref(isClientNav)
  const heroContentLoaded = ref(false)

  const visibleSections = ref<Set<number>>(new Set())
  const ready = ref(false)
  let observer: IntersectionObserver | null = null

  const sectionClass = (idx: number, hiddenTransform = 'translate-y-8') => {
    if (!ready.value) {
      return 'transition-all duration-700 ease-out'
    }
    if (visibleSections.value.has(idx)) {
      return 'transition-all duration-700 ease-out opacity-100 translate-y-0 translate-x-0 scale-100'
    }
    return `transition-all duration-700 ease-out opacity-0 ${hiddenTransform}`
  }

  onMounted(() => {
    hasHydrated.value = true
    const viewportHeight = window.innerHeight

    if (isClientNav) {
      document.querySelectorAll('.section-animate').forEach((el) => {
        const rect = el.getBoundingClientRect()
        const idx = parseInt((el as HTMLElement).dataset.section || '0')
        if (rect.top < viewportHeight) {
          visibleSections.value.add(idx)
        }
      })
    }

    requestAnimationFrame(() => {
      heroLoaded.value = true
      heroContentLoaded.value = true
    })

    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const idx = parseInt((entry.target as HTMLElement).dataset.section || '0')
          if (entry.isIntersecting) {
            visibleSections.value.add(idx)
          }
        })
      },
      { threshold: 0.15 }
    )

    document.querySelectorAll('.section-animate').forEach((el) => {
      const idx = parseInt((el as HTMLElement).dataset.section || '0')
      if (!visibleSections.value.has(idx)) {
        observer!.observe(el)
      }
    })

    nextTick(() => {
      requestAnimationFrame(() => {
        ready.value = true
      })
    })
  })

  onBeforeUnmount(() => {
    observer?.disconnect()
  })

  return { visibleSections, heroLoaded, heroContentLoaded, sectionClass }
}
