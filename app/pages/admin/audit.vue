<script setup lang="ts">
import { ref, watch, computed, onMounted } from 'vue'

definePageMeta({ layout: 'dashboard' })

interface AuditEvent {
  id: number
  actorType: string
  actorName: string | null
  action: string
  detail: {
    items?: Array<{ name: string, qty?: number, from?: number, to?: number }>
    method?: string, tip?: number, reason?: string, amount?: number
    from?: string, to?: string
    tables?: { from: string[], to: string[] }
    guests?: { from: number | null, to: number | null }
  } | null
  amount: number | null
  at: number
}
interface AuditOrder {
  orderId: number
  displayId: string
  orderType: string
  customerName: string | null
  status: string
  orderTotal: number
  lastAt: number
  events: AuditEvent[]
}
interface AuditResponse {
  date: string
  timezone: string
  orderCount: number
  eventCount: number
  orders: AuditOrder[]
}

function todayStr(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const date = ref(todayStr())
const data = ref<AuditResponse | null>(null)
const loading = ref(true)
const error = ref('')

async function load() {
  loading.value = true
  error.value = ''
  try {
    data.value = await $fetch<AuditResponse>('/api/admin/audit', { query: { date: date.value } })
  }
  catch (err: unknown) {
    const e = err as { data?: { message?: string }, message?: string }
    error.value = e.data?.message || e.message || 'Failed to load activity'
  }
  finally {
    loading.value = false
  }
}

onMounted(load)
watch(date, load)

function shiftDay(delta: number) {
  const [y, m, d] = date.value.split('-').map(Number)
  const dt = new Date(y, m - 1, d + delta)
  date.value = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`
}
const isToday = computed(() => date.value === todayStr())

function timeStr(at: number): string {
  return new Date(at).toLocaleTimeString('en-US', {
    hour: 'numeric', minute: '2-digit', timeZone: data.value?.timezone || undefined
  })
}
const money = (n: number) => `$${Math.abs(n).toFixed(2)}`

// Human-readable summary of an event, derived from action + detail.
function describe(e: AuditEvent): string {
  const items = e.detail?.items ?? []
  switch (e.action) {
    case 'placed':
      return items.length
        ? 'Placed order — ' + items.map(i => `${i.name}${i.qty && i.qty > 1 ? ` ×${i.qty}` : ''}`).join(', ')
        : 'Placed the order'
    case 'items_added':
      return 'Added ' + items.map(i => `${i.name}${i.qty > 1 ? ` ×${i.qty}` : ''}`).join(', ')
    case 'items_removed':
      return 'Removed ' + items.map(i => `${i.name}${i.qty > 1 ? ` ×${i.qty}` : ''}`).join(', ')
    case 'qty_changed':
      return 'Changed ' + items.map(i => `${i.name} ${i.from}→${i.to}`).join(', ')
    case 'payment_collected':
      return `Collected ${money(e.amount ?? 0)} by ${e.detail?.method ?? 'card'}`
        + (e.detail?.tip ? ` (incl. ${money(e.detail.tip)} tip)` : '')
    case 'refund_issued':
      return `Refunded ${money(e.amount ?? e.detail?.amount ?? 0)}`
        + (e.detail?.reason ? ` — ${e.detail.reason}` : '')
    case 'status_changed':
      return `Status ${e.detail?.from ?? '?'} → ${e.detail?.to ?? '?'}`
    case 'tables_changed': {
      const parts: string[] = []
      const t = e.detail?.tables
      if (t) {
        const from = t.from.length ? t.from.join('+') : 'Takeout'
        const to = t.to.length ? t.to.join('+') : 'Takeout'
        parts.push(`Table ${from} → ${to}`)
      }
      const g = e.detail?.guests
      if (g) parts.push(`${g.from ?? 0} → ${g.to ?? 0} guests`)
      return parts.length ? parts.join(', ') : 'Updated seating'
    }
    default:
      return e.action
  }
}

// Visual accent per action so the timeline scans at a glance.
function dotClass(action: string): string {
  switch (action) {
    case 'items_added': return 'bg-green-500'
    case 'payment_collected': return 'bg-green-600'
    case 'items_removed': return 'bg-red-500'
    case 'refund_issued': return 'bg-red-600'
    case 'qty_changed': return 'bg-amber-500'
    case 'status_changed': return 'bg-gray-400'
    case 'placed': return 'bg-blue-500'
    default: return 'bg-gray-400'
  }
}
function sourceBadge(actorType: string): { label: string, cls: string } {
  return actorType === 'pos_user'
    ? { label: 'POS', cls: 'bg-indigo-100 text-indigo-700' }
    : actorType === 'web_user'
      ? { label: 'Web', cls: 'bg-purple-100 text-purple-700' }
      : actorType === 'customer'
        ? { label: 'Online', cls: 'bg-blue-100 text-blue-700' }
        : { label: actorType, cls: 'bg-gray-100 text-gray-600' }
}
function statusClass(status: string): string {
  switch (status) {
    case 'refunded': return 'bg-red-100 text-red-800'
    case 'partly-refunded': return 'bg-orange-100 text-orange-800'
    case 'cancelled': return 'bg-gray-200 text-gray-700'
    case 'completed': return 'bg-green-100 text-green-800'
    case 'ready': return 'bg-blue-100 text-blue-800'
    default: return 'bg-yellow-100 text-yellow-800'
  }
}
</script>

<template>
  <div>
    <div class="flex flex-wrap items-center justify-between gap-4 mb-6">
      <div>
        <h1 class="text-2xl font-semibold text-gray-900">
          Order Activity
        </h1>
        <p class="text-sm text-gray-500 mt-1">
          Every edit, payment, and refund — from POS and web — for the selected day.
        </p>
      </div>
      <div class="flex items-center gap-2">
        <button
          class="px-2 py-2 rounded-md border border-gray-300 text-gray-600 hover:bg-gray-50"
          aria-label="Previous day"
          @click="shiftDay(-1)"
        >
          ‹
        </button>
        <input
          v-model="date"
          type="date"
          :max="todayStr()"
          class="rounded-md border border-gray-300 px-3 py-2 text-sm focus:ring-primary focus:border-primary"
        >
        <button
          class="px-2 py-2 rounded-md border border-gray-300 text-gray-600 hover:bg-gray-50 disabled:opacity-40"
          aria-label="Next day"
          :disabled="isToday"
          @click="shiftDay(1)"
        >
          ›
        </button>
      </div>
    </div>

    <div
      v-if="loading"
      class="text-center text-gray-500 py-12"
    >
      Loading…
    </div>
    <div
      v-else-if="error"
      class="rounded-md bg-red-50 text-red-700 px-4 py-3 text-sm"
    >
      {{ error }}
    </div>
    <template v-else-if="data">
      <p class="text-sm text-gray-500 mb-4">
        {{ data.eventCount }} event{{ data.eventCount === 1 ? '' : 's' }} across
        {{ data.orderCount }} order{{ data.orderCount === 1 ? '' : 's' }}
      </p>

      <div
        v-if="data.orders.length === 0"
        class="text-center text-gray-400 py-16 border border-dashed border-gray-200 rounded-lg"
      >
        No recorded activity on this day.
      </div>

      <div
        v-else
        class="space-y-4"
      >
        <div
          v-for="o in data.orders"
          :key="o.orderId"
          class="bg-white shadow rounded-lg overflow-hidden"
        >
          <!-- Order header -->
          <div class="flex flex-wrap items-center justify-between gap-2 px-5 py-3 border-b border-gray-100 bg-gray-50">
            <div class="flex items-center gap-3">
              <NuxtLink
                :to="`/admin/orders/${o.orderId}`"
                class="font-semibold text-primary hover:underline"
              >
                {{ o.displayId }}
              </NuxtLink>
              <span class="text-xs uppercase tracking-wide text-gray-400">{{ o.orderType }}</span>
              <span
                v-if="o.customerName"
                class="text-sm text-gray-600"
              >{{ o.customerName }}</span>
            </div>
            <span
              class="text-xs font-medium px-2 py-0.5 rounded-full capitalize"
              :class="statusClass(o.status)"
            >
              {{ o.status.replace('-', ' ') }}
            </span>
          </div>

          <!-- Timeline -->
          <ul class="divide-y divide-gray-50">
            <li
              v-for="e in o.events"
              :key="e.id"
              class="flex items-start gap-3 px-5 py-3"
            >
              <span
                class="mt-1.5 h-2.5 w-2.5 rounded-full flex-shrink-0"
                :class="dotClass(e.action)"
              />
              <div class="flex-1 min-w-0">
                <div class="text-sm text-gray-800">
                  {{ describe(e) }}
                </div>
                <div class="text-xs text-gray-400 mt-0.5 flex items-center gap-2">
                  <span
                    class="px-1.5 py-0.5 rounded font-medium"
                    :class="sourceBadge(e.actorType).cls"
                  >{{ sourceBadge(e.actorType).label }}</span>
                  <span class="truncate">{{ e.actorName || 'Unknown' }}</span>
                </div>
              </div>
              <time class="text-xs text-gray-400 flex-shrink-0 tabular-nums">{{ timeStr(e.at) }}</time>
            </li>
          </ul>
        </div>
      </div>
    </template>
  </div>
</template>
