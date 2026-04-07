import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { format } from 'date-fns'
import type { OrderWithItems } from '~~/types'

export const useOrderStore = defineStore('order', () => {
  const orders = ref<OrderWithItems[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  // Pagination state
  const currentPage = ref(1)
  const totalCount = ref(0)
  const totalPages = ref(0)
  const pageSize = ref(50)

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
  const fetchOrders = async (params: {
    range?: string
    status?: string
    search?: string
    page?: number
    limit?: number
  } = {}) => {
    loading.value = true
    error.value = null

    try {
      const query: Record<string, string | number> = {}
      if (params.range && params.range !== 'all-time') query.range = params.range
      if (params.status && params.status !== 'all') query.status = params.status
      if (params.search) query.search = params.search
      if (params.page) query.page = params.page
      if (params.limit) query.limit = params.limit

      const result = await $fetch<{
        data: OrderWithItems[]
        pagination: { page: number, limit: number, totalCount: number, totalPages: number }
      }>('/api/admin/orders', { query })

      orders.value = result.data
      currentPage.value = result.pagination.page
      totalCount.value = result.pagination.totalCount
      totalPages.value = result.pagination.totalPages
      pageSize.value = result.pagination.limit
    }
    catch (err: unknown) {
      const e = err as { message?: string }
      error.value = e.message || 'Failed to fetch orders'
      console.error('Error fetching orders:', err)
      throw err
    }
    finally {
      loading.value = false
    }
  }

  const updateOrderStatus = async (orderId: number, status: string) => {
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
    currentPage,
    totalCount,
    totalPages,
    pageSize,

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
