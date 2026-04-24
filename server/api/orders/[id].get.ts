import { eq } from 'drizzle-orm'
import { useDB } from '~~/server/database'
import { orders, orderItems, menuItems } from '~~/server/database/schema'

export default defineEventHandler(async (event) => {
  const displayOrderId = event.context.params?.id
  if (!displayOrderId) {
    throw createError({ statusCode: 400, message: 'Invalid order ID' })
  }

  const db = useDB()

  const order = await db.select({
    id: orders.id,
    displayOrderId: orders.displayOrderId,
    status: orders.status,
    orderTotal: orders.orderTotal,
    originalAmount: orders.originalAmount,
    couponCode: orders.couponCode,
    couponDiscountAmount: orders.couponDiscountAmount,
    taxAmount: orders.taxAmount,
    taxDetails: orders.taxDetails,
    tipAmount: orders.tipAmount,
    tipTaxAmount: orders.tipTaxAmount,
    serviceChargeAmount: orders.serviceChargeAmount,
    serviceChargeTaxAmount: orders.serviceChargeTaxAmount,
    pickupTime: orders.pickupTime,
    createdAt: orders.createdAt
  })
    .from(orders)
    .where(eq(orders.displayOrderId, displayOrderId))
    .get()

  if (!order) {
    throw createError({ statusCode: 404, message: 'Order not found' })
  }

  const items = await db.select({
    id: orderItems.id,
    menuItemId: orderItems.menuItemId,
    quantity: orderItems.quantity,
    price: orderItems.price,
    unitPrice: orderItems.unitPrice,
    image: orderItems.image,
    selectedOptions: orderItems.selectedOptions,
    specialInstructions: orderItems.specialInstructions
  })
    .from(orderItems)
    .where(eq(orderItems.orderId, order.id))
    .all()

  // Fetch menu item names
  const menuItemIds = [...new Set(items.map(i => i.menuItemId))]
  const menuItemRows = await Promise.all(
    menuItemIds.map(mid =>
      db.select({ id: menuItems.id, name: menuItems.name, image: menuItems.image })
        .from(menuItems)
        .where(eq(menuItems.id, mid))
        .get()
    )
  )
  const menuItemMap = new Map(menuItemRows.filter(Boolean).map(m => [m!.id, m!]))

  const itemsWithNames = items.map(item => ({
    ...item,
    name: menuItemMap.get(item.menuItemId)?.name || `Item ${item.menuItemId}`,
    image: item.image || menuItemMap.get(item.menuItemId)?.image || ''
  }))

  return { ...order, items: itemsWithNames }
})
