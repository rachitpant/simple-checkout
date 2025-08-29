import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { format } from 'date-fns'
import type { OrderWithItems, Week, WeekOption } from '~~/types'

export const useOrderStore = defineStore('order', () => {
  const orders = ref<OrderWithItems[]>([])
  const weeks = ref<Week[]>([])
  const activeWeek = ref<Week | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  // Computed getters
  const getAllOrders = computed(() => orders.value)

  const getCurrentWeekOrders = computed(() => {
    if (!activeWeek.value) return []
    return orders.value.filter(order => order.weekId === activeWeek.value?.id)
  })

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

  // Week options for dropdown
  const getWeekOptions = computed((): WeekOption[] => {
    const options: WeekOption[] = [
      { value: 'all-time', label: 'All Time' }
    ]

    // Add current week if available
    if (activeWeek.value) {
      options.push({
        value: 'current',
        label: 'Current Week',
        weekId: activeWeek.value.id
      })
    }

    // Add closed weeks
    const closedWeeks = weeks.value
      .filter(week => week.status === 'closed')
      .map(week => ({
        value: week.id.toString(),
        label: `Week ending ${formatDate(week.endDate)}`,
        weekId: week.id
      }))

    return [...options, ...closedWeeks]
  })

  // Helper functions
  const formatDate = (timestamp: number | Date): string => {
    try {
      const date = typeof timestamp === 'number' ? new Date(timestamp * 1000) : timestamp
      return format(date, 'MMM dd')
    } catch {
      return 'Invalid date'
    }
  }

  const getFormattedDate = (timestamp: number | Date): string => {
    try {
      const date = typeof timestamp === 'number' ? new Date(timestamp * 1000) : timestamp
      return format(date, 'MMM d, yyyy h:mm a')
    } catch {
      return 'Invalid date'
    }
  }

  const getOrderById = (id: number): OrderWithItems | undefined => {
    return orders.value.find(order => order.id === id)
  }

  // API functions
  const fetchWeeks = async () => {
    loading.value = true
    error.value = null
    
    try {
      const { data, activeWeek: active } = await $fetch<{ 
        data: Week[], 
        activeWeek: Week | null 
      }>('/api/admin/weeks')
      
      weeks.value = data
      activeWeek.value = active
    } catch (err: any) {
      error.value = err.message || 'Failed to fetch weeks'
      console.error('Error fetching weeks:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  const fetchOrders = async (weekFilter: string = 'all-time') => {
    loading.value = true
    error.value = null
    
    try {
      const { data } = await $fetch<{ data: OrderWithItems[] }>('/api/admin/orders', {
        query: { week: weekFilter }
      })
      
      orders.value = data
    } catch (err: any) {
      error.value = err.message || 'Failed to fetch orders'
      console.error('Error fetching orders:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  const updateOrderStatus = async (orderId: number, status: string) => {
    loading.value = true
    error.value = null
    
    // try {
    //   // TODO: Implement update order status API endpoint
    //   const order = orders.value.find(order => order.id === orderId)
    //   if (order) {
    //     order.status = status
    //     if (status === 'completed') {
    //       order.updatedAt = Math.floor(Date.now() / 1000)
    //     }
    //   }
    // } catch (err: any) {
    //   error.value = err.message || 'Failed to update order status'
    //   console.error('Error updating order status:', err)
    //   throw err
    // } finally {
    //   loading.value = false
    // }
  }

  return {
    // State
    orders,
    weeks,
    activeWeek,
    loading,
    error,
    
    // Getters
    getAllOrders,
    getCurrentWeekOrders,
    getOrdersByStatus,
    getOrdersByType,
    getWeekOptions,
    
    // Actions
    fetchWeeks,
    fetchOrders,
    updateOrderStatus,
    getOrderById,
    
    // Helpers
    formatDate,
    getFormattedDate
  }
})
