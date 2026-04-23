import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDB } from '~~/server/database'
import { serviceChargeTaxCategories } from '~~/server/database/schema'
import { requireAdminSession } from '~~/server/utils/auth'

const removeSchema = z.object({
  effectiveImmediately: z.boolean().default(true),
  effectiveDate: z.string().optional(),
  deleteScheduled: z.boolean().default(false)
})

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)

  const id = parseInt(event.context.params!.id)
  if (isNaN(id)) {
    throw createError({ statusCode: 400, message: 'Invalid service charge tax category ID' })
  }

  const body = await readBody(event)
  const validated = removeSchema.parse(body)

  const db = useDB()
  const existing = await db.select().from(serviceChargeTaxCategories).where(eq(serviceChargeTaxCategories.id, id)).get()
  if (!existing) {
    throw createError({ statusCode: 404, message: 'Service charge tax category not found' })
  }

  if (validated.deleteScheduled) {
    if (existing.lastActiveTaxId) {
      await db.update(serviceChargeTaxCategories)
        .set({ effectiveUntil: null, updatedAt: new Date() })
        .where(eq(serviceChargeTaxCategories.id, existing.lastActiveTaxId))
    }
    await db.delete(serviceChargeTaxCategories).where(eq(serviceChargeTaxCategories.id, id))
  }
  else {
    const effectiveUntil = validated.effectiveImmediately
      ? new Date()
      : new Date(new Date(validated.effectiveDate || Date.now()).getTime() - 1000)

    await db.update(serviceChargeTaxCategories)
      .set({ effectiveUntil, updatedAt: new Date() })
      .where(eq(serviceChargeTaxCategories.id, id))
  }

  return { success: true }
})
