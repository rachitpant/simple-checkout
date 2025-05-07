<script setup lang="ts">
import { ref, computed } from 'vue'
import { format } from 'date-fns'

// Mock subscription data
const subscription = ref({
  status: 'active',
  weeklyBottles: 2,
  nextPickup: new Date(),
  balance: 85.00
})

const showSubscribeModal = ref(false)
const showPauseModal = ref(false)
const newSubscription = ref({
  weeklyBottles: 1
})

// Mock transaction history
const transactions = ref([
  {
    id: 'T1001',
    date: '2025-05-01T10:00:00Z',
    type: 'credit',
    description: 'Account Load',
    amount: 100.00,
    balance: 100.00,
    orderId: null
  },
  {
    id: 'T1002',
    date: '2025-05-04T09:00:00Z',
    type: 'debit',
    description: 'Weekly Pickup',
    amount: -8.50,
    balance: 91.50,
    orderId: '1001'
  },
  {
    id: 'T1003',
    date: '2025-05-11T09:00:00Z',
    type: 'debit',
    description: 'Weekly Pickup',
    amount: -8.50,
    balance: 83.00,
    orderId: '1002'
  },
  {
    id: 'T1004',
    date: '2025-05-25T14:30:00Z',
    type: 'credit',
    description: 'Account Load',
    amount: 50.00,
    balance: 133.00,
    orderId: null
  }
])

// Dummy dates for next 4 Saturdays
const nextFourSaturdays = ref([
  { date: new Date('2025-06-07'), isSkipped: false },
  { date: new Date('2025-06-14'), isSkipped: false },
  { date: new Date('2025-06-21'), isSkipped: false },
  { date: new Date('2025-06-28'), isSkipped: false }
])

// Calculate suggested balance
const suggestedBalance = computed(() => {
  return newSubscription.value.weeklyBottles * 4.25 * 4
})

const toggleSkip = (index: number) => {
  nextFourSaturdays.value[index].isSkipped = !nextFourSaturdays.value[index].isSkipped
}

const pauseSubscription = () => {
  subscription.value.status = 'paused'
  showPauseModal.value = false
}

const formatDate = (date: Date | string) => {
  if (typeof date === 'string') {
    date = new Date(date)
  }
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric'
  }).format(date)
}

const getAmountClass = (type: string) => {
  return type === 'credit' ? 'text-success' : 'text-danger'
}

definePageMeta({
  middleware: ['auth'],
  layout: 'account'
})
</script>

