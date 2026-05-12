import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDB } from '~~/server/database'
import { operatingHours } from '~~/server/database/schema'
import { requireAdminSession } from '~~/server/utils/auth'

const timePattern = /^\d{2}:\d{2}$/
const daySchema = z.object({
  dayOfWeek: z.number().int().min(0).max(6),
  openTime: z.string().regex(timePattern, 'Must be HH:MM format'),
  closeTime: z.string().regex(timePattern, 'Must be HH:MM format'),
  isClosed: z.boolean(),
  splitShiftEnabled: z.boolean().optional(),
  shift2OpenTime: z.string().nullable().optional(),
  shift2CloseTime: z.string().nullable().optional()
}).superRefine((data, ctx) => {
  if (data.splitShiftEnabled) {
    if (!data.shift2OpenTime || !timePattern.test(data.shift2OpenTime)) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Must be HH:MM format', path: ['shift2OpenTime'] })
    }
    if (!data.shift2CloseTime || !timePattern.test(data.shift2CloseTime)) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Must be HH:MM format', path: ['shift2CloseTime'] })
    }
  }
})

const updateHoursSchema = z.object({
  hours: z.array(daySchema).length(7, 'Must provide all 7 days')
})

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)

  try {
    const body = await readBody(event)
    const { hours } = updateHoursSchema.parse(body)

    // Verify all 7 days (0-6) are present
    const days = new Set(hours.map(h => h.dayOfWeek))
    if (days.size !== 7) {
      throw createError({ statusCode: 400, message: 'Must provide unique entries for all 7 days (0-6).' })
    }

    const db = useDB()
    const now = new Date()

    // Upsert each day
    const results = []
    for (const day of hours) {
      const existing = await db.select().from(operatingHours).where(eq(operatingHours.dayOfWeek, day.dayOfWeek)).get()

      if (existing) {
        const updated = await db.update(operatingHours)
          .set({
            openTime: day.openTime,
            closeTime: day.closeTime,
            isClosed: day.isClosed,
            splitShiftEnabled: day.splitShiftEnabled ?? false,
            shift2OpenTime: day.shift2OpenTime ?? null,
            shift2CloseTime: day.shift2CloseTime ?? null,
            updatedAt: now
          })
          .where(eq(operatingHours.dayOfWeek, day.dayOfWeek))
          .returning()
          .get()
        results.push(updated)
      }
      else {
        const inserted = await db.insert(operatingHours)
          .values({
            dayOfWeek: day.dayOfWeek,
            openTime: day.openTime,
            closeTime: day.closeTime,
            isClosed: day.isClosed,
            splitShiftEnabled: day.splitShiftEnabled ?? false,
            shift2OpenTime: day.shift2OpenTime ?? null,
            shift2CloseTime: day.shift2CloseTime ?? null,
            createdAt: now,
            updatedAt: now
          })
          .returning()
          .get()
        results.push(inserted)
      }
    }

    return { data: results }
  }
  catch (error: any) {
    if (error instanceof z.ZodError) {
      throw createError({
        statusCode: 400,
        message: `Validation failed: ${error.errors.map(err => `${err.path.join('.')}: ${err.message}`).join(', ')}`
      })
    }

    if (error.statusCode) throw error

    throw createError({
      statusCode: 500,
      message: 'Unable to update operating hours: ' + (error instanceof Error ? error.message : 'Unknown error')
    })
  }
})
