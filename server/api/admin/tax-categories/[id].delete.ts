import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDB } from '~~/server/database'
import { taxCategories } from '~~/server/database/schema'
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
    throw createError({ statusCode: 400, message: 'Invalid tax category ID' })
  }

  const body = await readBody(event)
  const validated = removeSchema.parse(body)

  const db = useDB()

  const existing = await db.select().from(taxCategories).where(eq(taxCategories.id, id)).get()
  if (!existing) {
    throw createError({ statusCode: 404, message: 'Tax category not found' })
  }

  if (validated.deleteScheduled) {
    // Scheduled row: hard delete + restore parent's effectiveUntil to null
    if (existing.lastActiveTaxId) {
      await db.update(taxCategories)
        .set({ effectiveUntil: null, updatedAt: new Date() })
        .where(eq(taxCategories.id, existing.lastActiveTaxId))
    }
    await db.delete(taxCategories).where(eq(taxCategories.id, id))
  }
  else {
    // Active row: set effectiveUntil
    let effectiveUntil: Date
    if (validated.effectiveImmediately) {
      effectiveUntil = new Date()
    }
    else {
      const chosenDate = new Date(validated.effectiveDate || Date.now())
      effectiveUntil = new Date(chosenDate.getTime() - 1000)
    }

    await db.update(taxCategories)
      .set({ effectiveUntil, updatedAt: new Date() })
      .where(eq(taxCategories.id, id))
  }

  return { success: true }
})
