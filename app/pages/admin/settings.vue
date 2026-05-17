<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { Save, Loader, AlertCircle, CheckCircle } from 'lucide-vue-next'
import type { OperatingHours, RestaurantSettings } from '~~/types'

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

// State
const loading = ref(true)
const saving = ref(false)
const error = ref('')
const success = ref('')

// Settings form
const settings = ref<Partial<RestaurantSettings>>({
  restaurantName: '',
  timezone: 'America/New_York',
  orderCutoffMinutes: 40,
  minOrderLeadMinutes: 20,
  pickupSlotInterval: 15,
  pickupSlotWindowHours: 2.5
})

const TIMEZONES = [
  { value: 'America/New_York', label: 'Eastern Time (ET)' },
  { value: 'America/Chicago', label: 'Central Time (CT)' },
  { value: 'America/Denver', label: 'Mountain Time (MT)' },
  { value: 'America/Los_Angeles', label: 'Pacific Time (PT)' },
  { value: 'America/Anchorage', label: 'Alaska Time (AKT)' },
  { value: 'Pacific/Honolulu', label: 'Hawaii Time (HT)' },
  { value: 'America/Phoenix', label: 'Arizona (no DST)' },
  { value: 'America/Toronto', label: 'Eastern Canada' },
  { value: 'America/Vancouver', label: 'Pacific Canada' },
  { value: 'America/Mexico_City', label: 'Mexico City' },
  { value: 'Europe/London', label: 'London (GMT/BST)' },
  { value: 'Europe/Paris', label: 'Central European (CET)' },
  { value: 'Europe/Berlin', label: 'Berlin (CET)' },
  { value: 'Europe/Rome', label: 'Rome (CET)' },
  { value: 'Europe/Madrid', label: 'Madrid (CET)' },
  { value: 'Europe/Athens', label: 'Eastern European (EET)' },
  { value: 'Asia/Dubai', label: 'Dubai (GST)' },
  { value: 'Asia/Kolkata', label: 'India (IST)' },
  { value: 'Asia/Singapore', label: 'Singapore (SGT)' },
  { value: 'Asia/Tokyo', label: 'Tokyo (JST)' },
  { value: 'Asia/Shanghai', label: 'China (CST)' },
  { value: 'Asia/Seoul', label: 'Seoul (KST)' },
  { value: 'Australia/Sydney', label: 'Sydney (AEST)' },
  { value: 'Australia/Melbourne', label: 'Melbourne (AEST)' },
  { value: 'Pacific/Auckland', label: 'New Zealand (NZST)' }
]

// Operating hours form - 7 days
const hours = ref<Array<{
  dayOfWeek: number
  openTime: string
  closeTime: string
  isClosed: boolean
  splitShiftEnabled: boolean
  shift2OpenTime: string | null
  shift2CloseTime: string | null
}>>([])

// Initialize with defaults for all 7 days
const initDefaultHours = () => {
  hours.value = Array.from({ length: 7 }, (_, i) => reactive({
    dayOfWeek: i,
    openTime: '09:00',
    closeTime: '21:00',
    isClosed: false,
    splitShiftEnabled: false,
    shift2OpenTime: null as string | null,
    shift2CloseTime: null as string | null
  }))
}

const fetchData = async () => {
  loading.value = true
  error.value = ''
  try {
    const [settingsRes, hoursRes] = await Promise.all([
      $fetch<{ data: RestaurantSettings }>('/api/admin/settings'),
      $fetch<{ data: OperatingHours[] }>('/api/admin/operating-hours')
    ])

    if (settingsRes.data) {
      settings.value = { ...settingsRes.data }
    }

    if (hoursRes.data && hoursRes.data.length === 7) {
      // Initialize stable reactive objects first, then mutate in place.
      // Replacing hours.value entirely creates new proxies and breaks v-model bindings.
      initDefaultHours()
      const sorted = [...hoursRes.data].sort((a, b) => a.dayOfWeek - b.dayOfWeek)
      for (let i = 0; i < sorted.length; i++) {
        const h = sorted[i]!
        const day = hours.value[i]!
        day.openTime = h.openTime
        day.closeTime = h.closeTime
        day.isClosed = h.isClosed
        day.splitShiftEnabled = (h as any).splitShiftEnabled ?? false
        day.shift2OpenTime = (h as any).shift2OpenTime ?? null
        day.shift2CloseTime = (h as any).shift2CloseTime ?? null
      }
    }
    else {
      initDefaultHours()
    }
  }
  catch (err: any) {
    error.value = err.message || 'Failed to load settings'
    initDefaultHours()
  }
  finally {
    loading.value = false
  }
}

