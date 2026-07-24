import { asc } from 'drizzle-orm'
import { useDB } from '~~/server/database'
import { posZones, posFloorItems, posTableTypes } from '~~/server/database/schema'
import { requirePosUser } from '~~/server/utils/posAuth'

// Floor plan for the POS: zones each with their tables + partitions, plus the
// table-type library the Arrange palette draws from.
// See growdaddy-pos/docs/BUILD_CONTRACT.md M03.
export default defineEventHandler(async (event) => {
  await requirePosUser(event)
  const db = useDB()

  const [zones, items, types] = await Promise.all([
    db.select().from(posZones).orderBy(asc(posZones.sortOrder)).all(),
    db.select().from(posFloorItems).orderBy(asc(posFloorItems.sortOrder)).all(),
    db.select().from(posTableTypes).orderBy(asc(posTableTypes.sortOrder)).all()
  ])

  const byZone = new Map<number, typeof items>()
  for (const it of items) {
    const list = byZone.get(it.zoneId) ?? []
    list.push(it)
    byZone.set(it.zoneId, list)
  }

  return {
    zones: zones.map(z => ({
      id: z.id,
      name: z.name,
      sortOrder: z.sortOrder,
      items: (byZone.get(z.id) ?? []).map(it => ({
        id: it.id,
        kind: it.kind,
        label: it.label,
        x: it.x, y: it.y, width: it.width, height: it.height,
        shape: it.shape,
        seats: it.seats
      }))
    })),
    types: types.map(t => ({
      id: t.id, name: t.name, width: t.width, height: t.height, shape: t.shape, seats: t.seats
    }))
  }
})
