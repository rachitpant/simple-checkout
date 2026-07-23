import { z } from 'zod'
import { useDB } from '~~/server/database'
import { posZones, posFloorItems } from '~~/server/database/schema'
import { requirePosUser } from '~~/server/utils/posAuth'

// Replace the whole floor plan (the editor saves the full layout at once).
// Gated on the `floorEdit` permission — admins always pass. Zone/table ids are
// reassigned on save; occupancy links by table label, not id.
const itemSchema = z.object({
  kind: z.enum(['table', 'partition']),
  label: z.string().max(40).nullable().optional(),
  x: z.number(),
  y: z.number(),
  width: z.number().positive(),
  height: z.number().positive(),
  shape: z.enum(['rect', 'round']).default('rect'),
  seats: z.number().int().min(0).max(99).default(4)
})
const bodySchema = z.object({
  zones: z.array(z.object({
    name: z.string().min(1).max(40),
    sortOrder: z.number().int().default(0),
    items: z.array(itemSchema).default([])
  })).max(50)
})

const r = (n: number) => Math.round(n)

export default defineEventHandler(async (event) => {
  const { posUser } = await requirePosUser(event)
  let perms: Record<string, boolean> = {}
  try { perms = JSON.parse(posUser.permissions) } catch { /* empty */ }
  if (posUser.role !== 'admin' && !perms.floorEdit) {
    throw createError({ statusCode: 403, message: 'You need the floor edit permission to change the floor plan.' })
  }

  const parsed = bodySchema.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 400, message: 'Invalid floor layout: ' + parsed.error.issues[0]?.message })

  const db = useDB()
  // Full replace. Delete items first (FK), then zones, then reinsert.
  await db.delete(posFloorItems).run()
  await db.delete(posZones).run()

  for (const [zi, zone] of parsed.data.zones.entries()) {
    const inserted = await db.insert(posZones)
      .values({ name: zone.name, sortOrder: zone.sortOrder || zi })
      .returning().get()
    if (zone.items.length > 0) {
      await db.insert(posFloorItems).values(
        zone.items.map((it, i) => ({
          zoneId: inserted.id,
          kind: it.kind,
          label: it.kind === 'table' ? (it.label || `T${i + 1}`) : null,
          x: r(it.x), y: r(it.y), width: r(it.width), height: r(it.height),
          shape: it.shape,
          seats: it.seats,
          sortOrder: i
        }))
      ).run()
    }
  }

  setResponseStatus(event, 200)
  return { ok: true }
})
