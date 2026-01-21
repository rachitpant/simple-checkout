// utils/orderEmail.ts

import type { H3Event } from 'h3'
import { sendOrderConfirmationEmail as sendOrderConfirmationEmailViaWorker } from '~~/server/services/emailWorkerService'

interface CartItem {
  product: {
    id: string
    name: string
    size: string
    price: number
    image?: string
  }
  quantity: number
  lineTotal: string // Pre-calculated line total as string for template
}

interface OrderEmailData {
  customerName: string
  customerEmail: string
  orderId?: string
  cartItems: CartItem[]
  totalAmount: string
}

/**
 * Prepare cart items with calculated line totals
 */
export const prepareCartItems = (items: any[]): CartItem[] => {
  return items.map(item => ({
    product: {
      id: item.product.id,
      name: item.product.name,
      size: item.product.size,
      price: item.product.price,
      image: item.product.image
    },
    quantity: item.quantity,
    lineTotal: (item.product.price * item.quantity).toFixed(2)
  }))
}

/**
 * Send order confirmation email via Email Worker
 */
export const sendOrderConfirmationEmail = async (event: H3Event, data: OrderEmailData) => {
  try {
    // Transform cart items to email worker format
    const items = data.cartItems.map(item => ({
      name: item.product.name,
      size: item.product.size,
      quantity: item.quantity,
      price: item.product.price,
      lineTotal: item.lineTotal
    }))

    const result = await sendOrderConfirmationEmailViaWorker(event, {
      to: data.customerEmail,
      customerName: data.customerName,
      orderId: data.orderId,
      items,
      totalAmount: data.totalAmount
    })

    if (!result.success) {
      console.error('Failed to send order confirmation email:', result.error)
      throw new Error(result.error || 'Failed to send email')
    }

    console.log('Order confirmation email sent successfully')
    return result

  } catch (error) {
    console.error('Error sending order confirmation email:', error)
    throw error
  }
}