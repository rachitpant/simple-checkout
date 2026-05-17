<script setup lang="ts">
import { onMounted, computed, ref } from 'vue'
import { useMenuStore } from '~/stores/menuStore'
import type { MenuItem, MenuItemTaxGroup } from '~~/types'

definePageMeta({ layout: 'dashboard' })

const route = useRoute()
const menuStore = useMenuStore()
const tipSubjectToTax = ref(false)
const serviceChargeSubjectToTax = ref(false)
const taxGroups = ref<MenuItemTaxGroup[]>([])
const highlightTipTax = ref(false)
const highlightServiceChargeTax = ref(false)

onMounted(async () => {
  const [, tipConfig, taxGroupsRes] = await Promise.all([
    menuStore.getVisibleAndAvailableItems.length === 0 ? menuStore.fetchInventory() : Promise.resolve(),
    $fetch<{ data: { subjectToTax: boolean, serviceChargeSubjectToTax: boolean } }>('/api/tip-config'),
    $fetch<{ data: MenuItemTaxGroup[] }>('/api/admin/menu-item-tax-groups')
  ])
  tipSubjectToTax.value = tipConfig.data.subjectToTax
  serviceChargeSubjectToTax.value = tipConfig.data.serviceChargeSubjectToTax
  taxGroups.value = taxGroupsRes.data

  const highlight = route.query.highlight
  if (highlight === 'tip-tax' && tipConfig.data.subjectToTax) {
    highlightTipTax.value = true
    setTimeout(() => { highlightTipTax.value = false }, 2500)
  }
  else if (highlight === 'service-charge-tax' && tipConfig.data.serviceChargeSubjectToTax) {
    highlightServiceChargeTax.value = true
    setTimeout(() => { highlightServiceChargeTax.value = false }, 2500)
  }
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
      :tax-groups="taxGroups"
    />

    <AdminTaxCategorySection
      v-if="tipSubjectToTax"
      api-base="/api/admin/tip-tax-categories"
      title="Tax on Voluntary Tips"
      :menu-items="allMenuItems"
      :tax-groups="taxGroups"
      :supports-condition="true"
      :copy-from-sales-tax="true"
      :highlight="highlightTipTax"
    />

    <AdminTaxCategorySection
      v-if="serviceChargeSubjectToTax"
      api-base="/api/admin/service-charge-tax-categories"
      title="Tax on Mandatory Service Charges"
      :menu-items="allMenuItems"
      :tax-groups="taxGroups"
      :supports-condition="true"
      :copy-from-sales-tax="true"
      :highlight="highlightServiceChargeTax"
    />

    <div class="bg-white shadow rounded-lg p-6">
      <h2 class="text-lg font-medium text-gray-900 mb-4">
        Tax Collection Report
      </h2>
      <ClientOnly>
        <AdminTaxReport />
      </ClientOnly>
    </div>
  </div>
</template>
