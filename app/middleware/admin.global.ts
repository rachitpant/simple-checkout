export default defineNuxtRouteMiddleware((to) => {
  if (!to.path.startsWith('/admin')) return

  const { loggedIn, user } = useUserSession()
  const u = user.value

  if (!loggedIn.value || (!u?.isSuperAdmin && !u?.isSubAdmin && !u?.isCpa)) {
    return navigateTo('/')
  }

  // Pages only super admins can access
  const superAdminOnly = ['/admin/settings', '/admin/payouts', '/admin/team']
  if (superAdminOnly.some(p => to.path.startsWith(p)) && !u?.isSuperAdmin) {
    return navigateTo('/admin')
  }

  // Pages CPAs cannot access
  const cpaBlocked = ['/admin/customers', '/admin/coupons', '/admin/gallery']
  if (u?.isCpa && cpaBlocked.some(p => to.path.startsWith(p))) {
    return navigateTo('/admin')
  }

  // Sub-admin permission-gated pages
  if (u?.isSubAdmin) {
    const perms = u.permissions
    if (to.path.startsWith('/admin/inventory') && !perms?.menuEditing) return navigateTo('/admin')
    if (to.path.startsWith('/admin/customers') && !perms?.customers) return navigateTo('/admin')
    if (to.path.startsWith('/admin/coupons') && !perms?.coupons) return navigateTo('/admin')
    if (to.path.startsWith('/admin/tax') && !perms?.taxRates) return navigateTo('/admin')
    if (to.path.startsWith('/admin/tips') && !perms?.tips) return navigateTo('/admin')
    if (to.path.startsWith('/admin/transactions') && !perms?.orderRefund) return navigateTo('/admin')
  }
})
