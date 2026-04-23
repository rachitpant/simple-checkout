import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDB } from '~~/server/database'
import { serviceChargeTaxCategories, serviceChargeTaxItemOverrides } from '~~/server/database/schema'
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

  const serviceChargeTaxCategoryId = parseInt(event.context.params!.id)
  if (isNaN(serviceChargeTaxCategoryId)) {
    throw createError({ statusCode: 400, message: 'Invalid service charge tax category ID' })
  }

  const body = await readBody(event)
  const { overrides } = bodySchema.parse(body)

  const db = useDB()

  const category = await db.select().from(serviceChargeTaxCategories).where(eq(serviceChargeTaxCategories.id, serviceChargeTaxCategoryId)).get()
  if (!category) {
    throw createError({ statusCode: 404, message: 'Service charge tax category not found' })
  }

  await db.delete(serviceChargeTaxItemOverrides).where(eq(serviceChargeTaxItemOverrides.serviceChargeTaxCategoryId, serviceChargeTaxCategoryId))

  if (overrides.length > 0) {
    const now = new Date()
    await db.insert(serviceChargeTaxItemOverrides).values(
      overrides.map(o => ({
        serviceChargeTaxCategoryId,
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

  const updated = await db.select().from(serviceChargeTaxItemOverrides).where(eq(serviceChargeTaxItemOverrides.serviceChargeTaxCategoryId, serviceChargeTaxCategoryId))
  return { data: updated }
})
