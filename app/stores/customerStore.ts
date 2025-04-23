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
  const customers = ref<Customer[]>([
    {
      id: '5001',
      name: 'John Smith',
      email: 'john@example.com',
      phone: '(317) 555-1234',
      address: '123 Main St, Indianapolis, IN 46240',
      joinDate: '2025-01-15T00:00:00Z',
      orderCount: 12,
      totalSpent: 238.50,
      lastOrderDate: '2025-06-01T10:30:00Z',
      notes: 'Prefers delivery before 10am',
      isSubscriber: true,
      subscription: {
        status: 'active',
        weeklyBottles: 2,
        balance: 85.00,
        subscriptionStartDate: '2025-01-15T00:00:00Z',
        lastPickupDate: '2025-05-25T09:00:00Z',
        missedPickups: 0,
        nextPickupDate: '2025-06-01T09:00:00Z',
        skipNextPickup: false
      }
    },
    {
      id: '5002',
      name: 'Emily Johnson',
      email: 'emily@example.com',
      phone: '(317) 555-5678',
      address: '456 Elm St, Indianapolis, IN 46220',
      joinDate: '2025-02-03T00:00:00Z',
      orderCount: 8,
      totalSpent: 156.25,
      lastOrderDate: '2025-06-01T11:45:00Z',
      notes: '',
      isSubscriber: true,
      subscription: {
        status: 'suspended-low-balance',
        weeklyBottles: 1,
        balance: 4.25,
        subscriptionStartDate: '2025-02-03T00:00:00Z',
        lastPickupDate: '2025-05-18T09:00:00Z',
        missedPickups: 0,
        nextPickupDate: null,
        skipNextPickup: false
      }
    },
    {
      id: '5003',
      name: 'Michael Brown',
      email: 'michael@example.com',
      phone: '(317) 555-9012',
      address: '789 Oak St, Carmel, IN 46032',
      joinDate: '2025-03-20T00:00:00Z',
      orderCount: 5,
      totalSpent: 97.00,
      lastOrderDate: '2025-05-25T09:15:00Z',
      notes: 'Has a weekly subscription',
      isSubscriber: true,
      subscription: {
        status: 'suspended-missed-pickups',
        weeklyBottles: 2,
        balance: 51.00,
        subscriptionStartDate: '2025-03-20T00:00:00Z',
        lastPickupDate: '2025-04-27T09:00:00Z',
        missedPickups: 3,
        nextPickupDate: null,
        skipNextPickup: false
      }
    },
    {
      id: '5004',
      name: 'Sarah Davis',
      email: 'sarah@example.com',
      phone: '(317) 555-3456',
      address: '101 Pine St, Fishers, IN 46038',
      joinDate: '2025-04-12T00:00:00Z',
      orderCount: 3,
      totalSpent: 42.50,
      lastOrderDate: '2025-05-26T16:20:00Z',
      notes: 'New customer'
    },
    {
      id: '5005',
      name: 'David Wilson',
      email: 'david@example.com',
      phone: '(317) 555-7890',
      address: '202 Maple Ave, Noblesville, IN 46060',
      joinDate: '2025-01-30T00:00:00Z',
      orderCount: 15,
      totalSpent: 287.75,
      lastOrderDate: '2025-05-24T10:10:00Z',
      notes: 'Bulk orders for family',
      isSubscriber: true,
      subscription: {
        status: 'paused',
        weeklyBottles: 3,
        balance: 102.00,
        subscriptionStartDate: '2025-01-30T00:00:00Z',
        lastPickupDate: '2025-05-11T09:00:00Z',
        missedPickups: 0,
        nextPickupDate: '2025-06-15T09:00:00Z',
        skipNextPickup: false
      }
    }
  ])

  // Get all customers
  const getAllCustomers = computed(() => customers.value)

  // Get customer by ID
  const getCustomerById = (id: string) => {
    return customers.value.find(customer => customer.id === id)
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

  // Add new subscriber
  const addSubscriber = (
    customerId: string | null,
    customerData: Partial<Omit<Customer, 'id'>>,
    subscriptionData: NonNullable<Customer['subscription']>
  ) => {
    if (customerId) {
      // Update existing customer
      const customerIndex = customers.value.findIndex(c => c.id === customerId)
      if (customerIndex !== -1) {
        const existingCustomer = customers.value[customerIndex];
        if(existingCustomer) {
          customers.value[customerIndex] = {
            ...existingCustomer,
            ...customerData,
            id: existingCustomer.id, // Ensure id is not overwritten
            isSubscriber: true,
            subscription: subscriptionData,
          }
        }
      }
    } else {
      // Create new customer
      const newCustomer: Customer = {
        id: `${customers.value.length + 5001}`,
        name: customerData.name!,
        email: customerData.email!,
        phone: customerData.phone || '',
        address: customerData.address || '',
        joinDate: new Date().toISOString(),
        orderCount: 0,
        totalSpent: 0,
        lastOrderDate: null,
        notes: '',
        isSubscriber: true,
        subscription: subscriptionData
      }
      customers.value.push(newCustomer)
    }
  }

  // Update subscriber balance
  const updateSubscriberBalance = (customerId: string, amount: number) => {
    const customer = customers.value.find(c => c.id === customerId)
    if (customer?.subscription) {
      customer.subscription.balance += amount
      if (customer.subscription.balance >= customer.subscription.weeklyBottles * 4.25 * 4) {
        customer.subscription.status = 'active'
      }
    }
  }

  // Update subscription status
  const updateSubscriptionStatus = (
    customerId: string,
    status: NonNullable<Customer['subscription']>['status'],
    nextPickupDate?: string | null
  ) => {
    const customer = customers.value.find(c => c.id === customerId)
    if (customer?.subscription) {
      customer.subscription.status = status
      if (nextPickupDate !== undefined) {
        customer.subscription.nextPickupDate = nextPickupDate
      }
    }
  }

  // Toggle skip next pickup
  const toggleSkipNextPickup = (customerId: string) => {
    const customer = customers.value.find(c => c.id === customerId)
    if (customer?.subscription) {
      customer.subscription.skipNextPickup = !customer.subscription.skipNextPickup
    }
  }

  return {
    customers,
    getAllCustomers,
    getCustomerById,
    getTopCustomers,
    getNewCustomers,
    getAllSubscribers,
    getActiveSubscribers,
    addSubscriber,
    updateSubscriberBalance,
    updateSubscriptionStatus,
    toggleSkipNextPickup
  }
})