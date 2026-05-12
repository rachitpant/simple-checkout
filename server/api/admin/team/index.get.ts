import { eq, or } from 'drizzle-orm'
import { useDB } from '~~/server/database'
import { users, adminPermissions } from '~~/server/database/schema'
import { requireSuperAdminSession } from '~~/server/utils/auth'

export default defineEventHandler(async (event) => {
  await requireSuperAdminSession(event)

  const db = useDB()

  const members = await db
    .select({
      id: users.id,
      email: users.email,
      name: users.name,
      isSuperAdmin: users.isSuperAdmin,
      isSubAdmin: users.isSubAdmin,
      isCpa: users.isCpa,
      emailVerified: users.emailVerified,
      localAccountEmailVerified: users.localAccountEmailVerified,
      createdAt: users.createdAt,
      permissions: {
        menuEditing: adminPermissions.menuEditing,
        customers: adminPermissions.customers,
        orderEdit: adminPermissions.orderEdit,
        orderRefund: adminPermissions.orderRefund,
        coupons: adminPermissions.coupons,
        taxRates: adminPermissions.taxRates,
        tips: adminPermissions.tips
      }
    })
    .from(users)
    .leftJoin(adminPermissions, eq(adminPermissions.userId, users.id))
    .where(or(eq(users.isSuperAdmin, true), eq(users.isSubAdmin, true), eq(users.isCpa, true)))
    .all()

  return { data: members }
})
