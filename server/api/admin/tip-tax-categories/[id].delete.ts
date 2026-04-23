import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDB } from '~~/server/database'
import { tipTaxCategories } from '~~/server/database/schema'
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
    throw createError({ statusCode: 400, message: 'Invalid tip tax category ID' })
  }

  const body = await readBody(event)
  const validated = removeSchema.parse(body)

  const db = useDB()
  const existing = await db.select().from(tipTaxCategories).where(eq(tipTaxCategories.id, id)).get()
  if (!existing) {
    throw createError({ statusCode: 404, message: 'Tip tax category not found' })
  }

  if (validated.deleteScheduled) {
    if (existing.lastActiveTaxId) {
      await db.update(tipTaxCategories)
        .set({ effectiveUntil: null, updatedAt: new Date() })
        .where(eq(tipTaxCategories.id, existing.lastActiveTaxId))
    }
    await db.delete(tipTaxCategories).where(eq(tipTaxCategories.id, id))
  }
  else {
    const effectiveUntil = validated.effectiveImmediately
      ? new Date()
      : new Date(new Date(validated.effectiveDate || Date.now()).getTime() - 1000)

    await db.update(tipTaxCategories)
      .set({ effectiveUntil, updatedAt: new Date() })
      .where(eq(tipTaxCategories.id, id))
  }

  return { success: true }
})
