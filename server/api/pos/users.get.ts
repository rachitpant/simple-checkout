import { eq } from 'drizzle-orm'
import { useDB } from '~~/server/database'
import { posUsers } from '~~/server/database/schema'
import { posUserDTO, requirePosDevice } from '~~/server/utils/posAuth'

// Saved-login tiles on the lock screen: device auth only (pre-sign-in).
export default defineEventHandler(async (event) => {
  await requirePosDevice(event)
  const rows = await useDB().select().from(posUsers)
    .where(eq(posUsers.isActive, true)).all()
  return rows.map(posUserDTO)
})
