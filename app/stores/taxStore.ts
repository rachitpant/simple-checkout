import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { TaxCategoryWithOverrides, TaxItemOverride } from '~~/types'

export const useTaxStore = defineStore('tax', () => {
  const categories = ref<TaxCategoryWithOverrides[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function fetchCategories() {
    loading.value = true
    error.value = null
    try {
      const { data } = await $fetch<{ data: TaxCategoryWithOverrides[] }>('/api/admin/tax-categories')
      categories.value = data
    }
    catch (err: unknown) {
      const e = err as { message?: string }
      error.value = e.message || 'Failed to fetch tax categories'
      throw err
    }
    finally {
      loading.value = false
    }
  }

  async function createCategory(categoryData: Record<string, unknown>) {
    loading.value = true
    error.value = null
    try {
      await $fetch('/api/admin/tax-categories', {
        method: 'POST',
        body: categoryData
      })
      await fetchCategories()
    }
    catch (err: unknown) {
      const e = err as { message?: string }
      error.value = e.message || 'Failed to create tax category'
      throw err
    }
    finally {
      loading.value = false
    }
  }

  async function updateCategory(id: number, updateData: Record<string, unknown>) {
    loading.value = true
    error.value = null
    try {
      await $fetch(`/api/admin/tax-categories/${id}`, {
        method: 'PUT',
        body: updateData
      })
      await fetchCategories()
    }
    catch (err: unknown) {
      const e = err as { message?: string }
      error.value = e.message || 'Failed to update tax category'
      throw err
    }
    finally {
      loading.value = false
    }
  }

  async function removeCategory(id: number, removeData: { effectiveImmediately: boolean, effectiveDate?: string, deleteScheduled?: boolean }) {
    loading.value = true
    error.value = null
    try {
      await $fetch(`/api/admin/tax-categories/${id}`, {
        method: 'DELETE',
        body: removeData
      })
      await fetchCategories()
    }
    catch (err: unknown) {
      const e = err as { message?: string }
      error.value = e.message || 'Failed to remove tax category'
      throw err
    }
    finally {
      loading.value = false
    }
  }

  async function saveOverrides(taxCategoryId: number, overrides: {
    menuItemId: number
    rate?: number | null
    rateTakeout?: number | null
    rateDinein?: number | null
    isExempt: boolean
  }[]) {
    loading.value = true
    error.value = null
    try {
      await $fetch<{ data: TaxItemOverride[] }>(`/api/admin/tax-categories/${taxCategoryId}/overrides`, {
        method: 'PUT',
        body: { overrides }
      })
      await fetchCategories()
    }
    catch (err: unknown) {
      const e = err as { message?: string }
      error.value = e.message || 'Failed to save overrides'
      throw err
    }
    finally {
      loading.value = false
    }
  }

  function formatRate(rate: number | null | undefined): string {
    if (rate == null) return '-'
    return `${(Math.round(rate * 10000) / 100).toFixed(2)}%`
  }

  function toDate(date: Date | string | number | null): Date | null {
    if (!date) return null
    if (date instanceof Date) return date
    // Drizzle timestamp mode returns seconds as number via JSON
    if (typeof date === 'number') return new Date(date < 1e12 ? date * 1000 : date)
    return new Date(date)
  }

  function formatDate(date: Date | string | number | null): string {
    const d = toDate(date)
    if (!d) return ''
    // Use UTC to avoid timezone shift (dates are stored as midnight UTC)
    return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
  }

  return {
    categories,
    loading,
    error,
    fetchCategories,
    createCategory,
    updateCategory,
    removeCategory,
    saveOverrides,
    formatRate,
    formatDate
  }
})
