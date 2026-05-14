import type { H3Event } from 'h3'
import { useDB } from '~~/server/database'
import { restaurantSettings } from '~~/server/database/schema'
import { sendViaTemplate } from '~~/server/services/emailWorkerService'
import type { SelectedCartOption } from '~~/types'

interface EmailTaxLine {
  categoryName: string
  taxAmount: string
}

interface EmailItem {
  name: string
  options: string
  specialInstructions: string
  quantity: number
  lineTotal: string
}

export interface OrderConfirmationEmailInput {
  customerName: string
  customerEmail: string
  accountEmail?: string
  orderId?: string
  items: EmailItem[]
  subtotal: string
  couponCode: string
  discountAmount: string
  taxLines: EmailTaxLine[]
  tipAmount: string
  tipTaxAmount: string
  serviceChargeAmount: string
  serviceChargeTaxAmount: string
  totalTaxAmount: string
  serviceChargeLabel: string
  totalAmount: string
  pickupTime: string
}

export interface OrderStatusEmailInput {
  customerName: string
  customerEmail: string
  orderId: string
  restaurantName: string
  pickupTime: string
}

async function getRestaurantName(): Promise<string> {
  try {
    const db = useDB()
    const settings = await db.select({ restaurantName: restaurantSettings.restaurantName })
      .from(restaurantSettings)
      .get()
    return settings?.restaurantName || 'My Restaurant'
  }
  catch {
    return 'My Restaurant'
  }
}

export function formatSelectedOptions(selectedOptions?: SelectedCartOption[]): string {
  if (!selectedOptions || selectedOptions.length === 0) return ''
  return selectedOptions
    .map(group => `${group.groupName}: ${group.choices.map(c => c.name).join(', ')}`)
    .join(' | ')
}

export function formatPickupTime(pickupTimeStr: string): string {
  if (!pickupTimeStr) return ''
  // HH:MM format → "Today at 12:30 PM"
  const parts = pickupTimeStr.split(':')
  const hour = parseInt(parts[0] ?? '', 10)
  const minute = parseInt(parts[1] ?? '', 10)
  if (isNaN(hour) || isNaN(minute)) return pickupTimeStr
  const period = hour >= 12 ? 'PM' : 'AM'
  const displayHour = hour % 12 || 12
  const displayMinute = minute.toString().padStart(2, '0')
  return `Today at ${displayHour}:${displayMinute} ${period}`
}

export async function sendOrderConfirmationEmail(event: H3Event, data: OrderConfirmationEmailInput): Promise<void> {
  const restaurantName = await getRestaurantName()

  const recipients = [data.customerEmail]
  if (data.accountEmail && data.accountEmail !== data.customerEmail) {
    recipients.push(data.accountEmail)
  }

  const templateData: Record<string, unknown> = {
    customerName: data.customerName,
    orderId: data.orderId || '',
    restaurantName,
    pickupTime: data.pickupTime,
    items: data.items,
    subtotal: data.subtotal,
    taxLines: data.taxLines,
    tipAmount: data.tipAmount,
    tipTaxAmount: data.tipTaxAmount,
    serviceChargeAmount: data.serviceChargeAmount,
    serviceChargeTaxAmount: data.serviceChargeTaxAmount,
    totalTaxAmount: data.totalTaxAmount,
    serviceChargeLabel: data.serviceChargeLabel,
    discountAmount: data.discountAmount,
    couponCode: data.couponCode,
    totalAmount: data.totalAmount
  }

  const result = await sendViaTemplate(event, {
    to: recipients,
    templateName: 'restaurant-order-confirmation',
    templateData,
    fromName: restaurantName
  })

  if (!result.success) {
    console.error(`Failed to send order confirmation email to ${recipients.join(', ')}:`, result.error)
  }
  else {
    console.log(`Order confirmation email sent to ${recipients.join(', ')}`)
  }
}

export async function sendOrderPreparingEmail(event: H3Event, data: OrderStatusEmailInput): Promise<void> {
  const result = await sendViaTemplate(event, {
    to: data.customerEmail,
    templateName: 'restaurant-order-preparing',
    templateData: {
      customerName: data.customerName,
      orderId: data.orderId,
      restaurantName: data.restaurantName,
      pickupTime: data.pickupTime
    },
    fromName: data.restaurantName
  })

  if (!result.success) {
    console.error(`Failed to send order preparing email to ${data.customerEmail}:`, result.error)
  }
  else {
    console.log(`Order preparing email sent to ${data.customerEmail}`)
  }
}

