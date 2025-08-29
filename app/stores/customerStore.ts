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
  isSubscriber?: boolean
  subscription?: {
    status: 'active' | 'paused' | 'suspended-low-balance' | 'suspended-missed-pickups'
    weeklyBottles: number
    balance: number
    subscriptionStartDate: string
    lastPickupDate: string | null
    missedPickups: number
    nextPickupDate: string | null
    skipNextPickup: boolean
  }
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

    return customers.value.filter(customer => {
      const joinDate = new Date(customer.joinDate)
      return joinDate >= thirtyDaysAgo
    })
  })

  // Get all subscribers
  const getAllSubscribers = computed(() => {
    return customers.value.filter(customer => customer.isSubscriber)
  })

  // Get active subscribers
  const getActiveSubscribers = computed(() => {
    return customers.value.filter(
      customer => customer.isSubscriber && customer.subscription?.status === 'active'
    )
  })

  // API functions
  const fetchCustomers = async () => {
    loading.value = true
    error.value = null
    
    try {
      const { data } = await $fetch<{ data: Customer[] }>('/api/admin/customers')
      customers.value = data
    } catch (err: any) {
      error.value = err.message || 'Failed to fetch customers'
      console.error('Error fetching customers:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  // Add new subscriber
  const addSubscriber = async (
    customerId: string | null,
    customerData: Partial<Omit<Customer, 'id'>>,
    subscriptionData: NonNullable<Customer['subscription']>
  ) => {
    loading.value = true
    error.value = null
    
    try {
      if (customerId) {
        // Update existing customer
        const { data } = await $fetch<{ data: Customer }>(`/api/admin/customers/${customerId}/subscription`, {
          method: 'PUT',
          body: {
            customerData,
            subscriptionData
          }
        })
        
        const customerIndex = customers.value.findIndex(c => c.id === customerId)
        if (customerIndex !== -1) {
          customers.value[customerIndex] = data
        }
      } else {
        // Create new customer with subscription
        const { data } = await $fetch<{ data: Customer }>('/api/admin/customers', {
          method: 'POST',
          body: {
            ...customerData,
            isSubscriber: true,
            subscription: subscriptionData
          }
        })
        
        customers.value.push(data)
      }
    } catch (err: any) {
      error.value = err.message || 'Failed to add subscriber'
      console.error('Error adding subscriber:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  // Update subscriber balance
  const updateSubscriberBalance = async (customerId: string, amount: number) => {
    loading.value = true
    error.value = null
    
    try {
      const { data } = await $fetch<{ data: Customer }>(`/api/admin/customers/${customerId}/balance`, {
        method: 'PATCH',
        body: { amount }
      })
      
      const customerIndex = customers.value.findIndex(c => c.id === customerId)
      if (customerIndex !== -1) {
        customers.value[customerIndex] = data
      }
    } catch (err: any) {
      error.value = err.message || 'Failed to update subscriber balance'
      console.error('Error updating subscriber balance:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  // Update subscription status
  const updateSubscriptionStatus = async (
    customerId: string,
    status: NonNullable<Customer['subscription']>['status'],
    nextPickupDate?: string | null
  ) => {
    loading.value = true
    error.value = null
    
    try {
      const { data } = await $fetch<{ data: Customer }>(`/api/admin/customers/${customerId}/subscription/status`, {
        method: 'PATCH',
        body: { 
          status,
          nextPickupDate
        }
      })
      
      const customerIndex = customers.value.findIndex(c => c.id === customerId)
      if (customerIndex !== -1) {
        customers.value[customerIndex] = data
      }
    } catch (err: any) {
      error.value = err.message || 'Failed to update subscription status'
      console.error('Error updating subscription status:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  // Toggle skip next pickup
  const toggleSkipNextPickup = async (customerId: string) => {
    loading.value = true
    error.value = null
    
    try {
      const { data } = await $fetch<{ data: Customer }>(`/api/admin/customers/${customerId}/subscription/skip`, {
        method: 'PATCH'
      })
      
      const customerIndex = customers.value.findIndex(c => c.id === customerId)
      if (customerIndex !== -1) {
        customers.value[customerIndex] = data
      }
    } catch (err: any) {
      error.value = err.message || 'Failed to toggle skip pickup'
      console.error('Error toggling skip pickup:', err)
      throw err
    } finally {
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
    getAllSubscribers,
    getActiveSubscribers,
    
    // Actions
    fetchCustomers,
    addSubscriber,
    updateSubscriberBalance,
    updateSubscriptionStatus,
    toggleSkipNextPickup
  }
})