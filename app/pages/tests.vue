<script setup lang="ts">
import testPlanMd from '~~/BACKEND-CART-TESTS.md?raw'

definePageMeta({ layout: false })

const STORAGE_KEY = 'test-plan-checks'

const checks = ref<Record<string, boolean>>({})
const expandedSections = ref<Record<string, boolean>>({})
const filterMode = ref<'all' | 'unchecked' | 'checked'>('all')

const rawContent = ref(testPlanMd)

// Load saved state from localStorage
onMounted(() => {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (saved) {
    checks.value = JSON.parse(saved)
  }
})

function saveChecks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(checks.value))
}

function toggleCheck(id: string) {
  checks.value[id] = !checks.value[id]
  saveChecks()
}

function resetAll() {
  if (confirm('Reset all test results?')) {
    checks.value = {}
    localStorage.removeItem(STORAGE_KEY)
  }
}

function toggleSection(id: string) {
  expandedSections.value[id] = !expandedSections.value[id]
}

function formatText(text: string): string {
  return text.replace(/`([^`]+)`/g, '<code class="bg-gray-100 px-1 rounded text-xs font-mono text-pink-600">$1</code>')
}

interface VerifyItem { id: string, text: string }
interface TestCase { id: string, title: string, steps: string[], verifyItems: VerifyItem[] }
interface Section { id: string, title: string, tests: TestCase[] }

const sections = computed<Section[]>(() => {
  if (!rawContent.value) return []

  const lines = rawContent.value.split('\n')
  const result: Section[] = []
  let currentSection: Section | null = null
  let currentTest: TestCase | null = null
  let inSteps = false
  let inVerify = false
  let verifyIndex = 0

  for (const line of lines) {
    const sectionMatch = line.match(/^## (\d+)\. (.+)/)
    if (sectionMatch) {
      if (currentTest && currentSection) currentSection.tests.push(currentTest)
      currentTest = null
      currentSection = { id: `s${sectionMatch[1]}`, title: `${sectionMatch[1]}. ${sectionMatch[2]}`, tests: [] }
      result.push(currentSection)
      inSteps = false; inVerify = false
      continue
    }

    const testMatch = line.match(/^### (\d+\.\d+) (.+)/)
    if (testMatch) {
      if (currentTest && currentSection) currentSection.tests.push(currentTest)
      currentTest = { id: testMatch[1], title: `${testMatch[1]} ${testMatch[2]}`, steps: [], verifyItems: [] }
      inSteps = false; inVerify = false; verifyIndex = 0
      continue
    }

    if (!currentTest) continue
    if (line.match(/^\*\*Steps:\*\*/)) { inSteps = true; inVerify = false; continue }
    if (line.match(/^\*\*Verify:\*\*/)) { inVerify = true; inSteps = false; continue }

    if (inSteps) {
      const stepMatch = line.match(/^\d+\.\s+(.+)/)
      if (stepMatch) currentTest.steps.push(stepMatch[1])
    }

    if (inVerify) {
      const checkMatch = line.match(/^- \[ \] (.+)/)
      if (checkMatch) {
        verifyIndex++
        currentTest.verifyItems.push({ id: `${currentTest.id}.v${verifyIndex}`, text: checkMatch[1] })
      }
      const contMatch = line.match(/^\s{2,}- (.+)/)
      if (contMatch && currentTest.verifyItems.length > 0) {
        currentTest.verifyItems[currentTest.verifyItems.length - 1].text += '\n  - ' + contMatch[1]
      }
    }
  }
  if (currentTest && currentSection) currentSection.tests.push(currentTest)
  return result
})

const stats = computed(() => {
  let total = 0, checked = 0
  for (const s of sections.value) for (const t of s.tests) for (const v of t.verifyItems) {
    total++
    if (checks.value[v.id]) checked++
  }
  return { total, checked, percent: total > 0 ? Math.round((checked / total) * 100) : 0 }
})

function sectionStats(section: Section) {
  let total = 0, checked = 0
  for (const t of section.tests) for (const v of t.verifyItems) {
    total++
    if (checks.value[v.id]) checked++
  }
  return { total, checked }
}

function testVisible(test: TestCase) {
  if (filterMode.value === 'all') return true
  if (filterMode.value === 'unchecked') return test.verifyItems.some(v => !checks.value[v.id])
  return test.verifyItems.some(v => checks.value[v.id])
}

function sectionVisible(section: Section) {
  return section.tests.some(t => testVisible(t))
}
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Sticky header -->
    <div class="sticky top-0 z-10 bg-white border-b border-gray-200 shadow-sm">
      <div class="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
        <div>
          <h1 class="text-lg font-semibold text-gray-900">
            Backend Cart Test Plan
          </h1>
          <div class="flex items-center gap-3 mt-1">
            <span class="text-sm text-gray-500">
              {{ stats.checked }}/{{ stats.total }} ({{ stats.percent }}%)
            </span>
            <div class="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
                class="h-full rounded-full transition-all duration-300"
                :class="stats.percent === 100 ? 'bg-green-500' : 'bg-blue-500'"
                :style="{ width: stats.percent + '%' }"
              />
            </div>
          </div>
        </div>
        <div class="flex items-center gap-2">
          <select
            v-model="filterMode"
            class="text-sm border border-gray-300 rounded px-2 py-1"
          >
            <option value="all">
              All
            </option>
            <option value="unchecked">
              Unchecked
            </option>
            <option value="checked">
              Checked
            </option>
          </select>
          <button
            class="text-sm text-red-600 hover:text-red-800 px-2 py-1"
            @click="resetAll"
          >
            Reset
          </button>
        </div>
      </div>
    </div>

    <!-- Sections -->
    <div class="max-w-4xl mx-auto px-4 py-6 space-y-4">
      <template
        v-for="section in sections"
        :key="section.id"
      >
        <div
          v-if="sectionVisible(section)"
          class="bg-white rounded-lg border border-gray-200 overflow-hidden"
        >
          <button
            class="w-full flex items-center justify-between px-4 py-3 hover:bg-gray-50 text-left"
            @click="toggleSection(section.id)"
          >
            <span class="font-semibold text-gray-900">{{ section.title }}</span>
            <div class="flex items-center gap-2">
              <span
                class="text-xs px-1.5 py-0.5 rounded-full"
                :class="sectionStats(section).checked === sectionStats(section).total
                  ? 'bg-green-100 text-green-700'
                  : 'bg-gray-100 text-gray-600'"
              >
                {{ sectionStats(section).checked }}/{{ sectionStats(section).total }}
              </span>
              <span
                class="text-gray-400 text-xs transition-transform duration-200"
                :class="expandedSections[section.id] !== false ? '' : '-rotate-90'"
              >&#9660;</span>
            </div>
          </button>

          <div v-show="expandedSections[section.id] !== false">
            <template
              v-for="test in section.tests"
              :key="test.id"
            >
              <div
                v-if="testVisible(test)"
                class="border-t border-gray-100 px-4 py-3"
              >
                <h3 class="font-medium text-gray-800 text-sm mb-2">
                  {{ test.title }}
                </h3>

                <div
                  v-if="test.steps.length"
                  class="mb-2"
                >
                  <div class="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">
                    Steps
                  </div>
                  <ol class="list-decimal list-inside text-sm text-gray-600 space-y-0.5 ml-1">
                    <li
                      v-for="(step, i) in test.steps"
                      :key="i"
                      v-html="formatText(step)"
                    />
                  </ol>
                </div>

                <div>
                  <div class="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">
                    Verify
                  </div>
                  <div class="space-y-1.5">
                    <label
                      v-for="item in test.verifyItems"
                      :key="item.id"
                      class="flex items-start gap-2 text-sm cursor-pointer group"
                    >
                      <input
                        type="checkbox"
                        :checked="checks[item.id] || false"
                        class="mt-0.5 rounded border-gray-300 text-blue-600 focus:ring-blue-500 shrink-0"
                        @change="toggleCheck(item.id)"
                      >
                      <span
                        class="group-hover:text-gray-900"
                        :class="checks[item.id] ? 'line-through text-gray-400' : 'text-gray-700'"
                        v-html="formatText(item.text)"
                      />
                    </label>
                  </div>
                </div>
              </div>
            </template>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>
