import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDB } from '~~/server/database'
import { posRolePresets, posUsers } from '~~/server/database/schema'
import { posUserDTO, requirePosUser } from '~~/server/utils/posAuth'

const createSchema = z.object({
  username: z.string().min(2).max(40),
  displayName: z.string().min(1).max(60),
  role: z.enum(['server', 'cashier', 'manager']),
  password: z.string().min(6)
})

// Create POS staff. Requires the manageUsers permission (managers and the
// auto-provisioned super admin).
export default defineEventHandler(async (event) => {
  const { posUser: creator } = await requirePosUser(event)
  const perms = JSON.parse(creator.permissions || '{}')
  if (!perms.manageUsers) {
    throw createError({ statusCode: 403, message: 'Only managers can add users' })
  }

  const body = createSchema.parse(await readBody(event))
  const db = useDB()
  const uname = body.username.toLowerCase()

  const existing = await db.select().from(posUsers).where(eq(posUsers.username, uname)).get()
  if (existing) {
    throw createError({ statusCode: 409, message: 'That username is taken' })
  }

  const preset = await db.select().from(posRolePresets)
    .where(eq(posRolePresets.role, body.role)).get()

  const row = await db.insert(posUsers).values({
    username: uname,
    displayName: body.displayName,
    role: body.role,
    hashedPassword: await hashPassword(body.password),
    permissions: preset?.permissions ?? '{}',
    createdByUserId: creator.id
  }).returning().get()

  setResponseStatus(event, 201)
  return posUserDTO(row)
})
