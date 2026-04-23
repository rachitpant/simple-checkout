import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDB } from '~~/server/database'
import { tipTaxCategories, tipTaxItemOverrides } from '~~/server/database/schema'
import { requireAdminSession } from '~~/server/utils/auth'

const overrideSchema = z.object({
  menuItemId: z.number(),
  rate: z.number().min(0).max(100).optional().nullable(),
  rateTakeout: z.number().min(0).max(100).optional().nullable(),
  rateDinein: z.number().min(0).max(100).optional().nullable(),
  isExempt: z.boolean().default(false)
})

const bodySchema = z.object({
  overrides: z.array(overrideSchema)
})

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)

  const tipTaxCategoryId = parseInt(event.context.params!.id)
  if (isNaN(tipTaxCategoryId)) {
    throw createError({ statusCode: 400, message: 'Invalid tip tax category ID' })
  }

  const body = await readBody(event)
  const { overrides } = bodySchema.parse(body)

  const db = useDB()

  const category = await db.select().from(tipTaxCategories).where(eq(tipTaxCategories.id, tipTaxCategoryId)).get()
  if (!category) {
    throw createError({ statusCode: 404, message: 'Tip tax category not found' })
  }

  await db.delete(tipTaxItemOverrides).where(eq(tipTaxItemOverrides.tipTaxCategoryId, tipTaxCategoryId))

  if (overrides.length > 0) {
    const now = new Date()
    await db.insert(tipTaxItemOverrides).values(
      overrides.map(o => ({
        tipTaxCategoryId,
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

  const updated = await db.select().from(tipTaxItemOverrides).where(eq(tipTaxItemOverrides.tipTaxCategoryId, tipTaxCategoryId))
  return { data: updated }
})
