<script setup lang="ts">
import { ref, computed } from 'vue'
import { useCustomerStore, type Customer } from '~/stores/customerStore'
import { format, parseISO } from 'date-fns'

const customerStore = useCustomerStore()

// Modal states
const showNewSubscriberModal = ref(false)
const showAddBalanceModal = ref(false)
const currentStep = ref(1)
const selectedCustomerId = ref<string | null>(null)

// Form data
const formData = ref({
  name: '',
  email: '',
  phone: '',
  address: '',
  weeklyBottles: 1,
  initialBalance: 0
})

const selectedCustomer = ref<Customer | null>(null)

// Computed minimum balance
const minimumBalance = computed(() => {
  return formData.value.weeklyBottles * 4.25 * 4
})

// Format date
const formatDate = (dateString: string) => {
  if (!dateString) return ''
  return format(parseISO(dateString), 'MMM d, yyyy')
}

// Get status badge class
const getStatusBadgeClass = (status: string) => {
  switch (status) {
    case 'active':
      return 'badge badge-success'
    case 'paused':
      return 'badge badge-warning'
    case 'suspended-low-balance':
    case 'suspended-missed-pickups':
      return 'badge badge-danger'
    default:
      return 'badge'
  }
}

// Format status text
const formatStatus = (status: string) => {
  switch (status) {
    case 'suspended-low-balance':
      return 'Suspended - Low Balance'
    case 'suspended-missed-pickups':
      return 'Suspended - Missed Pickups'
    default:
      return status.charAt(0).toUpperCase() + status.slice(1)
  }
}

// Search for existing customer
const searchCustomer = () => {
  const customer = customerStore.getAllCustomers.find(
    c => c.email.toLowerCase() === formData.value.email.toLowerCase()
  )

  if (customer) {
    selectedCustomerId.value = customer.id
    selectedCustomer.value = customer
    formData.value = {
      ...formData.value,
      name: customer.name,
      phone: customer.phone,
      address: customer.address
    }
  } else {
    selectedCustomerId.value = null
    selectedCustomer.value = null
  }

  currentStep.value = 2
}

// Add new subscriber
const addNewSubscriber = () => {
  const subscriptionData = {
    status: 'active' as const,
    weeklyBottles: formData.value.weeklyBottles,
    balance: formData.value.initialBalance,
    subscriptionStartDate: new Date().toISOString(),
    lastPickupDate: null,
    missedPickups: 0,
    nextPickupDate: null,
    skipNextPickup: false
  }

  customerStore.addSubscriber(
    selectedCustomerId.value,
    {
      name: formData.value.name,
      email: formData.value.email,
      phone: formData.value.phone,
      address: formData.value.address
    },
    subscriptionData
  )

  // Reset form and close modal
  formData.value = {
    name: '',
    email: '',
    phone: '',
    address: '',
    weeklyBottles: 1,
    initialBalance: 0
  }
  currentStep.value = 1
  showNewSubscriberModal.value = false
}

// Add balance form data
const addBalanceData = ref({
  customerId: '',
  amount: 0
})

// Add balance to subscriber
const addBalance = () => {
  customerStore.updateSubscriberBalance(
    addBalanceData.value.customerId,
    addBalanceData.value.amount
  )

  // Reset form and close modal
  addBalanceData.value = {
    customerId: '',
    amount: 0
  }
  showAddBalanceModal.value = false
}

// Toggle skip next pickup
const toggleSkipPickup = (customerId: string) => {
  customerStore.toggleSkipNextPickup(customerId)
}

// Update subscription status
const updateStatus = (customerId: string, status: 'active' | 'paused') => {
  const nextPickupDate = status === 'paused'
    ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
    : new Date().toISOString()

  customerStore.updateSubscriptionStatus(customerId, status, nextPickupDate)
}
definePageMeta({
  layout: 'dashboard'
})
</script>

