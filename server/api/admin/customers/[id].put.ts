import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDB } from '~~/server/database'
import { users } from '~~/server/database/schema'
import { requireAdminSession } from '~~/server/utils/auth'

const updateSchema = z.object({
  adminNotes: z.string().optional()
})

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)

  const id = parseInt(event.context.params!.id)
  if (isNaN(id)) {
    throw createError({ statusCode: 400, message: 'Invalid customer ID' })
  }

  const body = await readBody(event)
  const validated = updateSchema.parse(body)

  const db = useDB()
  const updated = await db.update(users)
    .set({
      adminNotes: validated.adminNotes ?? null,
      updatedAt: new Date()
    })
    .where(eq(users.id, id))
    .returning()
    .get()

  if (!updated) {
    throw createError({ statusCode: 404, message: 'Customer not found' })
  }

  return { success: true }
})
