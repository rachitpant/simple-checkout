import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDB } from '~~/server/database'
import { posRolePresets, posUsers, users } from '~~/server/database/schema'
import { posUserDTO, requirePosDevice, signPosSession } from '~~/server/utils/posAuth'

const loginSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1)
})

const invalidCredentialsError = createError({
  statusCode: 401,
  message: 'Invalid credentials' // vague on purpose, same as web login
})

// Username/password sign-in on a paired device. POS staff live in pos_users;
// the web SUPER ADMIN may sign in with their existing web credentials (same
// verifyPassword as /api/auth/login) and gets an auto-provisioned, linked
// pos_users row with full manager permissions.
export default defineEventHandler(async (event) => {
  const device = await requirePosDevice(event)
  const { username, password } = loginSchema.parse(await readBody(event))
  const uname = username.toLowerCase()
  const db = useDB()

  let posUser = await db.select().from(posUsers).where(eq(posUsers.username, uname)).get()

  if (posUser) {
    if (!posUser.isActive || !posUser.hashedPassword) throw invalidCredentialsError
    if (!(await verifyPassword(posUser.hashedPassword, password))) throw invalidCredentialsError
  }
  else {
    // Super-admin bootstrap path: existing web credentials, superadmin only.
    const webUser = await db.query.users.findFirst({
      where: (u, { eq: eqOp }) => eqOp(u.email, uname)
    })
    if (!webUser?.hashedPassword || !webUser.isSuperAdmin) throw invalidCredentialsError
    if (!(await verifyPassword(webUser.hashedPassword, password))) throw invalidCredentialsError

    const managerPreset = await db.select().from(posRolePresets)
      .where(eq(posRolePresets.role, 'manager')).get()
    posUser = await db.insert(posUsers).values({
      username: uname,
      displayName: webUser.firstName || webUser.name || 'Owner',
      role: 'manager',
      permissions: managerPreset?.permissions ?? '{}',
      webUserId: webUser.id
    }).returning().get()
  }

  return {
    sessionToken: signPosSession(posUser.id, device.id),
    user: posUserDTO(posUser),
    pinSet: !!posUser.hashedPin
  }
})
