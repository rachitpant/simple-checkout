<script setup lang="ts">
import { UserCircleIcon, ClipboardDocumentListIcon, CreditCardIcon } from '@heroicons/vue/24/outline'
import { useRoute } from 'vue-router'

const route = useRoute()

const tabs = {
  profile: {
    icon: UserCircleIcon,
    label: 'My Profile',
    path: '/account'
  },
  orders: {
    icon: ClipboardDocumentListIcon,
    label: 'Order History',
    path: '/account/orders'
  },
  subscription: {
    icon: CreditCardIcon,
    label: 'Subscription',
    path: '/account/subscription'
  }
}
</script>

<template>
  <div class="min-h-screen bg-white">
    <!-- Use the default layout -->
    <NuxtLayout name="default">
      <div class="max-w-3xl mx-auto pt-40 pb-20">
        <div class="bg-white shadow rounded-lg">
          <!-- Tabs -->
          <div class="border-b border-gray-200">
            <nav class="-mb-px flex">
              <NuxtLink
                v-for="(tab, key) in tabs"
                :key="key"
                :to="tab.path"
                :class="[
                  'w-1/3 py-4 px-1 text-center border-b-2 font-medium text-sm flex items-center justify-center gap-2',
                  route.path === tab.path
                    ? 'border-primary text-primary'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                ]"
              >
                <component :is="tab.icon" class="w-5 h-5" />
                {{ tab.label }}
              </NuxtLink>
            </nav>
          </div>

          <!-- Content -->
          <div class="p-6">
            <NuxtPage />
          </div>
        </div>
      </div>
    </NuxtLayout>
  </div>
</template> 