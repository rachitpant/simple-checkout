import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDB } from '~~/server/database'
import { posUsers } from '~~/server/database/schema'
import { posUserDTO, requirePosDevice, requirePosUser, signPosSession } from '~~/server/utils/posAuth'

const pinSchema = z.object({
  userId: z.number().int().positive(),
  pin: z.string().regex(/^\d{4}$/, 'PIN must be 4 digits'),
  set: z.boolean().optional().default(false)
})

// PIN quick sign-in (and first-time PIN setup, which requires the fresh
// password session from /auth/login for the same user).
export default defineEventHandler(async (event) => {
  const device = await requirePosDevice(event)
  const { userId, pin, set } = pinSchema.parse(await readBody(event))
  const db = useDB()

  if (set) {
    const { posUser } = await requirePosUser(event)
    if (posUser.id !== userId) {
      throw createError({ statusCode: 403, message: 'Cannot set another user\'s PIN' })
    }
    await db.update(posUsers)
      .set({ hashedPin: await hashPassword(pin), updatedAt: new Date() })
      .where(eq(posUsers.id, userId))
    const updated = await db.select().from(posUsers).where(eq(posUsers.id, userId)).get()
    return {
      sessionToken: signPosSession(userId, device.id),
      user: posUserDTO(updated!),
      pinSet: true
    }
  }

  const posUser = await db.select().from(posUsers).where(eq(posUsers.id, userId)).get()
  if (!posUser || !posUser.isActive || !posUser.hashedPin) {
    throw createError({ statusCode: 401, message: 'Wrong PIN' })
  }
  if (!(await verifyPassword(posUser.hashedPin, pin))) {
    throw createError({ statusCode: 401, message: 'Wrong PIN' })
  }
  return {
    sessionToken: signPosSession(posUser.id, device.id),
    user: posUserDTO(posUser),
    pinSet: true
  }
})
