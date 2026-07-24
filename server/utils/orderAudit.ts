import { orderEvents } from '~~/server/database/schema'
import type { useDB } from '~~/server/database'

// Shared writer for the append-only order_events audit trail. Both the web admin
// and the POS funnel through here so there is one timeline per order, and
// actor_name is always a snapshot (survives the actor later being deleted).
// See migrations 0008_order_audit / schema.ts orderEvents.

export type OrderAction =
  | 'placed' | 'items_added' | 'items_removed' | 'qty_changed'
  | 'payment_collected' | 'refund_issued' | 'status_changed' | 'tables_changed'

export interface OrderActor {
  actorType: 'pos_user' | 'web_user' | 'customer' | 'system'
  actorId: number | null
  actorName: string
  deviceId?: number | null
}

/**
 * Actor snapshot for a signed-in web admin. The session user has no numeric id,
 * so the email — the stable unique identifier — is embedded in actor_name to
 * record exactly which web user acted, e.g. "Rachit ⟨owner@satvik.test⟩ · Admin".
 */
export function webActor(user: { name?: string, email?: string, isSuperAdmin?: boolean, isSubAdmin?: boolean, isCpa?: boolean }): OrderActor {
  const roleLabel = user.isSuperAdmin ? 'Admin' : user.isSubAdmin ? 'Sub-admin' : user.isCpa ? 'CPA' : 'Staff'
  const who = user.email ? `${user.name || 'Web user'} ⟨${user.email}⟩` : (user.name || 'Web user')
  return { actorType: 'web_user', actorId: null, actorName: `${who} · ${roleLabel}` }
}

/** Actor snapshot for a POS staff session. */
export function posActor(device: { id: number }, posUser: { id: number, displayName: string, role: string }): OrderActor {
  const roleLabel = posUser.role === 'admin' ? 'Admin' : posUser.role.charAt(0).toUpperCase() + posUser.role.slice(1)
  return { actorType: 'pos_user', actorId: posUser.id, actorName: `${posUser.displayName} · ${roleLabel}`, deviceId: device.id }
}

export async function logOrderEvent(
  db: ReturnType<typeof useDB>,
  orderId: number,
  actor: OrderActor,
  action: OrderAction,
  opts: { detail?: unknown, amount?: number } = {}
): Promise<void> {
  await db.insert(orderEvents).values({
    orderId,
    actorType: actor.actorType,
    actorId: actor.actorId,
    actorName: actor.actorName,
    deviceId: actor.deviceId ?? null,
    action,
    detail: opts.detail !== undefined ? JSON.stringify(opts.detail) : null,
    amount: opts.amount ?? null
  }).run()
}
