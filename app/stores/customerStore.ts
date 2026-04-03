import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export interface Customer {
  id: string
  name: string
  email: string
  phone: string
  address: string
  joinDate: string
  orderCount: number
  totalSpent: number
  lastOrderDate: string | null
  notes: string
}

export const useCustomerStore = defineStore('customer', () => {
  const customers = ref<Customer[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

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
  const fetchCustomers = async () => {
    loading.value = true
    error.value = null

    try {
      const { data } = await $fetch<{ data: Customer[] }>('/api/admin/customers')
      customers.value = data
    }
    catch (err: any) {
      error.value = err.message || 'Failed to fetch customers'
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

    // Getters
    getAllCustomers,
    getCustomerById,
    getTopCustomers,
    getNewCustomers,

    // Actions
    fetchCustomers
  }
})
