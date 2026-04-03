<script setup lang="ts">
import { ref, onMounted } from 'vue'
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
}>>([])

// Initialize with defaults for all 7 days
const initDefaultHours = () => {
  hours.value = Array.from({ length: 7 }, (_, i) => ({
    dayOfWeek: i,
    openTime: '09:00',
    closeTime: '21:00',
    isClosed: false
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
      hours.value = hoursRes.data.map(h => ({
        dayOfWeek: h.dayOfWeek,
        openTime: h.openTime,
        closeTime: h.closeTime,
        isClosed: h.isClosed
      }))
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

  try {
    await Promise.all([
      $fetch('/api/admin/settings', {
        method: 'PUT',
        body: {
          restaurantName: settings.value.restaurantName,
          timezone: settings.value.timezone,
          orderCutoffMinutes: settings.value.orderCutoffMinutes,
          minOrderLeadMinutes: settings.value.minOrderLeadMinutes,
          pickupSlotInterval: settings.value.pickupSlotInterval,
          pickupSlotWindowHours: settings.value.pickupSlotWindowHours
        }
      }),
      $fetch('/api/admin/operating-hours', {
        method: 'PUT',
        body: { hours: hours.value }
      })
    ])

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
              Minimum time needed to prepare an order.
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
        </div>
      </div>

      <!-- Operating Hours -->
      <div class="bg-white shadow rounded-lg p-6">
        <h2 class="text-lg font-medium text-gray-900 mb-4">
          Operating Hours
        </h2>
        <div class="space-y-3">
          <div
            v-for="day in hours"
            :key="day.dayOfWeek"
            class="grid grid-cols-12 gap-3 items-center py-3 border-b border-gray-100 last:border-0"
          >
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

            <div class="col-span-3 sm:col-span-4">
              <div class="flex items-center gap-2">
                <input
                  v-model="day.openTime"
                  type="time"
                  :disabled="day.isClosed"
                  class="input h-9 text-sm disabled:bg-gray-100 disabled:text-gray-400"
                >
                <span class="text-gray-400 text-sm">to</span>
                <input
                  v-model="day.closeTime"
                  type="time"
                  :disabled="day.isClosed"
                  class="input h-9 text-sm disabled:bg-gray-100 disabled:text-gray-400"
                >
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