const saveSettings = async () => {
  saving.value = true
  error.value = ''
  success.value = ''

  if (settings.value.orderCutoffMinutes <= settings.value.minOrderLeadMinutes) {
    error.value = 'Order cutoff must be greater than minimum lead time.'
    saving.value = false
    return
  }

  try {
    await $fetch('/api/admin/operating-hours', {
      method: 'PUT',
      body: {
        hours: hours.value.map(day => ({
          ...day,
          shift2OpenTime: day.splitShiftEnabled ? (day.shift2OpenTime || null) : null,
          shift2CloseTime: day.splitShiftEnabled ? (day.shift2CloseTime || null) : null
        }))
      }
    })
    await $fetch('/api/admin/settings', {
      method: 'PUT',
      body: {
        restaurantName: settings.value.restaurantName,
        timezone: settings.value.timezone,
        orderCutoffMinutes: settings.value.orderCutoffMinutes,
        minOrderLeadMinutes: settings.value.minOrderLeadMinutes,
        pickupSlotInterval: settings.value.pickupSlotInterval,
        pickupSlotWindowHours: settings.value.pickupSlotWindowHours,
        splitShiftsEnabled: (settings.value as any).splitShiftsEnabled ?? false
      }
    })

    success.value = 'Settings saved successfully!'
    setTimeout(() => { success.value = '' }, 3000)
  }
  catch (err: any) {
    error.value = err.data?.message || err.message || 'Failed to save settings'
  }
  finally {
    saving.value = false
  }
}

function copyFromAbove(idx: number) {
  if (idx <= 0) return
  const curr = hours.value[idx]
  const prev = hours.value[idx - 1]
  if (!curr || !prev) return
  curr.openTime = prev.openTime
  curr.closeTime = prev.closeTime
  curr.isClosed = prev.isClosed
  curr.splitShiftEnabled = prev.splitShiftEnabled
  curr.shift2OpenTime = prev.shift2OpenTime
  curr.shift2CloseTime = prev.shift2CloseTime
}

function onSplitShiftToggle(idx: number, enabled: boolean) {
  const day = hours.value[idx]
  if (!day) return

  if (enabled) {
    const originalCloseTime = day.closeTime
    // Find the most recent earlier day in the week that has split shift enabled
    const refDay = hours.value.slice(0, idx).findLast(d => d.splitShiftEnabled)
    if (refDay) {
      day.closeTime = refDay.closeTime
      day.shift2OpenTime = refDay.shift2OpenTime
    }
    else {
      day.closeTime = '15:00'
      day.shift2OpenTime = '17:00'
    }
    day.shift2CloseTime = originalCloseTime
  }
  else {
    // Restore full-day close to what was the end of shift 2
    day.closeTime = day.shift2CloseTime ?? day.closeTime
    day.shift2OpenTime = null
    day.shift2CloseTime = null
  }

  day.splitShiftEnabled = enabled
}

onMounted(fetchData)

definePageMeta({
  layout: 'dashboard'
})
</script>

