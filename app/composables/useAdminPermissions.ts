export function useAdminPermissions() {
  const { user } = useUserSession()

  const isSuperAdmin = computed(() => user.value?.isSuperAdmin === true)
  const isSubAdmin = computed(() => user.value?.isSubAdmin === true)
  const isCpa = computed(() => user.value?.isCpa === true)
  const isAnyAdmin = computed(() => isSuperAdmin.value || isSubAdmin.value || isCpa.value)

  function can(permission: keyof NonNullable<typeof user.value>['permissions' & string]): boolean {
    if (isSuperAdmin.value) return true
    if (isCpa.value) return false
    return (user.value?.permissions as any)?.[permission] === true
  }

  return {
    isSuperAdmin,
    isSubAdmin,
    isCpa,
    isAnyAdmin,
    can,
    canEditMenu: computed(() => isSuperAdmin.value || (isSubAdmin.value && user.value?.permissions?.menuEditing === true)),
    canViewCustomers: computed(() => isSuperAdmin.value || (isSubAdmin.value && user.value?.permissions?.customers === true)),
    canEditOrder: computed(() => isSuperAdmin.value || (isSubAdmin.value && user.value?.permissions?.orderEdit === true)),
    canRefundOrder: computed(() => isSuperAdmin.value || (isSubAdmin.value && user.value?.permissions?.orderRefund === true)),
    canManageCoupons: computed(() => isSuperAdmin.value || (isSubAdmin.value && user.value?.permissions?.coupons === true)),
    canViewTaxRates: computed(() => isSuperAdmin.value || isCpa.value || (isSubAdmin.value && user.value?.permissions?.taxRates === true)),
    canViewTips: computed(() => isSuperAdmin.value || isCpa.value || (isSubAdmin.value && user.value?.permissions?.tips === true)),
    canViewAnnualReport: computed(() => isSuperAdmin.value || isCpa.value),
    canViewTransactions: computed(() => isSuperAdmin.value || (isSubAdmin.value && user.value?.permissions?.orderRefund === true)),
    canViewSettings: computed(() => isSuperAdmin.value),
    canViewPayouts: computed(() => isSuperAdmin.value),
    canManageTeam: computed(() => isSuperAdmin.value)
  }
}
