import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDB } from '~~/server/database'
import { restaurantSettings } from '~~/server/database/schema'
import { requireAdminSession } from '~~/server/utils/auth'

const updateSettingsSchema = z.object({
  restaurantName: z.string().min(1).optional(),
  timezone: z.string().optional(),
  orderCutoffMinutes: z.number().int().min(0).optional(),
  minOrderLeadMinutes: z.number().int().min(0).optional(),
  pickupSlotInterval: z.number().int().min(5).max(60).optional(),
  pickupSlotWindowHours: z.number().min(0.5).max(12).optional(),
  splitShiftsEnabled: z.boolean().optional()
})

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)

  try {
    const body = await readBody(event)
    const validated = updateSettingsSchema.parse(body)

    // Upsert: update if exists, insert if not
    let settings = await useDB().select().from(restaurantSettings).where(eq(restaurantSettings.id, 1)).get()

    if (settings) {
      settings = await useDB().update(restaurantSettings)
        .set({
          ...validated,
          updatedAt: new Date()
        })
        .where(eq(restaurantSettings.id, 1))
        .returning()
        .get()
    }
    else {
      settings = await useDB().insert(restaurantSettings)
        .values({
          id: 1,
          restaurantName: validated.restaurantName ?? 'My Restaurant',
          timezone: validated.timezone ?? 'America/New_York',
          orderCutoffMinutes: validated.orderCutoffMinutes ?? 40,
          minOrderLeadMinutes: validated.minOrderLeadMinutes ?? 20,
          pickupSlotInterval: validated.pickupSlotInterval ?? 15,
          pickupSlotWindowHours: validated.pickupSlotWindowHours ?? 2.5,
          createdAt: new Date(),
          updatedAt: new Date()
        })
        .returning()
        .get()
    }

    return { data: settings }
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
      message: 'Unable to update settings: ' + (error instanceof Error ? error.message : 'Unknown error')
    })
  }
})
