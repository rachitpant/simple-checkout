import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export interface Customer {
  id: number | string
  name: string
  email: string
  phone: string
  isGuest: boolean
  joinDate: string
  orderCount: number
  totalSpent: number
  lastOrderDate: string | null
  adminNotes: string
}

export const useCustomerStore = defineStore('customer', () => {
  const customers = ref<Customer[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  // Pagination state
  const currentPage = ref(1)
  const totalCount = ref(0)
  const totalPages = ref(0)
  const pageSize = ref(50)

  // Computed getters
  const getAllCustomers = computed(() => customers.value)

  // Get customer by ID
  const getCustomerById = (id: number | string) => {
    return customers.value.find(customer => customer.id == id)
  }

  // Get top customers by total spent
  const getTopCustomers = computed(() => {
    return [...customers.value]
      .sort((a, b) => b.totalSpent - a.totalSpent)
      .slice(0, 5)
  })

  // Get new customers (past 30 days)
  const getNewCustomers = computed(() => {
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

    return customers.value.filter((customer) => {
      const joinDate = new Date(customer.joinDate)
      return joinDate >= thirtyDaysAgo
    })
  })

  // API functions
  const fetchCustomers = async (params: {
    search?: string
    page?: number
    limit?: number
  } = {}) => {
    loading.value = true
    error.value = null

    try {
      const query: Record<string, string | number> = {}
      if (params.search) query.search = params.search
      if (params.page) query.page = params.page
      if (params.limit) query.limit = params.limit

      const result = await $fetch<{
        data: Customer[]
        pagination: { page: number, limit: number, totalCount: number, totalPages: number }
      }>('/api/admin/customers', { query })

      customers.value = result.data
      currentPage.value = result.pagination.page
      totalCount.value = result.pagination.totalCount
      totalPages.value = result.pagination.totalPages
      pageSize.value = result.pagination.limit
    }
    catch (err: unknown) {
      const e = err as { message?: string }
      error.value = e.message || 'Failed to fetch customers'
      console.error('Error fetching customers:', err)
      throw err
    }
    finally {
      loading.value = false
    }
  }

  return {
    // State
    customers,
    loading,
    error,
    currentPage,
    totalCount,
    totalPages,
    pageSize,

    // Getters
    getAllCustomers,
    getCustomerById,
    getTopCustomers,
    getNewCustomers,

    // Actions
    fetchCustomers
  }
})
