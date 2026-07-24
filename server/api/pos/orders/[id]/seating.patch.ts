import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDB } from '~~/server/database'
import { orders } from '~~/server/database/schema'
import { requirePosUser } from '~~/server/utils/posAuth'
import { logOrderEvent, posActor } from '~~/server/utils/orderAudit'

// Persist dine-in seating immediately (table assignment, convert to takeout,
// guest count) — WITHOUT touching items, totals or kitchen status. Unlike menu
// edits, these commit as soon as the staff make them. Onsite orders only.
const bodySchema = z.object({
  tables: z.array(z.string().max(40)).max(20).default([]),
  guests: z.number().int().min(0).max(99).nullable().optional()
})

export default defineEventHandler(async (event) => {
  const { device, posUser } = await requirePosUser(event)
  let perms: Record<string, boolean> = {}
  try { perms = JSON.parse(posUser.permissions) } catch { /* empty */ }
  if (posUser.role !== 'admin' && !perms.editPlaced) {
    throw createError({ statusCode: 403, message: 'You need the edit-orders permission.' })
  }

  const id = parseInt(event.context.params!.id ?? '', 10)
  if (!Number.isFinite(id)) throw createError({ statusCode: 400, message: 'Bad order id' })

  const parsed = bodySchema.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 400, message: 'Invalid seating' })
  const { tables, guests } = parsed.data

  const db = useDB()
  const order = await db.select().from(orders).where(eq(orders.id, id)).get()
  if (!order) throw createError({ statusCode: 404, message: 'Order not found' })
  if (order.orderType !== 'onsite') {
    throw createError({ statusCode: 409, message: "Seating only applies to onsite orders" })
  }

  let oldTables: string[] = []
  try {
    oldTables = order.tables ? JSON.parse(order.tables) : []
  }
  catch { oldTables = [] }
  const oldGuests = order.guests ?? null
  const newGuests = guests ?? null

  const name = tables.length ? `Table ${tables.join('+')}` : 'Takeout'
  await db.update(orders).set({
    tables: tables.length ? JSON.stringify(tables) : null,
    guests: newGuests,
    name,
    updatedAt: new Date()
  }).where(eq(orders.id, id)).run()

  // Audit only real seating changes (this endpoint commits on every save).
  const tablesChanged = JSON.stringify(oldTables) !== JSON.stringify(tables)
  const guestsChanged = oldGuests !== newGuests
  if (tablesChanged || guestsChanged) {
    await logOrderEvent(db, id, posActor(device, posUser), 'tables_changed', {
      detail: {
        ...(tablesChanged ? { tables: { from: oldTables, to: tables } } : {}),
        ...(guestsChanged ? { guests: { from: oldGuests, to: newGuests } } : {})
      }
    })
  }

  return { ok: true, tables, guests: newGuests }
})
