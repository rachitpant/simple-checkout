import { createHmac, createHash, randomBytes } from 'node:crypto'
import { eq } from 'drizzle-orm'
import type { H3Event } from 'h3'
import { useDB } from '~~/server/database'
import { posDevices, posRolePresets, posUsers } from '~~/server/database/schema'

// Bearer <deviceToken> identifies the paired iPad; X-POS-User carries the
// signed staff session. See growdaddy-pos/docs/BUILD_CONTRACT.md §1.

const SESSION_TTL_SECONDS = 60 * 60 * 12

function secret(): string {
  const s = process.env.NUXT_SESSION_PASSWORD
  if (!s) throw createError({ statusCode: 500, message: 'Session secret not configured' })
  return s
}

export function sha256(input: string): string {
  return createHash('sha256').update(input).digest('hex')
}

export function newDeviceToken(): string {
  return randomBytes(24).toString('hex')
}

export function signPosSession(posUserId: number, deviceId: number): string {
  const payload = Buffer.from(JSON.stringify({
    u: posUserId,
    d: deviceId,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS
  })).toString('base64url')
  const sig = createHmac('sha256', secret()).update(payload).digest('base64url')
  return `${payload}.${sig}`
}

function verifyPosSession(token: string): { u: number, d: number } | null {
  const [payload, sig] = token.split('.')
  if (!payload || !sig) return null
  const expected = createHmac('sha256', secret()).update(payload).digest('base64url')
  if (sig !== expected) return null
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString())
    if (typeof data.u !== 'number' || typeof data.d !== 'number') return null
    if (data.exp < Math.floor(Date.now() / 1000)) return null
    return data
  }
  catch { return null }
}

export type PosDeviceRow = typeof posDevices.$inferSelect
export type PosUserRow = typeof posUsers.$inferSelect

export async function requirePosDevice(event: H3Event): Promise<PosDeviceRow> {
  const header = getHeader(event, 'authorization') || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null
  if (!token) throw createError({ statusCode: 401, message: 'Device not paired' })
  const device = await useDB().select().from(posDevices)
    .where(eq(posDevices.tokenHash, sha256(token))).get()
  if (!device || device.revokedAt) {
    throw createError({ statusCode: 401, message: 'Device not paired' })
  }
  return device
}

export async function requirePosUser(event: H3Event): Promise<{ device: PosDeviceRow, posUser: PosUserRow }> {
  const device = await requirePosDevice(event)
  const token = getHeader(event, 'x-pos-user')
  const session = token ? verifyPosSession(token) : null
  if (!session || session.d !== device.id) {
    throw createError({ statusCode: 401, message: 'Sign in required' })
  }
  const posUser = await useDB().select().from(posUsers)
    .where(eq(posUsers.id, session.u)).get()
  if (!posUser || !posUser.isActive) {
    throw createError({ statusCode: 401, message: 'Sign in required' })
  }
  return { device, posUser }
}

/// Short-lived one-time token bridging OAuth (browser) back into the app.
/// Signed with the same secret; distinct `k` tag so it can't be replayed
/// as a session token.
export function signPosExchangeToken(posUserId: number): string {
  const payload = Buffer.from(JSON.stringify({
    k: 'pos-oauth-exchange',
    u: posUserId,
    exp: Math.floor(Date.now() / 1000) + 120
  })).toString('base64url')
  const sig = createHmac('sha256', secret()).update(payload).digest('base64url')
  return `${payload}.${sig}`
}

export function verifyPosExchangeToken(token: string): number | null {
  const [payload, sig] = token.split('.')
  if (!payload || !sig) return null
  const expected = createHmac('sha256', secret()).update(payload).digest('base64url')
  if (sig !== expected) return null
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString())
    if (data.k !== 'pos-oauth-exchange' || typeof data.u !== 'number') return null
    if (data.exp < Math.floor(Date.now() / 1000)) return null
    return data.u
  }
  catch { return null }
}

/// The web SUPER ADMIN is also a POS user: first sign-in (password or
/// Google) auto-provisions their linked pos_users row with the manager
/// preset. Shared by /auth/login and the OAuth callback branch.
export async function provisionSuperAdminPosUser(
  webUser: { id: number, email: string, firstName?: string | null, name?: string | null }
): Promise<PosUserRow> {
  const db = useDB()
  const uname = webUser.email.toLowerCase()
  const existing = await db.select().from(posUsers).where(eq(posUsers.username, uname)).get()
  if (existing) return existing
  const managerPreset = await db.select().from(posRolePresets)
    .where(eq(posRolePresets.role, 'manager')).get()
  return await db.insert(posUsers).values({
    username: uname,
    displayName: webUser.firstName || webUser.name || 'Owner',
    role: 'manager',
    permissions: managerPreset?.permissions ?? '{}',
    webUserId: webUser.id
  }).returning().get()
}

export function posUserDTO(row: PosUserRow) {
  let permissions: Record<string, boolean> = {}
  try { permissions = JSON.parse(row.permissions) }
  catch { /* default empty */ }
  return {
    id: row.id,
    username: row.username,
    displayName: row.displayName,
    role: row.role,
    permissions
  }
}
