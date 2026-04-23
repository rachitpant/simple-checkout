import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDB } from '~~/server/database'
import { taxCategories, taxItemOverrides } from '~~/server/database/schema'
import { requireAdminSession } from '~~/server/utils/auth'

const updateSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional().nullable(),
  rate: z.coerce.number().min(0).max(100), // percentage
  rateTakeout: z.coerce.number().min(0).max(100).optional().nullable(),
  rateDinein: z.coerce.number().min(0).max(100).optional().nullable(),
  appliesTo: z.enum(['all', 'takeout', 'dinein']),
  effectiveImmediately: z.boolean().default(true),
  effectiveFrom: z.string().optional(), // ISO date string
  inPlaceUpdate: z.boolean().default(false), // true for future/scheduled categories
  sortOrder: z.coerce.number().optional()
})

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)

  const id = parseInt(event.context.params!.id)
  if (isNaN(id)) {
    throw createError({ statusCode: 400, message: 'Invalid tax category ID' })
  }

  const body = await readBody(event)
  const validated = updateSchema.parse(body)

  const db = useDB()

  const existing = await db.select().from(taxCategories).where(eq(taxCategories.id, id)).get()
  if (!existing) {
    throw createError({ statusCode: 404, message: 'Tax category not found' })
  }

  // Future/scheduled category: update the row in place
  if (validated.inPlaceUpdate) {
    const newEffectiveFrom = validated.effectiveFrom ? new Date(validated.effectiveFrom) : existing.effectiveFrom

    const updated = await db.update(taxCategories)
      .set({
        name: validated.name,
        description: validated.description,
        rate: validated.rate / 100,
        rateTakeout: validated.rateTakeout != null ? validated.rateTakeout / 100 : null,
        rateDinein: validated.rateDinein != null ? validated.rateDinein / 100 : null,
        appliesTo: validated.appliesTo,
        effectiveFrom: newEffectiveFrom,
        sortOrder: validated.sortOrder ?? existing.sortOrder,
        updatedAt: new Date()
      })
      .where(eq(taxCategories.id, id))
      .returning()
      .get()

    // If effectiveFrom changed and there's a parent row, update its effectiveUntil
    if (existing.lastActiveTaxId) {
      const parentEndDate = new Date(newEffectiveFrom.getTime() - 1000)
      await db.update(taxCategories)
        .set({ effectiveUntil: parentEndDate, updatedAt: new Date() })
        .where(eq(taxCategories.id, existing.lastActiveTaxId))
    }

    return { data: updated }
  }

  // Active category: end old row, create new row
  const newEffectiveFrom = validated.effectiveImmediately
    ? new Date()
    : new Date(validated.effectiveFrom || Date.now())

  // End old row 1 second before new effective date (no gap, no overlap)
  const endDate = new Date(newEffectiveFrom.getTime() - 1000)

  await db.update(taxCategories)
    .set({ effectiveUntil: endDate, updatedAt: new Date() })
    .where(eq(taxCategories.id, id))

  const newCategory = await db.insert(taxCategories).values({
    name: validated.name,
    description: validated.description,
    rate: validated.rate / 100,
    rateTakeout: validated.rateTakeout != null ? validated.rateTakeout / 100 : null,
    rateDinein: validated.rateDinein != null ? validated.rateDinein / 100 : null,
    appliesTo: validated.appliesTo,
    effectiveFrom: newEffectiveFrom,
    effectiveUntil: null,
    lastActiveTaxId: id,
    sortOrder: validated.sortOrder ?? existing.sortOrder,
    externalId: existing.externalId
  }).returning().get()

  const oldOverrides = await db.select().from(taxItemOverrides).where(eq(taxItemOverrides.taxCategoryId, id))
  if (oldOverrides.length > 0) {
    const now = new Date()
    await db.insert(taxItemOverrides).values(
      oldOverrides.map(o => ({
        taxCategoryId: newCategory.id,
        menuItemId: o.menuItemId,
        rate: o.rate,
        rateTakeout: o.rateTakeout,
        rateDinein: o.rateDinein,
        isExempt: o.isExempt,
        createdAt: now,
        updatedAt: now
      }))
    )
  }

  return { data: newCategory }
})