<template>
  <div>
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
      <h1 class="text-2xl font-bold text-gray-900">Subscriptions</h1>
      <div class="mt-3 sm:mt-0 space-x-4">
        <button
          @click="showNewSubscriberModal = true"
          class="btn-primary"
        >
          Add New Subscriber
        </button>
        <button
          @click="showAddBalanceModal = true"
          class="btn-secondary"
        >
          Add Balance
        </button>
        <router-link to="/admin" class="btn-secondary">
          Back to Dashboard
        </router-link>
      </div>
    </div>

    <!-- Subscribers Table -->
    <div class="card">
      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
          <tr>
            <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Subscriber</th>
            <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
            <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Weekly Bottles</th>
            <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Balance</th>
            <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Next Pickup</th>
            <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
          </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
          <tr v-for="subscriber in customerStore.getAllSubscribers" :key="subscriber.id" class="hover:bg-gray-50">
            <td class="px-4 py-4">
              <div class="flex items-center">
                <div>
                  <div class="text-sm font-medium text-gray-900">{{ subscriber.name }}</div>
                  <div class="text-sm text-gray-500">{{ subscriber.email }}</div>
                </div>
              </div>
            </td>
            <td class="px-4 py-4 whitespace-nowrap">
                <span :class="getStatusBadgeClass(subscriber.subscription?.status || '')">
                  {{ formatStatus(subscriber.subscription?.status || '') }}
                </span>
            </td>
            <td class="px-4 py-4 whitespace-nowrap">
              <div class="text-sm text-gray-900">{{ subscriber.subscription?.weeklyBottles }} x 1/2 Gallon</div>
            </td>
            <td class="px-4 py-4 whitespace-nowrap">
              <div class="text-sm text-gray-900">${{ subscriber.subscription?.balance.toFixed(2) }}</div>
            </td>
            <td class="px-4 py-4 whitespace-nowrap">
              <div class="text-sm text-gray-900">
                <template v-if="subscriber.subscription?.nextPickupDate">
                  {{ formatDate(subscriber.subscription.nextPickupDate) }}
                  <span v-if="subscriber.subscription.skipNextPickup" class="text-warning-dark">(Skipped)</span>
                </template>
                <span v-else class="text-gray-500">Not scheduled</span>
              </div>
            </td>
            <td class="px-4 py-4 whitespace-nowrap">
              <div class="flex space-x-2">
                <router-link
                  :to="`/admin/customers/${subscriber.id}`"
                  class="text-primary hover:text-primary-dark"
                >
                  View
                </router-link>
                <button
                  v-if="subscriber.subscription?.status === 'active'"
                  @click="toggleSkipPickup(subscriber.id)"
                  class="text-warning-dark hover:text-warning"
                >
                  {{ subscriber.subscription?.skipNextPickup ? 'Unskip' : 'Skip' }} Next
                </button>
                <button
                  v-if="subscriber.subscription?.status === 'active'"
                  @click="updateStatus(subscriber.id, 'paused')"
                  class="text-warning-dark hover:text-warning"
                >
                  Pause
                </button>
                <button
                  v-if="subscriber.subscription?.status === 'paused'"
                  @click="updateStatus(subscriber.id, 'active')"
                  class="text-success-dark hover:text-success"
                >
                  Resume
                </button>
              </div>
            </td>
          </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- New Subscriber Modal -->
    <div v-if="showNewSubscriberModal" class="fixed inset-0 z-50 overflow-y-auto">
      <div class="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div class="fixed inset-0 transition-opacity">
          <div class="absolute inset-0 bg-gray-500 opacity-75"></div>
        </div>

        <span class="hidden sm:inline-block sm:align-middle sm:h-screen"></span>&#8203;

        <div class="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full sm:p-6">
          <div>
            <h3 class="text-lg font-medium leading-6 text-gray-900 mb-4">
              {{ currentStep === 1 ? 'Add New Subscriber' : 'Subscription Details' }}
            </h3>

            <!-- Step 1: Customer Information -->
            <div v-if="currentStep === 1" class="space-y-4">
              <div>
                <label class="label">Email</label>
                <input type="email" v-model="formData.email" class="input" required>
              </div>

              <div class="flex justify-end">
                <button
                  @click="searchCustomer"
                  class="btn-primary"
                  :disabled="!formData.email"
                >
                  Next
                </button>
              </div>
            </div>

            <!-- Step 2: Subscription Details -->
            <div v-else class="space-y-4">
              <div v-if="selectedCustomer">
                <p class="text-sm text-gray-500 mb-4">
                  Existing customer found. Subscription will be added to their account.
                </p>
              </div>

              <div>
                <label class="label">Name</label>
                <input type="text" v-model="formData.name" class="input" required>
              </div>

              <div>
                <label class="label">Phone</label>
                <input type="tel" v-model="formData.phone" class="input">
              </div>

              <div>
                <label class="label">Address</label>
                <input type="text" v-model="formData.address" class="input">
              </div>

              <div>
                <label class="label">Weekly Bottles (1/2 Gallon White Milk)</label>
                <input
                  type="number"
                  v-model="formData.weeklyBottles"
                  class="input"
                  min="1"
                  required
                  @input="formData.initialBalance = minimumBalance"
                >
              </div>

              <div>
                <label class="label">Initial Balance</label>
                <div class="text-sm text-gray-500 mb-2">
                  Minimum suggested balance: ${{ minimumBalance.toFixed(2) }} (4 weeks)
                </div>
                <input
                  type="number"
                  v-model="formData.initialBalance"
                  class="input"
                  min="0"
                  step="0.01"
                  required
                >
              </div>

              <div class="flex justify-end space-x-3">
                <button
                  @click="currentStep = 1"
                  class="btn-secondary"
                >
                  Back
                </button>
                <button
                  @click="addNewSubscriber"
                  class="btn-primary"
                  :disabled="!formData.name || !formData.email || formData.weeklyBottles < 1"
                >
                  Add Subscriber
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Add Balance Modal -->
    <div v-if="showAddBalanceModal" class="fixed inset-0 z-50 overflow-y-auto">
      <div class="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div class="fixed inset-0 transition-opacity">
          <div class="absolute inset-0 bg-gray-500 opacity-75"></div>
        </div>

        <span class="hidden sm:inline-block sm:align-middle sm:h-screen"></span>&#8203;

        <div class="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full sm:p-6">
          <div>
            <h3 class="text-lg font-medium leading-6 text-gray-900 mb-4">Add Balance</h3>

            <div class="space-y-4">
              <div>
                <label class="label">Subscriber</label>
                <select v-model="addBalanceData.customerId" class="select" required>
                  <option value="">Select a subscriber</option>
                  <option
                    v-for="subscriber in customerStore.getAllSubscribers"
                    :key="subscriber.id"
                    :value="subscriber.id"
                  >
                    {{ subscriber.name }}
                  </option>
                </select>
              </div>

              <div>
                <label class="label">Amount</label>
                <input
                  type="number"
                  v-model="addBalanceData.amount"
                  class="input"
                  min="0"

                  step="0.01"
                  required
                >
              </div>

              <div class="flex justify-end space-x-3">
                <button
                  @click="showAddBalanceModal = false"
                  class="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  @click="addBalance"
                  class="btn-primary"
                  :disabled="!addBalanceData.customerId || addBalanceData.amount <= 0"
                >
                  Add Balance
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>