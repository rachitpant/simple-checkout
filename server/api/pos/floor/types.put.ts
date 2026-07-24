import { z } from 'zod'
import { useDB } from '~~/server/database'
import { posTableTypes } from '~~/server/database/schema'
import { requirePosUser } from '~~/server/utils/posAuth'

// Replace the whole table-type library (the Table library tab saves all at once).
// Gated on `floorEdit`. Editing a type only changes the template — already-placed
// tables keep their own size/seats (they're independent pos_floor_items rows).
const bodySchema = z.object({
  types: z.array(z.object({
    name: z.string().min(1).max(40),
    width: z.number().positive(),
    height: z.number().positive(),
    shape: z.enum(['rect', 'round']).default('rect'),
    seats: z.number().int().min(0).max(99).default(4)
  })).max(50)
})

const r = (n: number) => Math.round(n)

export default defineEventHandler(async (event) => {
  const { posUser } = await requirePosUser(event)
  let perms: Record<string, boolean> = {}
  try {
    perms = JSON.parse(posUser.permissions)
  }
  catch { /* empty */ }
  if (posUser.role !== 'admin' && !perms.floorEdit) {
    throw createError({ statusCode: 403, message: 'You need the floor edit permission to change table types.' })
  }

  const parsed = bodySchema.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 400, message: 'Invalid table types: ' + parsed.error.issues[0]?.message })

  const db = useDB()
  await db.delete(posTableTypes).run()
  if (parsed.data.types.length > 0) {
    await db.insert(posTableTypes).values(
      parsed.data.types.map((t, i) => ({
        name: t.name, width: r(t.width), height: r(t.height), shape: t.shape, seats: t.seats, sortOrder: i
      }))
    ).run()
  }

  setResponseStatus(event, 200)
  return { ok: true }
})
