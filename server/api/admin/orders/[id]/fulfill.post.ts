import { eq } from 'drizzle-orm'
import { useDB } from '~~/server/database'
import { orders, restaurantSettings } from '~~/server/database/schema'
import { requireAdminSession } from '~~/server/utils/auth'
import { sendOrderPreparingEmail, sendOrderReadyEmail } from '~~/server/services/orderEmail'
import { logOrderEvent, webActor } from '~~/server/utils/orderAudit'
import { getRestaurantTimezone } from '~~/server/utils/timezone'
import { format } from 'date-fns'
import { TZDate } from '@date-fns/tz'

const VALID_STATUSES = ['preparing', 'ready', 'completed'] as const

function formatOrderPickupTime(pickupTime: Date | null | undefined, timezone: string): string {
  if (!pickupTime) return ''
  try {
    const tzDate = new TZDate(pickupTime, timezone)
    return format(tzDate, "h:mm a")
  }
  catch {
    return ''
  }
}

export default defineEventHandler(async (event) => {
  const { user } = await requireAdminSession(event)
  const db = useDB()

  const orderId = parseInt(getRouterParam(event, 'id') as string)
  if (!orderId) {
    throw createError({ statusCode: 400, message: 'Invalid order ID' })
  }

  const body = await readBody(event) || {}
  const status = body.status || 'completed'

  if (!VALID_STATUSES.includes(status)) {
    throw createError({ statusCode: 400, message: `Invalid status: ${status}` })
  }

  const prev = await db.select({ status: orders.status }).from(orders).where(eq(orders.id, orderId)).get()

  await db
    .update(orders)
    .set({ status, updatedAt: new Date() })
    .where(eq(orders.id, orderId))

  if (prev && prev.status !== status) {
    await logOrderEvent(db, orderId, webActor(user), 'status_changed', {
      detail: { from: prev.status, to: status }
    })
  }

  // Send status emails for preparing and ready states
  if (status === 'preparing' || status === 'ready') {
    try {
      const order = await db.select().from(orders).where(eq(orders.id, orderId)).get()
      const customerEmail = order?.email
      const customerName = order?.name || 'Valued Customer'
      const displayOrderId = order?.displayOrderId || orderId.toString()

      if (customerEmail) {
        const [settings, timezone] = await Promise.all([
          db.select({ restaurantName: restaurantSettings.restaurantName })
            .from(restaurantSettings).get(),
          getRestaurantTimezone()
        ])
        const restaurantName = settings?.restaurantName || 'My Restaurant'
        const pickupTime = formatOrderPickupTime(order?.pickupTime as Date | null, timezone)

        const emailData = { customerName, customerEmail, orderId: displayOrderId, restaurantName, pickupTime }

        if (status === 'preparing') {
          await sendOrderPreparingEmail(event, emailData)
        }
        else {
          await sendOrderReadyEmail(event, emailData)
        }
      }
    }
    catch (emailError) {
      console.error(`Failed to send order ${status} email:`, emailError)
    }
  }

  return { success: true, status }
})
