import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { format, parseISO, isSameWeek } from 'date-fns'

export type OrderStatus = 'pending' | 'fulfilled' | 'cancelled' | 'refunded'
export type OrderType = 'online' | 'subscription'

export interface OrderItem {
  id: string
  productName: string
  quantity: number
  price: number
  image: string
}

export interface Order {
  id: string
  customerId: string
  customerName: string
  customerEmail: string
  status: OrderStatus
  orderDate: string
  fulfillmentDate: string | null
  items: OrderItem[]
  total: number
  notes: string
  type: OrderType
}

export const useOrderStore = defineStore('order', () => {
  const orders = ref<Order[]>([
    {
      id: '1001',
      customerId: '5001',
      customerName: 'John Smith',
      customerEmail: 'john@example.com',
      status: 'pending',
      orderDate: '2025-06-01T10:30:00Z',
      fulfillmentDate: null,
      items: [
        {
          id: '1',
          productName: 'White Whole Milk (12oz)',
          quantity: 2,
          price: 1.75,
          image: 'https://images.squarespace-cdn.com/content/v1/59ff5e99914e6b058fdc070b/1601650013810-ZDDF4QCE80MEZH7I9F8X/12oz-white.png'
        },
        {
          id: '3',
          productName: 'Chocolate Whole Milk (12oz)',
          quantity: 3,
          price: 2.00,
          image: 'https://images.squarespace-cdn.com/content/v1/59ff5e99914e6b058fdc070b/1599349090181-RTAVLTY8PMBVN95X8GKG/12oz-chocolate.png'
        }
      ],
      total: 9.50,
      notes: 'Please leave at the front door',
      type: 'online'
    },
    {
      id: '1002',
      customerId: '5002',
      customerName: 'Emily Johnson',
      customerEmail: 'emily@example.com',
      status: 'pending',
      orderDate: '2025-06-01T11:45:00Z',
      fulfillmentDate: null,
      items: [
        {
          id: '2',
          productName: 'White Whole Milk (1/2 Gallon)',
          quantity: 1,
          price: 4.25,
          image: 'https://images.squarespace-cdn.com/content/v1/59ff5e99914e6b058fdc070b/1601650005110-LT91OHE5603HSGU26WLZ/half-gallon-white.png'
        }
      ],
      total: 4.25,
      notes: 'Weekly subscription pickup',
      type: 'subscription'
    },
    {
      id: '1003',
      customerId: '5003',
      customerName: 'Michael Brown',
      customerEmail: 'michael@example.com',
      status: 'fulfilled',
      orderDate: '2025-05-25T09:15:00Z',
      fulfillmentDate: '2025-05-28T14:30:00Z',
      items: [
        {
          id: '2',
          productName: 'White Whole Milk (1/2 Gallon)',
          quantity: 2,
          price: 4.25,
          image: 'https://images.squarespace-cdn.com/content/v1/59ff5e99914e6b058fdc070b/1601650005110-LT91OHE5603HSGU26WLZ/half-gallon-white.png'
        }
      ],
      total: 8.50,
      notes: 'Weekly subscription pickup',
      type: 'subscription'
    }
  ])

  // Get all orders
  const getAllOrders = computed(() => orders.value)

  // Get current week's orders
  const getCurrentWeekOrders = computed(() => {
    const today = new Date()
    return orders.value.filter(order =>
      isSameWeek(parseISO(order.orderDate), today)
    )
  })

  // Get orders by status
  const getOrdersByStatus = (status: OrderStatus) => {
    return computed(() =>
      orders.value.filter(order => order.status === status)
    )
  }

  // Get orders by type
  const getOrdersByType = (type: OrderType) => {
    return computed(() =>
      orders.value.filter(order => order.type === type)
    )
  }

  // Get order by ID
  const getOrderById = (id: string) => {
    return orders.value.find(order => order.id === id)
  }

  // Update order status
  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    const order = orders.value.find(order => order.id === orderId)
    if (order) {
      order.status = status
      if (status === 'fulfilled') {
        order.fulfillmentDate = new Date().toISOString()
      }
    }
  }

  // Get formatted date
  const getFormattedDate = (dateString: string) => {
    if (!dateString) return ''
    return format(parseISO(dateString), 'MMM d, yyyy h:mm a')
  }

  return {
    orders,
    getAllOrders,
    getCurrentWeekOrders,
    getOrdersByStatus,
    getOrdersByType,
    getOrderById,
    updateOrderStatus,
    getFormattedDate
  }
})