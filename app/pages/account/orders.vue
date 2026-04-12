<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { getOptionsSurcharge } from '~/utils/optionUtils'

definePageMeta({
  middleware: ['auth'],
  layout: 'account'
})

const menuStore = useMenuStore()

interface OrderItem {
  id: number
  menuItemId: number
  image: string
  quantity: number
  price: number
  specialInstructions: string | null
  selectedOptions: { groupName: string, choices: { name: string, price: number }[] }[]
}

interface TaxDetail {
  categoryName: string
  rate: number
  taxAmount: number
}

interface Order {
  id: number
  displayOrderId: string | null
  status: string
  orderTotal: number
  originalAmount: number | null
  couponDiscountAmount: number | null
  taxAmount: number | null
  taxDetails: TaxDetail[]
  pickupTime: number | string | null
  createdAt: number | string
  items: OrderItem[]
}

const orders = ref<Order[]>([])
const loading = ref(true)

onMounted(async () => {
  try {
    await menuStore.fetchInventory()
    const { data } = await $fetch<{ data: Order[] }>('/api/orders/history')
    orders.value = data
  }
  catch (err) {
    console.error('Failed to load order history:', err)
  }
  finally {
    loading.value = false
  }
})

const latestOrder = computed(() => orders.value[0] || null)
const olderOrders = computed(() => orders.value.slice(1))

function getItemName(menuItemId: number): string {
  const item = menuStore.getItemById(menuItemId)
  return item?.name || `Item #${menuItemId}`
}

function latestOrderTitle(): string {
  if (!latestOrder.value) return ''
  const created = typeof latestOrder.value.createdAt === 'number'
    ? new Date(latestOrder.value.createdAt * 1000)
    : new Date(latestOrder.value.createdAt)
  const minutesAgo = (Date.now() - created.getTime()) / 60000

  if (minutesAgo <= 5) return 'Ordered Just Now'
  if (minutesAgo <= 120) return 'Ordered Recently'
  return 'Last Order'
}

function formatDate(timestamp: number | string): string {
  const date = typeof timestamp === 'number' ? new Date(timestamp * 1000) : new Date(timestamp)
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })
}

function formatPickupTime(timestamp: number | string | null): string {
  if (!timestamp) return ''
  const date = typeof timestamp === 'number' ? new Date(timestamp * 1000) : new Date(timestamp)
  return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
}

const statusClass = (status: string) => {
  const base = 'px-2 inline-flex text-xs leading-5 font-semibold rounded-full'
  switch (status) {
    case 'pending': return `${base} bg-yellow-100 text-yellow-800`
    case 'preparing': return `${base} bg-secondary-superlight text-secondary-dark`
    case 'ready': return `${base} bg-success-light text-success-dark`
    case 'completed': return `${base} bg-success-light text-success-dark`
    case 'cancelled': return `${base} bg-red-100 text-red-800`
    default: return `${base} bg-gray-100 text-gray-800`
  }
}
</script>

