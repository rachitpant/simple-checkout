import { and, eq, gt, isNull } from 'drizzle-orm'
import { z } from 'zod'
import { useDB } from '~~/server/database'
import { posDevices, posPairingCodes, restaurantSettings } from '~~/server/database/schema'
import { newDeviceToken, sha256 } from '~~/server/utils/posAuth'

const pairSchema = z.object({
  code: z.string().min(4),
  name: z.string().optional().default('iPad')
})

// Pair an iPad: one-time code (from web admin → POS Devices, or the
// POS_PAIRING_CODE env for dev) → long-lived device token.
export default defineEventHandler(async (event) => {
  const { code, name } = pairSchema.parse(await readBody(event))
  const db = useDB()
  const now = new Date()

  let valid = false
  let pairedBy: number | null = null

  const envCode = process.env.POS_PAIRING_CODE
  if (envCode && code === envCode) {
    valid = true
  }
  else {
    const row = await db.select().from(posPairingCodes).where(and(
      eq(posPairingCodes.codeHash, sha256(code.toUpperCase())),
      isNull(posPairingCodes.usedAt),
      gt(posPairingCodes.expiresAt, now)
    )).get()
    if (row) {
      valid = true
      pairedBy = row.createdByUserId
      await db.update(posPairingCodes)
        .set({ usedAt: now })
        .where(eq(posPairingCodes.id, row.id))
    }
  }

  if (!valid) {
    throw createError({ statusCode: 401, message: 'Invalid or expired pairing code' })
  }

  const token = newDeviceToken()
  await db.insert(posDevices).values({
    name,
    tokenHash: sha256(token),
    pairedByUserId: pairedBy
  })

  const settings = await db.select().from(restaurantSettings).limit(1).get()
  return {
    deviceToken: token,
    venueName: settings?.restaurantName ?? 'Restaurant'
  }
})
