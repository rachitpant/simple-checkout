<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import type { CancelOrderResponse, Refund, OrderWithItems } from '~~/types'
import { useCustomerStore } from '~/stores/customerStore'
import { showInfoToast } from '~/utils/toast'

const route = useRoute()
const router = useRouter()
const orderId = parseInt(route.params.id as string)
const menuStore = useMenuStore()
menuStore.fetchInventory()
const customerStore = useCustomerStore()
customerStore.fetchCustomers()

// Order fetched directly — not from the shared store
const order = ref<OrderWithItems | null>(null)
const orderLoading = ref(true)

const goBack = () => {
  // If there's browser history, go back (preserves filters/state on previous page)
  if (window.history.length > 1) {
    router.back()
  }
  else {
    navigateTo('/admin/orders')
  }
}

// Tax details
const showTaxDetails = ref(route.query.showTaxDetails === 'true')

interface TaxDetail { categoryId: number, categoryName: string, rate: number, taxableAmount: number, taxAmount: number }

function parseTaxJson(json: string | null | undefined): TaxDetail[] {
  if (!json) return []
  try { return JSON.parse(json as string) }
  catch { return [] }
}

const parsedTaxDetails = computed<TaxDetail[]>(() => parseTaxJson(order.value?.taxDetails))
const parsedTipTaxDetails = computed<TaxDetail[]>(() => parseTaxJson(order.value?.tipTaxDetails))
const parsedServiceChargeTaxDetails = computed<TaxDetail[]>(() => parseTaxJson(order.value?.serviceChargeTaxDetails))

const allTaxDetails = computed(() => [
  ...parsedTaxDetails.value,
  ...parsedTipTaxDetails.value.map(t => ({ ...t, categoryName: `${t.categoryName} (on tip)` })),
  ...parsedServiceChargeTaxDetails.value.map(t => ({ ...t, categoryName: `${t.categoryName} (on service charge)` }))
])

const totalTaxDisplay = computed(() => {
  if (!order.value) return 0
  return (order.value.taxAmount || 0)
    + (order.value.serviceChargeTaxAmount || 0)
    + (order.value.tipTaxAmount || 0)
})

// Get customer
const customer = computed(() => {
  if (!order.value || !order.value.userId) return null
  return customerStore.getCustomerById(order.value.userId)
})

// Refunds data
const refunds = ref<Refund[]>([])
const refundsLoading = ref(false)
// used in confirmation modal when issuing refund manually
const refundAmount = ref<number>(0)
const refundFullBalance = ref(true)
const refundReason = ref<string>('')

// Computed property for remaining balance that can be refunded
const remainingBalance = computed(() => {
  if (!order.value) return 0
  return order.value.orderTotal - totalOrderRefunds.value
})

// Fetch refunds for this order
const fetchRefunds = async () => {
  if (!order.value) return

  try {
    refundsLoading.value = true
    refunds.value = await $fetch<Refund[]>(`/api/admin/orders/${order.value.id}/refunds`)
  }
  catch (error) {
    console.error('Error fetching refunds:', error)
  }
  finally {
    refundsLoading.value = false
  }
}

// Computed properties for refund calculations
const orderItemRefunds = computed(() => {
  return refunds.value.reduce((acc, refund) => {
    if (refund.orderItemId) {
      acc[refund.orderItemId] = (acc[refund.orderItemId] || 0) + refund.amount
    }
    return acc
  }, {} as Record<number, number>)
})

const totalOrderRefunds = computed(() => {
  return refunds.value.reduce((sum, refund) => sum + refund.amount, 0)
})

const hasRefunds = computed(() => refunds.value && refunds.value.length > 0)
const hasSomeItemRefunds = computed(() => orderItemRefunds.value && Object.values(orderItemRefunds.value).some(amount => amount > 0))

// Get refund amount for specific order item
const getItemRefundAmount = (itemId: number) => {
  return orderItemRefunds.value[itemId] || 0
}

// Modal states
const isConfirmModalOpen = ref(false)
const actionType = ref<'complete' | 'cancel' | 'refund' | null>(null)

// Open confirm modal
const openConfirmModal = (action: 'complete' | 'cancel' | 'refund') => {
  actionType.value = action
  if (action === 'refund') {
    refundFullBalance.value = true
    refundAmount.value = remainingBalance.value
    refundReason.value = ''
  }
  isConfirmModalOpen.value = true
}