export async function sendOrderReadyEmail(event: H3Event, data: OrderStatusEmailInput): Promise<void> {
  const result = await sendViaTemplate(event, {
    to: data.customerEmail,
    templateName: 'restaurant-order-ready',
    templateData: {
      customerName: data.customerName,
      orderId: data.orderId,
      restaurantName: data.restaurantName,
      pickupTime: data.pickupTime
    },
    fromName: data.restaurantName
  })

  if (!result.success) {
    console.error(`Failed to send order ready email to ${data.customerEmail}:`, result.error)
  }
  else {
    console.log(`Order ready email sent to ${data.customerEmail}`)
  }
}

interface EmailRefundLine {
  amount: string
  reason: string
}

export interface OrderUpdatedEmailInput {
  customerName: string
  customerEmail: string
  orderId: string
  restaurantName: string
  editReason: string
  editNote: string
  items: EmailItem[]
  subtotal: string
  couponCode: string
  discountAmount: string
  adminDiscountAmount: string
  taxLines: EmailTaxLine[]
  totalTaxAmount: string
  tipAmount: string
  tipTaxAmount: string
  serviceChargeAmount: string
  serviceChargeLabel: string
  totalAmount: string
  refundAmount: string
  priorRefunds: EmailRefundLine[]
  pickupTime: string
}

export interface ManualRefundEmailInput {
  customerName: string
  customerEmail: string
  orderId: string
  restaurantName: string
  refundAmount: string
  reason: string
  pickupTime: string
}

export async function sendOrderUpdatedEmail(event: H3Event, data: OrderUpdatedEmailInput): Promise<void> {
  const result = await sendViaTemplate(event, {
    to: data.customerEmail,
    templateName: 'restaurant-order-updated',
    templateData: {
      customerName: data.customerName,
      orderId: data.orderId,
      restaurantName: data.restaurantName,
      editReason: data.editReason,
      editNote: data.editNote,
      items: data.items,
      subtotal: data.subtotal,
      couponCode: data.couponCode,
      discountAmount: data.discountAmount,
      adminDiscountAmount: data.adminDiscountAmount,
      taxLines: data.taxLines,
      totalTaxAmount: data.totalTaxAmount,
      tipAmount: data.tipAmount,
      tipTaxAmount: data.tipTaxAmount,
      serviceChargeAmount: data.serviceChargeAmount,
      serviceChargeLabel: data.serviceChargeLabel,
      totalAmount: data.totalAmount,
      refundAmount: data.refundAmount,
      priorRefunds: data.priorRefunds,
      hasPriorRefunds: data.priorRefunds.length > 0
    },
    fromName: data.restaurantName
  })

  if (!result.success) {
    console.error(`Failed to send order updated email to ${data.customerEmail}:`, result.error)
  }
  else {
    console.log(`Order updated email sent to ${data.customerEmail}`)
  }
}

export interface OrderCancelledEmailInput {
  customerName: string
  customerEmail: string
  orderId: string
  restaurantName: string
  refundProcessed: boolean
  refundAmount: string
}

export async function sendOrderCancelledEmail(event: H3Event, data: OrderCancelledEmailInput): Promise<void> {
  const result = await sendViaTemplate(event, {
    to: data.customerEmail,
    templateName: 'restaurant-order-cancelled',
    templateData: {
      customerName: data.customerName,
      orderId: data.orderId,
      restaurantName: data.restaurantName,
      refundProcessed: data.refundProcessed,
      refundAmount: data.refundAmount
    },
    fromName: data.restaurantName
  })

  if (!result.success) {
    console.error(`Failed to send order cancelled email to ${data.customerEmail}:`, result.error)
  }
  else {
    console.log(`Order cancelled email sent to ${data.customerEmail}`)
  }
}

export async function sendManualRefundEmail(event: H3Event, data: ManualRefundEmailInput): Promise<void> {
  const result = await sendViaTemplate(event, {
    to: data.customerEmail,
    templateName: 'restaurant-order-refund',
    templateData: {
      customerName: data.customerName,
      orderId: data.orderId,
      restaurantName: data.restaurantName,
      refundAmount: data.refundAmount,
      reason: data.reason,
      pickupTime: data.pickupTime
    },
    fromName: data.restaurantName
  })

  if (!result.success) {
    console.error(`Failed to send manual refund email to ${data.customerEmail}:`, result.error)
  }
  else {
    console.log(`Manual refund email sent to ${data.customerEmail}`)
  }
}
