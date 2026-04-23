<script setup lang="ts">
import { onMounted, computed, ref } from 'vue'
import { useMenuStore } from '~/stores/menuStore'
import type { MenuItem } from '~~/types'

definePageMeta({ layout: 'dashboard' })

const menuStore = useMenuStore()
const tipSubjectToTax = ref(false)
const serviceChargeSubjectToTax = ref(false)

onMounted(async () => {
  const [, tipConfig] = await Promise.all([
    menuStore.getVisibleAndAvailableItems.length === 0 ? menuStore.fetchInventory() : Promise.resolve(),
    $fetch<{ data: { subjectToTax: boolean, serviceChargeSubjectToTax: boolean } }>('/api/tip-config')
  ])
  tipSubjectToTax.value = tipConfig.data.subjectToTax
  serviceChargeSubjectToTax.value = tipConfig.data.serviceChargeSubjectToTax
})

const allMenuItems = computed(() => menuStore.getVisibleAndAvailableItems as MenuItem[])
</script>

<template>
  <div>
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-2xl font-semibold text-gray-900">
        Sales Tax Configuration
      </h1>
    </div>

    <AdminTaxCategorySection
      api-base="/api/admin/tax-categories"
      title="Configured Tax Rates"
      :menu-items="allMenuItems"
    />

    <AdminTaxCategorySection
      v-if="tipSubjectToTax"
      api-base="/api/admin/tip-tax-categories"
      title="Tax on Voluntary Tips"
      :menu-items="allMenuItems"
      :supports-condition="true"
    />

    <AdminTaxCategorySection
      v-if="serviceChargeSubjectToTax"
      api-base="/api/admin/service-charge-tax-categories"
      title="Tax on Mandatory Service Charges"
      :menu-items="allMenuItems"
      :supports-condition="true"
    />

    <div class="bg-white shadow rounded-lg p-6">
      <h2 class="text-lg font-medium text-gray-900 mb-4">
        Tax Collection Report
      </h2>
      <AdminTaxReport />
    </div>
  </div>
</template>