watch(refundFullBalance, (newValue) => {
  if (newValue) {
    refundAmount.value = remainingBalance.value
  }
  else {
    refundAmount.value = 0
  }
})

// Close confirm modal
const closeConfirmModal = () => {
  isConfirmModalOpen.value = false
  actionType.value = null
}

// Update the processAction function:
const processAction = async () => {
  if (!order.value || !actionType.value) return

  try {
    let newStatus: 'preparing' | 'ready' | 'completed' | 'cancelled' | 'refunded' | 'partly-refunded'

    switch (actionType.value) {
      case 'preparing':
        await $fetch(`/api/admin/orders/${order.value.id}/fulfill`, {
          method: 'POST',
          body: { status: 'preparing' }
        })
        newStatus = 'preparing'
        break
      case 'ready':
        await $fetch(`/api/admin/orders/${order.value.id}/fulfill`, {
          method: 'POST',
          body: { status: 'ready' }
        })
        newStatus = 'ready'
        break
      case 'complete':
        await $fetch(`/api/admin/orders/${order.value.id}/fulfill`, {
          method: 'POST'
        })
        newStatus = 'completed'
        break
      case 'cancel':
        const cancelResponse = await $fetch<CancelOrderResponse>(`/api/admin/orders/${order.value.id}/cancel`, {
          method: 'POST'
        })
        newStatus = 'cancelled'

        // Show toast with refund information
        if (cancelResponse.refundProcessed && cancelResponse.refundAmount > 0) {
          showInfoToast(`Order cancelled and refunded $${cancelResponse.refundAmount.toFixed(2)}`)
          // Refresh refunds data
          await fetchRefunds()
        }
        else {
          showInfoToast('Order cancelled successfully.')
        }
        break
      case 'refund':
        const refundResponse = await $fetch(`/api/admin/orders/${order.value.id}/refund`, {
          method: 'POST',
          body: {
            amount: refundAmount.value,
            reason: refundReason.value || 'Manual refund by admin'
          }
        })

        // Determine new status based on refund amount
        const totalAfterRefund = totalOrderRefunds.value + refundAmount.value
        if (totalAfterRefund >= order.value.orderTotal) {
          newStatus = 'refunded'
        }
        else {
          newStatus = 'partly-refunded'
        }

        showInfoToast(`Refund of $${refundAmount.value.toFixed(2)} processed successfully`)

        // Refresh refunds data
        await fetchRefunds()
        break
      default:
        return
    }

    order.value.status = newStatus
  }
  catch (error) {
    console.error('Error processing action:', error)
    // Handle error appropriately
  }

  closeConfirmModal()
}

// Get action text
const getActionText = computed(() => {
  if (!actionType.value) return ''

  switch (actionType.value) {
    case 'preparing':
      return 'mark this order as preparing'
    case 'ready':
      return 'mark this order as ready for pickup'
    case 'complete':
      return 'fulfill this order'
    case 'cancel':
      return 'cancel this order'
    case 'refund':
      return 'issue a refund for this order'
    default:
      return ''
  }
})

// Check if action is available
const canPrepare = computed(() => order.value?.status === 'pending')
const canReady = computed(() => order.value?.status === 'preparing')
const canFulfill = computed(() => order.value?.status === 'ready' || order.value?.status === 'preparing' || order.value?.status === 'pending')
const canCancel = computed(() => !['cancelled', 'completed'].includes(order.value?.status || ''))
// always allow refund , unless its cancelled and remaining balance is 0
const canRefund = computed(() => order.value?.status !== 'cancelled' || remainingBalance.value !== 0)

// Get status badge class
const getStatusBadgeClass = computed(() => {
  if (!order.value) return ''

  switch (order.value.status) {
    case 'pending':
      return 'bg-yellow-100 text-yellow-800'
    case 'preparing':
      return 'bg-secondary-superlight text-secondary-dark'
    case 'ready':
      return 'bg-success-light text-success-dark'
    case 'completed':
      return 'bg-success-light text-success-dark'
    case 'cancelled':
      return 'bg-red-100 text-red-800'
    case 'refunded':
      return 'bg-red-100 text-red-800'
    case 'partly-refunded':
      return 'bg-orange-100 text-orange-800'
    default:
      return 'bg-gray-100 text-gray-800'
  }
})