<template>
  <div>
    <h2 class="text-2xl font-bold mb-6">
      Order History
    </h2>

    <div
      v-if="loading"
      class="text-center text-gray-500 py-8"
    >
      Loading...
    </div>

    <div
      v-else-if="orders.length === 0"
      class="text-center text-gray-500 py-12"
    >
      <p class="text-lg">No orders yet</p>
      <p class="text-sm mt-2">Your order history will appear here after you place an order.</p>
      <NuxtLink
        to="/order"
        class="inline-block mt-4 px-4 py-2 bg-primary text-white rounded-md hover:bg-primary-dark"
      >
        Browse Menu
      </NuxtLink>
    </div>

    <template v-else>
      <!-- Latest Order (full details) -->
      <div
        v-if="latestOrder"
        class="bg-white border border-gray-200 rounded-lg p-6 mb-8"
      >
        <div class="flex items-center justify-between mb-4">
          <div>
            <h3 class="text-lg font-semibold text-gray-900">
              {{ latestOrderTitle() }}
            </h3>
            <p class="text-sm text-gray-500 mt-1">
              Order #{{ latestOrder.displayOrderId || latestOrder.id }} &middot; {{ formatDate(latestOrder.createdAt) }}
            </p>
          </div>
          <div class="flex items-center gap-3">
            <span
              v-if="latestOrder.pickupTime"
              class="text-sm text-gray-600"
            >
              Pickup: {{ formatPickupTime(latestOrder.pickupTime) }}
            </span>
            <span :class="statusClass(latestOrder.status)">
              {{ latestOrder.status.charAt(0).toUpperCase() + latestOrder.status.slice(1) }}
            </span>
          </div>
        </div>

        <!-- Items with images -->
        <div class="space-y-3 mb-4">
          <div
            v-for="item in latestOrder.items"
            :key="item.id"
            class="flex items-center gap-4"
          >
            <img
              :src="item.image"
              :alt="getItemName(item.menuItemId)"
              class="w-14 h-14 rounded-lg object-cover"
            >
            <div class="flex-1 min-w-0">
              <div class="text-sm font-medium text-gray-900">
                {{ getItemName(item.menuItemId) }}
              </div>
              <div
                v-if="item.selectedOptions.length > 0"
                class="text-xs text-gray-500"
              >
                <span
                  v-for="opt in item.selectedOptions"
                  :key="opt.groupName"
                  class="mr-2"
                >
                  {{ opt.groupName }}: {{ opt.choices.map(c => c.name).join(', ') }}
                </span>
              </div>
              <div
                v-if="item.specialInstructions"
                class="text-xs text-blue-600 italic"
              >
                "{{ item.specialInstructions }}"
              </div>
            </div>
            <div class="text-sm text-gray-600">
              x{{ item.quantity }}
            </div>
            <div class="text-sm font-medium text-gray-900 w-16 text-right">
              ${{ (item.price * item.quantity).toFixed(2) }}
            </div>
          </div>
        </div>

        <!-- Totals -->
        <div class="border-t pt-3 space-y-1">
          <div
            v-if="latestOrder.originalAmount && latestOrder.couponDiscountAmount && latestOrder.couponDiscountAmount > 0"
            class="flex justify-between text-sm text-gray-600"
          >
            <span>Subtotal</span>
            <span>${{ latestOrder.originalAmount.toFixed(2) }}</span>
          </div>
          <div
            v-if="latestOrder.couponDiscountAmount && latestOrder.couponDiscountAmount > 0"
            class="flex justify-between text-sm text-green-600"
          >
            <span>Discount</span>
            <span>-${{ latestOrder.couponDiscountAmount.toFixed(2) }}</span>
          </div>
          <div
            v-if="latestOrder.taxAmount && latestOrder.taxAmount > 0"
            class="flex justify-between text-sm text-gray-600"
          >
            <span>Tax</span>
            <span>${{ latestOrder.taxAmount.toFixed(2) }}</span>
          </div>
          <div
            v-if="latestOrder.taxDetails.length > 0 && latestOrder.taxAmount && latestOrder.taxAmount > 0"
            class="pl-4 space-y-0.5"
          >
            <div
              v-for="tax in latestOrder.taxDetails"
              :key="tax.categoryName"
              class="flex justify-between text-xs text-gray-400"
            >
              <span>{{ tax.categoryName }} ({{ (Math.round(tax.rate * 10000) / 100).toFixed(2) }}%)</span>
              <span>${{ tax.taxAmount.toFixed(2) }}</span>
            </div>
          </div>
          <div class="flex justify-between text-base font-bold text-gray-900 pt-1">
            <span>Total</span>
            <span>${{ latestOrder.orderTotal.toFixed(2) }}</span>
          </div>
        </div>
      </div>

      <!-- Older Orders (table) -->
      <div v-if="olderOrders.length > 0">
        <h3 class="text-lg font-semibold text-gray-900 mb-3">
          Previous Orders
        </h3>
        <div class="bg-white border border-gray-200 rounded-lg overflow-hidden">
          <table class="w-full text-sm">
            <thead>
              <tr class="text-left text-gray-500 border-b border-gray-200 bg-gray-50">
                <th class="px-4 py-3">
                  Order
                </th>
                <th class="px-4 py-3">
                  Date
                </th>
                <th class="px-4 py-3">
                  Items
                </th>
                <th class="px-4 py-3">
                  Status
                </th>
                <th class="px-4 py-3 text-right">
                  Total
                </th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="order in olderOrders"
                :key="order.id"
                class="border-b border-gray-100"
              >
                <td class="px-4 py-3 font-medium text-gray-900">
                  #{{ order.displayOrderId || order.id }}
                </td>
                <td class="px-4 py-3 text-gray-600">
                  {{ formatDate(order.createdAt) }}
                </td>
                <td class="px-4 py-3 text-gray-600">
                  {{ order.items.map(i => `${getItemName(i.menuItemId)} x${i.quantity}`).join(', ') }}
                </td>
                <td class="px-4 py-3">
                  <span :class="statusClass(order.status)">
                    {{ order.status.charAt(0).toUpperCase() + order.status.slice(1) }}
                  </span>
                </td>
                <td class="px-4 py-3 text-right font-medium text-gray-900">
                  ${{ order.orderTotal.toFixed(2) }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </template>
  </div>
</template>
