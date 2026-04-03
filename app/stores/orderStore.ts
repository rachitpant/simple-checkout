import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { format } from 'date-fns'
import type { OrderWithItems } from '~~/types'

export const useOrderStore = defineStore('order', () => {
  const orders = ref<OrderWithItems[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  // Computed getters
  const getAllOrders = computed(() => orders.value)

  const getOrdersByStatus = (status: string) => {
    return computed(() =>
      orders.value.filter(order => order.status === status)
    )
  }

  const getOrdersByType = (type: string) => {
    return computed(() =>
      orders.value.filter(order => order.orderType === type)
    )
  }

  // Helper functions
  const formatDate = (timestamp: number | Date): string => {
    try {
      const date = typeof timestamp === 'number' ? new Date(timestamp * 1000) : timestamp
      return format(date, 'MMM dd')
    }
    catch {
      return 'Invalid date'
    }
  }

  const getFormattedDate = (timestamp: number | Date): string => {
    try {
      const date = typeof timestamp === 'number' ? new Date(timestamp * 1000) : timestamp
      return format(date, 'MMM d, yyyy h:mm a')
    }
    catch {
      return 'Invalid date'
    }
  }

  const getOrderById = (id: number): OrderWithItems | undefined => {
    return orders.value.find(order => order.id === id)
  }

  // API functions
  const fetchOrders = async (rangeFilter: string = 'all-time') => {
    loading.value = true
    error.value = null

    try {
      const query: Record<string, string> = {}
      if (rangeFilter !== 'all-time') {
        query.range = rangeFilter
      }
      const { data } = await $fetch<{ data: OrderWithItems[] }>('/api/admin/orders', {
        query
      })

      orders.value = data
    }
    catch (err: any) {
      error.value = err.message || 'Failed to fetch orders'
      console.error('Error fetching orders:', err)
      throw err
    }
    finally {
      loading.value = false
    }
  }

  const updateOrderStatus = async (orderId: number, status: string) => {
    // Find and update the order in the local state immediately
    const order = orders.value.find(order => order.id === orderId)
    if (order) {
      order.status = status
      if (status === 'completed') {
        order.updatedAt = new Date()
      }
    }
  }

  return {
    // State
    orders,
    loading,
    error,

    // Getters
    getAllOrders,
    getOrdersByStatus,
    getOrdersByType,

    // Actions
    fetchOrders,
    updateOrderStatus,
    getOrderById,

    // Helpers
    formatDate,
    getFormattedDate
  }
})
