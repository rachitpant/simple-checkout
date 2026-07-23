import { desc, inArray } from 'drizzle-orm'
import { useDB } from '~~/server/database'
import { orders } from '~~/server/database/schema'
import { requirePosUser } from '~~/server/utils/posAuth'

// Open orders for the POS home screen. Online orders placed on the web
// storefront appear here live (poll cadence is client-side).
export default defineEventHandler(async (event) => {
  await requirePosUser(event)
  const rows = await useDB().select().from(orders)
    .where(inArray(orders.status, ['pending', 'preparing', 'ready']))
    .orderBy(desc(orders.createdAt))
    .limit(50)
    .all()

  const now = Date.now()
  return rows.map((o) => {
    const pickup = o.pickupTime
      ? new Date(o.pickupTime).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
      : null
    let tables: string[] = []
    try { tables = o.tables ? JSON.parse(o.tables) : [] } catch { tables = [] }
    return {
      id: o.id,
      displayId: o.displayOrderId ?? `#${o.id}`,
      source: o.orderType === 'online'
        ? (pickup ? `Online · pickup ${pickup}` : 'Online')
        : (o.name || 'Onsite'),
      byName: null,
      status: o.status,
      total: o.orderTotal,
      tables,
      guests: null,
      ageMinutes: Math.max(0, Math.round((now - new Date(o.createdAt).getTime()) / 60000)),
      isOnline: o.orderType === 'online'
    }
  })
})
