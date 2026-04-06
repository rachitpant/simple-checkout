import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDB } from '~~/server/database'
import { taxItemOverrides, taxCategories } from '~~/server/database/schema'
import { requireAdminSession } from '~~/server/utils/auth'

const overrideSchema = z.object({
  menuItemId: z.number(),
  rate: z.number().min(0).max(100).optional().nullable(), // percentage
  rateTakeout: z.number().min(0).max(100).optional().nullable(),
  rateDinein: z.number().min(0).max(100).optional().nullable(),
  isExempt: z.boolean().default(false)
})

const bodySchema = z.object({
  overrides: z.array(overrideSchema)
})

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)

  const taxCategoryId = parseInt(event.context.params!.id)
  if (isNaN(taxCategoryId)) {
    throw createError({ statusCode: 400, message: 'Invalid tax category ID' })
  }

  const body = await readBody(event)
  const { overrides } = bodySchema.parse(body)

  const db = useDB()

  // Verify tax category exists
  const category = await db.select().from(taxCategories).where(eq(taxCategories.id, taxCategoryId)).get()
  if (!category) {
    throw createError({ statusCode: 404, message: 'Tax category not found' })
  }

  // Delete existing overrides and insert new ones
  await db.delete(taxItemOverrides).where(eq(taxItemOverrides.taxCategoryId, taxCategoryId))

  if (overrides.length > 0) {
    const now = new Date()
    await db.insert(taxItemOverrides).values(
      overrides.map(o => ({
        taxCategoryId,
        menuItemId: o.menuItemId,
        rate: o.rate != null ? o.rate / 100 : null,
        rateTakeout: o.rateTakeout != null ? o.rateTakeout / 100 : null,
        rateDinein: o.rateDinein != null ? o.rateDinein / 100 : null,
        isExempt: o.isExempt,
        createdAt: now,
        updatedAt: now
      }))
    )
  }

  // Return updated overrides
  const updated = await db.select().from(taxItemOverrides).where(eq(taxItemOverrides.taxCategoryId, taxCategoryId))
  return { data: updated }
})
