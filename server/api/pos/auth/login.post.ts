import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDB } from '~~/server/database'
import { posUsers } from '~~/server/database/schema'
import { posUserDTO, provisionSuperAdminPosUser, requirePosDevice, signPosSession } from '~~/server/utils/posAuth'

const loginSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1)
})

const invalidCredentialsError = createError({
  statusCode: 401,
  message: 'Invalid credentials' // vague on purpose, same as web login
})

// Credential sign-in on a paired device is for WEB SUPER ADMINS ONLY. They
// verify against their existing web account (same verifyPassword and users
// table as /api/auth/login) and get an auto-provisioned, linked pos_users
// admin row. Staff (server/cashier/manager) are created by an admin and sign
// in with their PIN — they never authenticate through this endpoint.
export default defineEventHandler(async (event) => {
  const device = await requirePosDevice(event)
  const { username, password } = loginSchema.parse(await readBody(event))
  const uname = username.toLowerCase()
  const db = useDB()

  const webUser = await db.query.users.findFirst({
    where: (u, { eq: eqOp }) => eqOp(u.email, uname)
  })
  if (!webUser?.hashedPassword || !webUser.isSuperAdmin) throw invalidCredentialsError
  if (!(await verifyPassword(webUser.hashedPassword, password))) throw invalidCredentialsError

  let posUser = await db.select().from(posUsers).where(eq(posUsers.username, uname)).get()
  posUser = posUser ?? await provisionSuperAdminPosUser(webUser)
  if (!posUser.isActive) throw invalidCredentialsError

  return {
    sessionToken: signPosSession(posUser.id, device.id),
    user: posUserDTO(posUser),
    pinSet: !!posUser.hashedPin
  }
})