// Format pickup time for display
const formattedPickupTime = computed(() => {
  if (!order.value?.pickupTime) return null
  const d = new Date(order.value.pickupTime)
  return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
})

function formatOrderDate(timestamp: number | Date | string): string {
  try {
    let date: Date
    if (typeof timestamp === 'number') date = new Date(timestamp < 1e12 ? timestamp * 1000 : timestamp)
    else if (typeof timestamp === 'string') date = new Date(timestamp)
    else date = timestamp
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })
  }
  catch { return 'Invalid date' }
}

const getRefundedItemName = (orderItemId: number | null) => {
  if (!order.value) return 'Unknown Item'

  const orderItem = order.value.items.find(item => item.id === orderItemId)
  if (!orderItem) return 'Unknown Item'

  // Get the product name from inventory
  const product = menuStore.getItemById(orderItem.menuItemId)
  return product?.name || 'Unknown Item'
}

// Load data on mount
onMounted(async () => {
  try {
    const { data } = await $fetch<{ data: OrderWithItems }>(`/api/admin/orders/${orderId}`)
    order.value = data
    await fetchRefunds()
  }
  catch (err) {
    console.error('Failed to load order:', err)
  }
  finally {
    orderLoading.value = false
  }
})

definePageMeta({
  layout: 'dashboard'
})
</script>

