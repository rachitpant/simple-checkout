// utils/orderEmail.ts

import type { H3Event } from 'h3'
import { sendOrderConfirmationEmail as sendOrderConfirmationEmailViaWorker } from '~~/server/services/emailWorkerService'

interface CartItem {
  menuItem: {
    id: string
    name: string
    price: number
    image?: string
  }
  quantity: number
  lineTotal: string // Pre-calculated line total as string for template
}

interface OrderEmailData {
  customerName: string
  customerEmail: string
  accountEmail?: string // logged-in user's email, if different from customerEmail
  orderId?: string
  cartItems: CartItem[]
  totalAmount: string
}

/**
 * Prepare cart items with calculated line totals
 */
export const prepareCartItems = (items: any[]): CartItem[] => {
  return items.map(item => ({
    menuItem: {
      id: item.menuItem.id,
      name: item.menuItem.name,
      price: item.menuItem.price,
      image: item.menuItem.image
    },
    quantity: item.quantity,
    lineTotal: (item.menuItem.price * item.quantity).toFixed(2)
  }))
}

/**
 * Send order confirmation email via Email Worker
 */
export const sendOrderConfirmationEmail = async (event: H3Event, data: OrderEmailData) => {
  const items = data.cartItems.map(item => ({
    name: item.menuItem.name,
    quantity: item.quantity,
    price: item.menuItem.price,
    lineTotal: item.lineTotal
  }))

  const recipients = [data.customerEmail]
  if (data.accountEmail && data.accountEmail !== data.customerEmail) {
    recipients.push(data.accountEmail)
  }
  const to = recipients.join(', ')

  const result = await sendOrderConfirmationEmailViaWorker(event, {
    to,
    customerName: data.customerName,
    orderId: data.orderId,
    items,
    totalAmount: data.totalAmount
  })

  if (!result.success) {
    console.error(`Failed to send order confirmation email to ${to}:`, result.error)
  }
  else {
    console.log(`Order confirmation email sent to ${to}`)
  }

  return result
}
