import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDB } from '~~/server/database'
import { posUsers } from '~~/server/database/schema'
import { posUserDTO, requirePosDevice, signPosSession, verifyPosExchangeToken } from '~~/server/utils/posAuth'

const exchangeSchema = z.object({ token: z.string().min(10) })

// Trades the one-time OAuth exchange token (from the callback's custom-scheme
// redirect) for a normal POS session on this paired device.
export default defineEventHandler(async (event) => {
  const device = await requirePosDevice(event)
  const { token } = exchangeSchema.parse(await readBody(event))

  const posUserId = verifyPosExchangeToken(token)
  if (!posUserId) {
    throw createError({ statusCode: 401, message: 'Sign-in expired — try again' })
  }

  const posUser = await useDB().select().from(posUsers)
    .where(eq(posUsers.id, posUserId)).get()
  if (!posUser || !posUser.isActive) {
    throw createError({ statusCode: 401, message: 'Sign-in expired — try again' })
  }

  return {
    sessionToken: signPosSession(posUser.id, device.id),
    user: posUserDTO(posUser),
    pinSet: !!posUser.hashedPin
  }
})
