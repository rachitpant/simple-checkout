import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDB } from '~~/server/database'
import { orders } from '~~/server/database/schema'
import { requirePosUser } from '~~/server/utils/posAuth'

// Persist dine-in seating immediately (table assignment, convert to takeout,
// guest count) — WITHOUT touching items, totals or kitchen status. Unlike menu
// edits, these commit as soon as the staff make them. Onsite orders only.
const bodySchema = z.object({
  tables: z.array(z.string().max(40)).max(20).default([]),
  guests: z.number().int().min(0).max(99).nullable().optional()
})

export default defineEventHandler(async (event) => {
  const { posUser } = await requirePosUser(event)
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

  const name = tables.length ? `Table ${tables.join('+')}` : 'Takeout'
  await db.update(orders).set({
    tables: tables.length ? JSON.stringify(tables) : null,
    guests: guests ?? null,
    name,
    updatedAt: new Date()
  }).where(eq(orders.id, id)).run()

  return { ok: true, tables, guests: guests ?? null }
})