<template>
  <div class="space-y-8">
    <!-- Current Subscription Status -->
    <div v-if="subscription.status === 'active'" class="bg-white rounded-lg">
      <div class="space-y-6">
        <div>
          <h3 class="text-lg font-medium text-gray-900 pb-2 border-b-2 border-primary-light inline-block">Current Subscription</h3>
          <div class="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div class="bg-gray-50 p-4 rounded-lg">
              <dt class="text-sm font-medium text-gray-500">Weekly Bottles</dt>
              <dd class="mt-1 text-lg font-medium text-gray-900">
                {{ subscription.weeklyBottles }} x 1/2 Gallon White Milk
              </dd>
            </div>
            <div class="bg-gray-50 p-4 rounded-lg">
              <dt class="text-sm font-medium text-gray-500">Balance</dt>
              <dd class="mt-1 text-lg font-medium text-gray-900">
                ${{ subscription.balance.toFixed(2) }}
              </dd>
            </div>
          </div>
        </div>

        <!-- Next Pickups -->
        <div>
          <h3 class="text-lg font-medium text-gray-900 pb-2 border-b-2 border-primary-light inline-block mb-4">Upcoming Pickups</h3>
          <div class="space-y-3">
            <div v-for="(saturday, index) in nextFourSaturdays" :key="index"
              class="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
            >
              <span class="text-sm font-medium text-gray-900">{{ formatDate(saturday.date) }}</span>
              <button
                @click="toggleSkip(index)"
                :class="[
                  'text-sm font-medium px-3 py-1 rounded',
                  saturday.isSkipped
                    ? 'bg-warning-light text-warning-dark'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                ]"
              >
                {{ saturday.isSkipped ? 'Skipped' : 'Skip' }}
              </button>
            </div>
          </div>
        </div>

        <!-- Account History -->
        <div>
          <h3 class="text-lg font-medium text-gray-900 pb-2 border-b-2 border-primary-light inline-block mb-4">Account History</h3>
          <div class="overflow-x-auto">
            <table class="min-w-full divide-y divide-gray-200">
              <thead class="bg-gray-50">
                <tr>
                  <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                  <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                  <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                  <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Balance</th>
                  <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Order</th>
                </tr>
              </thead>
              <tbody class="bg-white divide-y divide-gray-200">
                <tr v-for="transaction in transactions" :key="transaction.id" class="hover:bg-gray-50">
                  <td class="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                    {{ formatDate(transaction.date) }}
                  </td>
                  <td class="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                    {{ transaction.description }}
                  </td>
                  <td class="px-4 py-4 whitespace-nowrap text-sm" :class="getAmountClass(transaction.type)">
                    {{ transaction.type === 'credit' ? '+' : '' }}${{ Math.abs(transaction.amount).toFixed(2) }}
                  </td>
                  <td class="px-4 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    ${{ transaction.balance.toFixed(2) }}
                  </td>
                  <td class="px-4 py-4 whitespace-nowrap text-sm">
                    <NuxtLink
                      v-if="transaction.orderId"
                      :to="`/account/orders/${transaction.orderId}`"
                      class="text-primary hover:text-primary-dark"
                    >
                      View Order
                    </NuxtLink>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Actions -->
        <div class="flex space-x-4">
          <button
            @click="showPauseModal = true"
            class="btn-warning"
          >
            Pause Subscription
          </button>
        </div>
      </div>
    </div>

    <!-- No Active Subscription -->
    <div v-else class="text-center py-8">
      <h3 class="text-lg font-medium text-gray-900 mb-2">No Active Subscription</h3>
      <p class="text-gray-500 mb-4">Subscribe to our weekly milk delivery service</p>
      <button
        @click="showSubscribeModal = true"
        class="btn-primary"
      >
        Start Subscription
      </button>
    </div>

    <!-- Subscribe Modal -->
    <div v-if="showSubscribeModal" class="fixed inset-0 z-50 overflow-y-auto">
      <div class="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div class="fixed inset-0 transition-opacity">
          <div class="absolute inset-0 bg-gray-500 opacity-75"></div>
        </div>

        <span class="hidden sm:inline-block sm:align-middle sm:h-screen"></span>&#8203;

        <div class="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full sm:p-6">
          <div class="space-y-4">
            <h3 class="text-lg font-medium leading-6 text-gray-900">Start New Subscription</h3>

            <div class="space-y-4">
              <div>
                <label class="label">Weekly Bottles (1/2 Gallon White Milk)</label>
                <input
                  type="number"
                  v-model="newSubscription.weeklyBottles"
                  class="input"
                  min="1"
                >
              </div>

              <div class="bg-gray-50 p-4 rounded-md">
                <p class="text-sm text-gray-700">
                  Suggested initial balance: ${{ suggestedBalance.toFixed(2) }}
                </p>
                <p class="text-sm text-gray-500 mt-1">
                  This covers 4 weeks of deliveries
                </p>
              </div>

              <div class="bg-blue-50 p-4 rounded-md">
                <p class="text-sm text-blue-700">
                  Your subscription will start after making a cash payment at the farm on any Saturday.
                  Please visit us between 9 AM and 2 PM.
                </p>
              </div>
            </div>
          </div>

          <div class="mt-5 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
            <button
              @click="showSubscribeModal = false"
              class="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-primary text-base font-medium text-white hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary sm:col-start-2 sm:text-sm"
            >
              Confirm
            </button>
            <button
              @click="showSubscribeModal = false"
              class="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary sm:mt-0 sm:col-start-1 sm:text-sm"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Pause Modal -->
    <div v-if="showPauseModal" class="fixed inset-0 z-50 overflow-y-auto">
      <div class="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div class="fixed inset-0 transition-opacity">
          <div class="absolute inset-0 bg-gray-500 opacity-75"></div>
        </div>

        <span class="hidden sm:inline-block sm:align-middle sm:h-screen"></span>&#8203;

        <div class="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full sm:p-6">
          <div>
            <h3 class="text-lg font-medium leading-6 text-gray-900">Pause Subscription</h3>
            <p class="text-sm text-gray-500 mt-2">
              Your subscription will be paused for one month. You can resume your subscription at any time.
            </p>
          </div>

          <div class="mt-5 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
            <button
              @click="pauseSubscription"
              class="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-warning text-base font-medium text-white hover:bg-warning-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-warning sm:col-start-2 sm:text-sm"
            >
              Pause Subscription
            </button>
            <button
              @click="showPauseModal = false"
              class="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary sm:mt-0 sm:col-start-1 sm:text-sm"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template> 