<template>
  <div v-if="order">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
      <div>
        <div class="flex items-center mb-1">
          <h1 class="text-2xl font-bold text-gray-900 mr-3">
            Order #{{ order.displayOrderId || order.id }}
          </h1>
          <a
            v-if="order.paymentIntentId"
            :href="`https://dashboard.stripe.com/payments/${order.paymentIntentId}`"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center text-primary hover:text-primary-dark transition-colors mr-3"
            title="View in Stripe Dashboard"
          >
            <svg
              class="w-4 h-4 mr-1"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
              />
            </svg>
            Stripe
          </a>
          <span :class="['px-2 inline-flex text-xs leading-5 font-semibold rounded-full', getStatusBadgeClass]">
            {{ order.status.charAt(0).toUpperCase() + order.status.slice(1) }}
          </span>
        </div>
        <p class="text-gray-500">
          {{ formatOrderDate(order.createdAt) }}
        </p>
      </div>

      <div class="mt-4 sm:mt-0 flex flex-wrap gap-2">
        <button
          v-if="canPrepare"
          class="bg-secondary text-white px-4 py-2 rounded-md hover:bg-secondary-dark transition-colors"
          @click="openConfirmModal('preparing')"
        >
          Start Preparing
        </button>
        <button
          v-if="canReady"
          class="bg-success text-white px-4 py-2 rounded-md hover:bg-success-dark transition-colors"
          @click="openConfirmModal('ready')"
        >
          Mark Ready
        </button>
        <button
          v-if="canFulfill"
          class="bg-success-dark text-white px-4 py-2 rounded-md hover:bg-green-800 transition-colors"
          @click="openConfirmModal('complete')"
        >
          Complete Order
        </button>
        <button
          v-if="canCancel"
          class="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 transition-colors"
          @click="openConfirmModal('cancel')"
        >
          Cancel Order
        </button>
        <button
          v-if="canRefund"
          class="bg-yellow-600 text-white px-4 py-2 rounded-md hover:bg-yellow-700 transition-colors"
          @click="openConfirmModal('refund')"
        >
          Issue Refund
        </button>
        <button
          class="bg-gray-200 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-300 transition-colors"
          @click="goBack"
        >
          Back
        </button>
      </div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
      <!-- Order Summary -->
      <div class="bg-white shadow rounded-lg p-6 md:col-span-2">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">
          Order Summary
        </h2>
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Product
                </th>
                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Price
                </th>
                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Quantity
                </th>
                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total
                </th>
                <th
                  v-if="hasSomeItemRefunds"
                  class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Refunded
                </th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <template
                v-for="item in order.items"
                :key="item.id"
              >
                <tr class="hover:bg-gray-50">
                  <td class="px-4 py-4">
                    <div class="flex items-center">
                      <div class="h-10 w-10 flex-shrink-0 mr-3">
                        <img
                          :src="item.image"
                          :alt="menuStore.getItemById(item.menuItemId)?.name"
                          class="h-10 w-10 object-contain"
                        >
                      </div>
                      <div>
                        <div class="text-sm font-medium text-gray-900">
                          {{ menuStore.getItemById(item.menuItemId)?.name }}
                        </div>
                        <template v-if="item.selectedOptions">
                          <div
                            v-for="opt in (typeof item.selectedOptions === 'string' ? JSON.parse(item.selectedOptions) : item.selectedOptions)"
                            :key="opt.groupName"
                            class="text-xs text-gray-500 mt-0.5"
                          >
                            <span class="font-medium">{{ opt.groupName }}:</span>
                            {{ opt.choices.map((c: any) => c.name + (c.price > 0 ? ` (+$${c.price.toFixed(2)})` : '')).join(', ') }}
                          </div>
                        </template>
                        <div
                          v-if="item.specialInstructions"
                          class="text-xs text-blue-600 italic mt-0.5"
                        >
                          {{ item.specialInstructions }}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td class="px-4 py-4 whitespace-nowrap">
                    <div class="text-sm text-gray-900">
                      ${{ item.price.toFixed(2) }}
                    </div>
                  </td>
                  <td class="px-4 py-4 whitespace-nowrap">
                    <div class="text-sm text-gray-900">
                      {{ item.quantity }}
                    </div>
                  </td>
                  <td class="px-4 py-4 whitespace-nowrap">
                    <div class="text-sm font-medium text-gray-900">
                      ${{ (item.price * item.quantity).toFixed(2) }}
                    </div>
                  </td>
                  <td
                    v-if="hasSomeItemRefunds"
                    class="px-4 py-4 whitespace-nowrap"
                  >
                    <div class="text-sm text-red-600">
                      {{ getItemRefundAmount(item.id) > 0 ? `-$${getItemRefundAmount(item.id).toFixed(2)}` : '-' }}
                    </div>
                  </td>
                </tr>
                <tr
                  v-if="showTaxDetails && item.taxDetails && item.taxDetails !== 'null'"
                  class="bg-gray-50"
                >
                  <td
                    :colspan="hasSomeItemRefunds ? 5 : 4"
                    class="px-4 py-1 text-xs text-gray-500"
                  >
                    <span
                      v-for="(tax, ti) in (typeof item.taxDetails === 'string' ? JSON.parse(item.taxDetails) : [])"
                      :key="ti"
                      class="mr-3"
                    >
                      {{ tax.categoryName }} ({{ (Math.round(tax.rate * 10000) / 100).toFixed(2) }}%): ${{ tax.taxAmount.toFixed(2) }}
                    </span>
                  </td>
                </tr>
              </template>
            </tbody>
            <tfoot>
              <template v-if="order.couponDiscountAmount && order.couponDiscountAmount > 0">
                <tr>
                  <td
                    :colspan="hasSomeItemRefunds ? 4 : 3"
                    class="px-4 py-3 text-right font-medium text-gray-900"
                  >
                    Total without discount:
                  </td>
                  <td class="px-4 py-3 font-medium text-gray-900">
                    ${{ order.originalAmount }}
                  </td>
                </tr>
                <tr>
                  <td
                    :colspan="hasSomeItemRefunds ? 4 : 3"
                    class="px-4 py-3 text-right font-medium text-gray-900"
                  >
                    Discount applied:
                  </td>
                  <td class="px-4 py-3 font-medium text-gray-900">
                    ${{ order.couponDiscountAmount }}<br>
                    <div class="text-sm font-medium text-gray-900 font-mono bg-gray-100 px-2 py-1 rounded inline-block">
                      {{ order.couponCode?.toUpperCase() }}
                    </div>
                  </td>
                </tr>
              </template>
              <tr v-if="totalTaxDisplay > 0">
                <td
                  :colspan="hasSomeItemRefunds ? 4 : 3"
                  class="px-4 py-3 text-right font-medium text-gray-900"
                >
                  Tax:
                  <button
                    v-if="allTaxDetails.length > 0"
                    class="text-xs text-primary hover:text-primary-dark ml-1 font-normal"
                    @click="showTaxDetails = !showTaxDetails"
                  >
                    {{ showTaxDetails ? 'hide details' : 'show details' }}
                  </button>
                </td>
                <td class="px-4 py-3 font-medium text-green-700">
                  ${{ totalTaxDisplay.toFixed(2) }}
                </td>
              </tr>
              <template v-if="showTaxDetails && allTaxDetails.length > 0">
                <tr
                  v-for="tax in allTaxDetails"
                  :key="tax.categoryId + tax.categoryName"
                  class="text-sm"
                >
                  <td
                    :colspan="hasSomeItemRefunds ? 4 : 3"
                    class="px-4 py-1 text-right text-gray-500"
                  >
                    {{ tax.categoryName }} ({{ (Math.round(tax.rate * 10000) / 100).toFixed(2) }}%)
                  </td>
                  <td class="px-4 py-1 text-green-600 text-sm">
                    ${{ tax.taxAmount.toFixed(2) }}
                  </td>
                </tr>
              </template>
              <tr v-if="order.serviceChargeAmount && order.serviceChargeAmount > 0">
                <td
                  :colspan="hasSomeItemRefunds ? 4 : 3"
                  class="px-4 py-3 text-right font-medium text-gray-900"
                >
                  Service Charge:
                </td>
                <td class="px-4 py-3 font-medium text-green-700">
                  ${{ order.serviceChargeAmount.toFixed(2) }}
                </td>
              </tr>
              <tr v-if="order.tipAmount && order.tipAmount > 0">
                <td
                  :colspan="hasSomeItemRefunds ? 4 : 3"
                  class="px-4 py-3 text-right font-medium text-gray-900"
                >
                  {{ order.serviceChargeAmount && order.serviceChargeAmount > 0 ? 'Tip' : 'Tip / Gratuity' }}:
                </td>
                <td class="px-4 py-3 font-medium text-green-700">
                  ${{ order.tipAmount.toFixed(2) }}
                </td>
              </tr>
              <tr>
                <td
                  :colspan="hasSomeItemRefunds ? 4 : 3"
                  class="px-4 py-3 text-right font-medium text-gray-900"
                >
                  Total:
                </td>
                <td class="px-4 py-3 font-medium text-gray-900">
                  ${{ order.orderTotal.toFixed(2) }} <br>{{ order.orderTotal == 0.5 ? '(minimum)' : '' }}
                </td>
              </tr>
              <tr v-if="hasRefunds">
                <td
                  :colspan="hasSomeItemRefunds ? 4 : 3"
                  class="px-4 py-3 text-right font-medium text-gray-900"
                >
                  Total Refunded:
                </td>
                <td class="px-4 py-3 font-medium text-red-600">
                  ${{ totalOrderRefunds.toFixed(2) }}
                </td>
              </tr>
              <tr v-if="hasRefunds">
                <td
                  :colspan="hasSomeItemRefunds ? 4 : 3"
                  class="px-4 py-3 text-right font-medium text-gray-900 border-t border-gray-300"
                >
                  Net Total:
                </td>
                <td class="px-4 py-3 font-medium text-gray-900 border-t border-gray-300">
                  ${{ (order.orderTotal - totalOrderRefunds).toFixed(2) }}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      <!-- Customer Information -->
      <div class="bg-white shadow rounded-lg p-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">
          Customer Information
        </h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <!-- Order Contact -->
          <div>
            <h3 class="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
              Order Contact
            </h3>
            <p class="text-sm text-gray-900">
              {{ order.name }}
            </p>
            <p class="text-sm text-gray-600">
              {{ order.email }}
            </p>
            <p class="text-sm text-gray-600">
              {{ order.phoneNumber || '-' }}
            </p>
            <p
              v-if="formattedPickupTime"
              class="text-sm text-gray-900 font-medium mt-6"
            >
              Pickup &#128339;: {{ formattedPickupTime }}
            </p>
          </div>

          <!-- Account Profile (only if registered and differs) -->
          <div v-if="customer && order.userId">
            <h3 class="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
              Account Profile
            </h3>
            <p class="text-sm text-gray-900">
              <NuxtLink
                :to="`/admin/customers/${order.userId}`"
                class="text-primary hover:text-primary-dark"
              >
                {{ customer.name }}
              </NuxtLink>
            </p>
            <p class="text-sm text-gray-600">
              {{ customer.email }}
            </p>
            <p class="text-sm text-gray-600">
              {{ customer.phone || '-' }}
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- Refund History Section -->
    <div
      v-if="hasRefunds"
      class="bg-white shadow rounded-lg p-6 mb-6"
    >
      <h2 class="text-lg font-semibold text-gray-900 mb-4">
        Refund History
      </h2>
      <div
        v-if="refundsLoading"
        class="text-center py-4"
      >
        <p class="text-gray-500">
          Loading refunds...
        </p>
      </div>
      <div
        v-else-if="refunds && refunds.length === 0"
        class="text-center py-4"
      >
        <p class="text-gray-500">
          No refunds found for this order.
        </p>
      </div>
      <div
        v-else
        class="space-y-4"
      >
        <div
          v-for="refund in refunds"
          :key="refund.id"
          class="border border-gray-200 rounded-lg p-4 bg-gray-50"
        >
          <div class="flex justify-between items-start mb-2">
            <div>
              <h3 class="text-sm font-medium text-gray-900">
                Refund #{{ refund.id }}
              </h3>
              <p class="text-xs text-gray-500">
                {{ new Date(refund.refundInitiatedOn).toLocaleDateString() }} at {{ new Date(refund.refundInitiatedOn).toLocaleTimeString() }}
              </p>
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <p class="text-gray-600">
                <span class="font-medium">Type:</span>
                {{ refund.orderItemId ? 'Item Refund' : 'Order Refund' }}
              </p>
              <p class="text-gray-600">
                <span class="font-medium">Amount:</span>
                ${{ refund.amount }}
              </p>
              <p
                v-if="refund.orderItemId"
                class="text-gray-600"
              >
                <span class="font-medium">Item:</span>
                {{ getRefundedItemName(refund.orderItemId) }}
              </p>
              <p
                v-if="refund.refundReference"
                class="text-gray-600"
              >
                <span class="font-medium">Stripe ID:</span>
                {{ refund.refundReference }}
              </p>
            </div>
            <div>
              <p
                v-if="refund.reason"
                class="text-gray-600"
              >
                <span class="font-medium">Reason:</span>
                {{ refund.reason }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Confirmation Modal -->
    <div
      v-if="isConfirmModalOpen"
      class="fixed z-50 inset-0 overflow-y-auto"
      aria-labelledby="modal-title"
      role="dialog"
      aria-modal="true"
    >
      <div class="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div
          class="fixed inset-0 bg-gray-500/75 transition-opacity"
          aria-hidden="true"
        />
        <span
          class="hidden sm:inline-block sm:align-middle sm:h-screen"
          aria-hidden="true"
        >&#8203;</span>
        <div class="relative z-10 inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          <div class="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div class="sm:flex sm:items-start">
              <div class="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
                <h3
                  id="modal-title"
                  class="text-lg leading-6 font-medium text-gray-900"
                >
                  Confirm Action
                </h3>

                <!-- Cancel Action Content -->
                <div
                  v-if="actionType === 'cancel'"
                  class="mt-2"
                >
                  <p class="text-sm text-gray-500 mb-3">
                    Are you sure you want to {{ getActionText }}?
                  </p>
                  <div class="bg-yellow-50 border border-yellow-200 rounded-md p-3">
                    <div class="flex">
                      <div class="flex-shrink-0">
                        <svg
                          class="h-5 w-5 text-yellow-400"
                          viewBox="0 0 20 20"
                          fill="currentColor"
                        >
                          <path
                            fill-rule="evenodd"
                            d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                            clip-rule="evenodd"
                          />
                        </svg>
                      </div>
                      <div class="ml-3">
                        <p class="text-sm text-yellow-700">
                          <strong>All remaining balance will be refunded.</strong><br>
                          Refund amount: ${{ remainingBalance.toFixed(2) }}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Refund Action Content -->
                <div
                  v-else-if="actionType === 'refund'"
                  class="mt-2"
                >
                  <p class="text-sm text-gray-500 mb-4">
                    Issue a refund for this order:
                  </p>

                  <!-- Show existing refunds if any -->
                  <div
                    v-if="hasRefunds"
                    class="bg-secondary/10 border border-secondary/30 rounded-md p-3 mb-4"
                  >
                    <div class="flex">
                      <div class="flex-shrink-0">
                        <svg
                          class="h-5 w-5 text-secondary"
                          viewBox="0 0 20 20"
                          fill="currentColor"
                        >
                          <path
                            fill-rule="evenodd"
                            d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                            clip-rule="evenodd"
                          />
                        </svg>
                      </div>
                      <div class="ml-3">
                        <p class="text-sm text-secondary-dark">
                          Total refunds of <strong>${{ totalOrderRefunds.toFixed(2) }}</strong> were already issued for this order.
                        </p>
                      </div>
                    </div>
                  </div>

                  <!-- Refund options -->
                  <div class="space-y-4">
                    <div>
                      <label class="flex items-center">
                        <input
                          v-model="refundFullBalance"
                          type="radio"
                          :value="true"
                          name="refundType"
                          class="h-4 w-4 text-primary focus:ring-primary border-gray-300"
                        >
                        <span class="ml-2 text-sm text-gray-700">
                          Refund full remaining balance (${{ remainingBalance.toFixed(2) }})
                        </span>
                      </label>
                    </div>

                    <div>
                      <label class="flex items-center">
                        <input
                          v-model="refundFullBalance"
                          type="radio"
                          :value="false"
                          name="refundType"
                          class="h-4 w-4 text-primary focus:ring-primary border-gray-300"
                        >
                        <span class="ml-2 text-sm text-gray-700">
                          Refund specific amount
                        </span>
                      </label>
                    </div>

                    <!-- Custom amount input -->
                    <div
                      v-if="!refundFullBalance"
                      class="ml-6"
                    >
                      <label
                        for="refundAmount"
                        class="block text-sm font-medium text-gray-700 mb-1"
                      >
                        Refund Amount
                      </label>
                      <div class="relative">
                        <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <span class="text-gray-500 sm:text-sm">$</span>
                        </div>
                        <input
                          id="refundAmount"
                          v-model.number="refundAmount"
                          type="number"
                          step="0.01"
                          :max="remainingBalance"
                          min="0.01"
                          class="block w-full pl-7 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                          placeholder="0.00"
                        >
                      </div>
                      <p class="mt-1 text-xs text-gray-500">
                        Maximum refundable: ${{ remainingBalance.toFixed(2) }}
                      </p>
                    </div>

                    <!-- Refund reason input -->
                    <div>
                      <label
                        for="refundReason"
                        class="block text-sm font-medium text-gray-700 mb-1"
                      >
                        Reason for refund (optional)
                      </label>
                      <textarea
                        id="refundReason"
                        v-model="refundReason"
                        rows="3"
                        class="block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                        placeholder="Enter reason for refund..."
                      />
                      <p class="mt-1 text-xs text-gray-500">
                        This will be recorded with the refund for future reference
                      </p>
                    </div>
                  </div>
                </div>

                <!-- Default Action Content (for complete) -->
                <div
                  v-else
                  class="mt-2"
                >
                  <p class="text-sm text-gray-500">
                    Are you sure you want to {{ getActionText }}?
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div class="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
            <button
              type="button"
              :disabled="actionType === 'refund' && (!refundFullBalance && (refundAmount <= 0 || refundAmount > remainingBalance))"
              :class="[
                'w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 text-base font-medium text-white focus:outline-none focus:ring-2 focus:ring-offset-2 sm:ml-3 sm:w-auto sm:text-sm',
                actionType === 'refund' && (!refundFullBalance && (refundAmount <= 0 || refundAmount > remainingBalance))
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-primary hover:bg-primary-dark focus:ring-primary'
              ]"
              @click="processAction"
            >
              Confirm
            </button>
            <button
              type="button"
              class="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
              @click="closeConfirmModal"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
  <div
    v-else
    class="text-center py-12"
  >
    <p class="text-xl text-gray-600">
      Order not found.
    </p>
    <button
      class="mt-4 bg-primary text-white px-4 py-2 rounded-md hover:bg-primary-dark transition-colors"
      @click="goBack"
    >
      Back
    </button>
  </div>
</template>
