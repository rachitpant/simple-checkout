// utils/orderEmail.ts

import { createEmailService } from '~~/server/services/emailService';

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
 * Send order confirmation email using SES template
 */

export const sendOrderConfirmationEmail = async (data: OrderEmailData) => {
  try {
    // Import emailService dynamically (server-side only)
    const emailService = createEmailService()

    const templateData = {
      customerName: data.customerName,
      orderId: data.orderId || null,
      cartItems: data.cartItems,
      totalAmount: data.totalAmount
    }

    const result = await emailService.sendTemplateEmail(
      'order-confirmation', // SES template name
      templateData,
      data.customerEmail
    )

    if (!result.success) {
      console.error('Failed to send order confirmation email:', result.error)
      throw new Error(result.error || 'Failed to send email')
    }

    console.log('Order confirmation email sent successfully:', result.messageId)
    return result

  } catch (error) {
    console.error('Error sending order confirmation email:', error)
    throw error
  }
}