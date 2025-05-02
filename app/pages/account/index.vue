<script setup lang="ts">
definePageMeta({
  middleware: ['auth']
})
import { ref } from 'vue'
import { useRoute } from 'vue-router'
import { UserCircleIcon, ClipboardDocumentListIcon, CreditCardIcon } from '@heroicons/vue/24/outline'
import ProfileTab from '~/pages/account/ProfileTab.vue'
import OrdersTab from '~/pages/account/OrdersTab.vue'
import SubscriptionTab from '~/pages/account/SubscriptionTab.vue'

const { loggedIn } = useUserSession()
const route = useRoute()

const activeTab = ref(route.hash.slice(1) || 'profile')

const tabs = {
  profile: {
    component: ProfileTab,
    icon: UserCircleIcon,
    label: 'My Profile'
  },
  orders: {
    component: OrdersTab,
    icon: ClipboardDocumentListIcon,
    label: 'Order History'
  },
  subscription: {
    component: SubscriptionTab,
    icon: CreditCardIcon,
    label: 'Subscription'
  }
}
</script>

<template>
  <div v-if="loggedIn" class="max-w-3xl mx-auto pt-40 pb-20">
    <div class="bg-white shadow rounded-lg">
      <!-- Tabs -->
      <div class="border-b border-gray-200">
        <nav class="-mb-px flex">
          <NuxtLink
            v-for="(tab, key) in tabs"
            :key="key"
            :to="`/account${key === 'profile' ? '' : '#' + key}`"
            :class="[
              'w-1/3 py-4 px-1 text-center border-b-2 font-medium text-sm flex items-center justify-center gap-2',
              activeTab === key
                ? 'border-primary text-primary'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            ]"
            @click="activeTab = key"
          >
            <component :is="tab.icon" class="w-5 h-5" />
            {{ tab.label }}
          </NuxtLink>
        </nav>
      </div>

      <!-- Content -->
      <div class="p-6">
        <component :is="tabs[activeTab].component" />
      </div>
    </div>
  </div>
</template>