<template>
  <div>
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
      <h1 class="text-2xl font-bold text-gray-900">
        Settings
      </h1>
      <div class="mt-3 sm:mt-0 space-x-3">
        <button
          :disabled="saving || loading"
          class="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:bg-gray-300 disabled:cursor-not-allowed"
          @click="saveSettings"
        >
          <Loader
            v-if="saving"
            class="w-4 h-4 mr-2 animate-spin"
          />
          <Save
            v-else
            class="w-4 h-4 mr-2"
          />
          Save All Settings
        </button>
        <NuxtLink
          to="/admin"
          class="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
        >
          Back to Dashboard
        </NuxtLink>
      </div>
    </div>

    <!-- Messages -->
    <div
      v-if="error"
      class="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start"
    >
      <AlertCircle class="w-5 h-5 text-red-600 mr-2 flex-shrink-0 mt-0.5" />
      <p class="text-red-800">
        {{ error }}
      </p>
    </div>
    <div
      v-if="success"
      class="mb-6 bg-green-50 border border-green-200 rounded-lg p-4 flex items-start"
    >
      <CheckCircle class="w-5 h-5 text-green-600 mr-2 flex-shrink-0 mt-0.5" />
      <p class="text-green-800">
        {{ success }}
      </p>
    </div>

    <!-- Loading -->
    <div
      v-if="loading"
      class="flex justify-center items-center py-12"
    >
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
    </div>

    <div
      v-else
      class="space-y-8"
    >
      <!-- Restaurant Settings -->
      <div class="bg-white shadow rounded-lg p-6">
        <h2 class="text-lg font-medium text-gray-900 mb-4">
          Restaurant Settings
        </h2>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label class="label">Restaurant Name</label>
            <input
              v-model="settings.restaurantName"
              type="text"
              class="input"
            >
          </div>

          <div>
            <label class="label">Timezone</label>
            <select
              v-model="settings.timezone"
              class="input h-11"
            >
              <option
                v-for="tz in TIMEZONES"
                :key="tz.value"
                :value="tz.value"
              >
                {{ tz.label }}
              </option>
            </select>
            <p class="mt-1 text-xs text-gray-500">
              All operating hours and availability are based on this timezone.
            </p>
          </div>

          <div>
            <label class="label">Order Cutoff (minutes before close)</label>
            <input
              v-model.number="settings.orderCutoffMinutes"
              type="number"
              min="0"
              class="input"
            >
            <p class="mt-1 text-xs text-gray-500">
              Stop accepting orders this many minutes before closing time.
            </p>
          </div>

          <div>
            <label class="label">Minimum Lead Time (minutes)</label>
            <input
              v-model.number="settings.minOrderLeadMinutes"
              type="number"
              min="0"
              class="input"
            >
            <p class="mt-1 text-xs text-gray-500">
              Minimum time needed to prepare an order. Must be less than order cutoff.
            </p>
          </div>

          <div>
            <label class="label">Pickup Slot Interval (minutes)</label>
            <input
              v-model.number="settings.pickupSlotInterval"
              type="number"
              min="5"
              max="60"
              class="input"
            >
            <p class="mt-1 text-xs text-gray-500">
              Time between available pickup slots (5-60 minutes).
            </p>
          </div>

          <div>
            <label class="label">Pickup Window (hours)</label>
            <input
              v-model.number="settings.pickupSlotWindowHours"
              type="number"
              min="0.5"
              max="12"
              step="0.5"
              class="input"
            >
            <p class="mt-1 text-xs text-gray-500">
              How far in advance customers can schedule pickup (0.5-12 hours).
            </p>
          </div>

          <div class="md:col-span-2">
            <label class="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                :checked="(settings as any).splitShiftsEnabled ?? false"
                class="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
                @change="(settings as any).splitShiftsEnabled = ($event.target as HTMLInputElement).checked"
              >
              <span class="text-sm font-medium text-gray-700">Enable Split Shifts</span>
            </label>
            <p class="mt-1 text-xs text-gray-500 ml-7">
              Allow defining two separate service windows per day (e.g. lunch 11am–2pm and dinner 5pm–9pm). Enable per-day below.
            </p>
          </div>
        </div>
      </div>

      <!-- Operating Hours -->
      <div class="bg-white shadow rounded-lg p-6">
        <h2 class="text-lg font-medium text-gray-900 mb-4">
          Operating Hours
        </h2>
        <div class="space-y-3">
          <div
            v-for="(day, idx) in hours"
            :key="day.dayOfWeek"
            :data-day-of-week="day.dayOfWeek"
            class="py-3 border-b border-gray-100 last:border-0"
          >
            <!-- Shift 1 row -->
            <div class="grid grid-cols-12 gap-3 items-center">
              <div class="col-span-3 sm:col-span-2">
                <span class="text-sm font-medium text-gray-700">{{ DAY_NAMES[day.dayOfWeek] }}</span>
              </div>

              <div class="col-span-3 sm:col-span-2">
                <div class="flex items-center">
                  <input
                    type="checkbox"
                    :checked="!day.isClosed"
                    class="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
                    @change="day.isClosed = !($event.target as HTMLInputElement).checked"
                  >
                  <span
                    class="ml-2 text-sm"
                    :class="day.isClosed ? 'text-red-600' : 'text-green-600'"
                  >
                    {{ day.isClosed ? 'Closed' : 'Open' }}
                  </span>
                </div>
              </div>

              <div class="col-span-6 sm:col-span-8">
                <div class="flex items-center gap-2 flex-wrap">
                  <div class="flex items-center gap-2">
                    <input
                      :value="day.openTime"
                      type="time"
                      :disabled="day.isClosed"
                      class="input h-9 text-sm disabled:bg-gray-100 disabled:text-gray-400"
                      @change="day.openTime = ($event.target as HTMLInputElement).value"
                      @input="day.openTime = ($event.target as HTMLInputElement).value"
                    >
                    <span class="text-gray-400 text-sm">to</span>
                    <input
                      :value="day.closeTime ?? ''"
                      type="time"
                      :disabled="day.isClosed"
                      class="input h-9 text-sm disabled:bg-gray-100 disabled:text-gray-400"
                      @change="day.closeTime = ($event.target as HTMLInputElement).value"
                      @input="day.closeTime = ($event.target as HTMLInputElement).value"
                    >
                  </div>

                  <!-- Split shift toggle when global split shifts enabled; Copy above otherwise -->
                  <label
                    v-if="(settings as any).splitShiftsEnabled && !day.isClosed"
                    class="flex items-center gap-1.5 ml-2 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      :checked="day.splitShiftEnabled"
                      class="h-3.5 w-3.5 text-primary focus:ring-primary border-gray-300 rounded"
                      @change="onSplitShiftToggle(idx, ($event.target as HTMLInputElement).checked)"
                    >
                    <span class="text-xs text-gray-500">Split shift</span>
                  </label>
                  <button
                    v-else-if="!(settings as any).splitShiftsEnabled && idx > 0"
                    type="button"
                    class="text-xs text-primary hover:underline ml-2"
                    @click="copyFromAbove(idx)"
                  >
                    Copy above
                  </button>
                </div>
              </div>
            </div>

            <!-- Shift 2 row (always rendered for reactivity, hidden until split shift enabled) -->
            <div
              v-show="(settings as any).splitShiftsEnabled && !day.isClosed && day.splitShiftEnabled"
              class="grid grid-cols-12 gap-3 items-center mt-2"
            >
              <div class="col-span-6 sm:col-span-4" />
              <div class="col-span-6 sm:col-span-8">
                <div class="flex items-center gap-2 flex-wrap">
                  <div class="flex items-center gap-2">
                    <input
                      :key="`s2open-${day.dayOfWeek}-${day.splitShiftEnabled}`"
                      :value="day.shift2OpenTime ?? ''"
                      type="time"
                      class="input h-9 text-sm"
                      @change="day.shift2OpenTime = ($event.target as HTMLInputElement).value"
                      @input="day.shift2OpenTime = ($event.target as HTMLInputElement).value"
                    >
                    <span class="text-gray-400 text-sm">to</span>
                    <input
                      :key="`s2close-${day.dayOfWeek}-${day.splitShiftEnabled}`"
                      :value="day.shift2CloseTime ?? ''"
                      type="time"
                      class="input h-9 text-sm"
                      @change="day.shift2CloseTime = ($event.target as HTMLInputElement).value"
                      @input="day.shift2CloseTime = ($event.target as HTMLInputElement).value"
                    >
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
