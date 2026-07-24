import type { coupons, menuItems, menuCategories, menuFilters, menuItemFilters, menuItemTaxGroups, taxGroupRateOverrides, users, orders, orderItems, refunds, operatingHours, restaurantSettings, optionGroups, optionItems, taxCategories, taxItemOverrides, tipTaxCategories, tipTaxItemOverrides, serviceChargeTaxCategories, serviceChargeTaxItemOverrides, adminPermissions } from '~~/server/database/schema'

export interface Image {
  url: string
  caption: string
}

export type MenuItemOptionChoice = {
  name: string // "Carrot Sticks"
  price?: number // extra cost in dollars (undefined = free)
  default?: boolean // pre-selected
}

export type MenuItemOptionGroup = {
  name: string // "Ingredients", "Salad Dressing"
  choices: MenuItemOptionChoice[]
  selectionRule?: {
    type: 'atleast' | 'atmost' | 'exactly'
    count: number
  }
}

export type SelectedCartOption = {
  groupName: string
  choices: { name: string, price: number }[]
}

export type MenuItem = typeof menuItems.$inferSelect
export type CartItem = {
  menuItem: MenuItem
  quantity: number
  specialInstructions?: string
  selectedOptions?: SelectedCartOption[]
}
export type UserRow = typeof users.$inferSelect
export type AdminPermissionsRow = typeof adminPermissions.$inferSelect

export type AdminPermissions = {
  menuEditing: boolean
  customers: boolean
  orderEdit: boolean
  orderRefund: boolean
  coupons: boolean
  taxRates: boolean
  tips: boolean
}

export type AdminRole = 'super_admin' | 'sub_admin' | 'cpa'

export const ROLE_LABELS: Record<AdminRole, string> = {
  super_admin: 'Full Admin',
  sub_admin: 'Team Member',
  cpa: 'External CPA'
}

export const DEFAULT_SUB_ADMIN_PERMISSIONS: AdminPermissions = {
  menuEditing: true,
  customers: false,
  orderEdit: true,
  orderRefund: true,
  coupons: false,
  taxRates: false,
  tips: false
}

export type Coupon = typeof coupons.$inferSelect
export type Order = typeof orders.$inferSelect
export type Refund = typeof refunds.$inferSelect
export type OrderItem = typeof orderItems.$inferSelect
export type MenuCategory = typeof menuCategories.$inferSelect
export type MenuFilter = typeof menuFilters.$inferSelect
export type MenuItemFilter = typeof menuItemFilters.$inferSelect
export type OperatingHours = typeof operatingHours.$inferSelect
export type RestaurantSettings = typeof restaurantSettings.$inferSelect
export type OptionGroup = typeof optionGroups.$inferSelect
export type OptionItem = typeof optionItems.$inferSelect
export type MenuItemTaxGroup = typeof menuItemTaxGroups.$inferSelect
export type TaxGroupRateOverride = typeof taxGroupRateOverrides.$inferSelect
export type TaxCategory = typeof taxCategories.$inferSelect
export type TaxItemOverride = typeof taxItemOverrides.$inferSelect
export type TipTaxCategory = typeof tipTaxCategories.$inferSelect
export type TipTaxItemOverride = typeof tipTaxItemOverrides.$inferSelect
export type ServiceChargeTaxCategory = typeof serviceChargeTaxCategories.$inferSelect
export type ServiceChargeTaxItemOverride = typeof serviceChargeTaxItemOverrides.$inferSelect

export type ItemTaxDetail = {
  categoryId: number
  categoryName: string
  rate: number
  taxableAmount: number
  taxAmount: number
}

export type PendingCartItem = {
  menuItemId: number
  price: number
  quantity: number
  selectedOptions?: SelectedCartOption[]
  specialInstructions?: string
  taxDetails?: ItemTaxDetail[]
  tipTaxDetails?: ItemTaxDetail[]
  serviceChargeTaxDetails?: ItemTaxDetail[]
}

export type TaxAppliesTo = 'all' | 'takeout' | 'dinein'

export interface TaxCategoryWithOverrides extends TaxCategory {
  overrides: TaxItemOverride[]
  isCurrentlyActive: boolean
  isFuture: boolean
  scheduledUpdate?: TaxCategoryWithOverrides | null
}

export interface TipTaxCategoryWithOverrides extends TipTaxCategory {
  overrides: TipTaxItemOverride[]
  isCurrentlyActive: boolean
  isFuture: boolean
  scheduledUpdate?: TipTaxCategoryWithOverrides | null
}

export interface ServiceChargeTaxCategoryWithOverrides extends ServiceChargeTaxCategory {
  overrides: ServiceChargeTaxItemOverride[]
  isCurrentlyActive: boolean
  isFuture: boolean
  scheduledUpdate?: ServiceChargeTaxCategoryWithOverrides | null
}

// Extended order type with related data
export interface OrderPaymentSummary {
  paidOnline: number
  paidAtCounter: number
  collectedTotal: number
  refunded: number
  balanceDue: number
  refundOwed: number
  fullyPaid: boolean
  posPayments: { method: string, amount: number }[]
  hasAddOnBalance: boolean
  hasRefundOwed: boolean
}

export interface OrderWithItems extends Order {
  items: OrderItem[]
  payment?: OrderPaymentSummary
}

// Menu item with attached filters for public menu API
export interface MenuItemWithFilters extends MenuItem {
  filters: MenuFilter[]
}

// Menu category with nested items for public menu API
export interface MenuCategoryWithItems extends MenuCategory {
  items: MenuItemWithFilters[]
}

export type DiscountType = 'percentage' | 'flat'

export interface CreateCouponData {
  code: string
  discountType: DiscountType
  percentageDiscount?: number
  maxDiscountAmount?: number
  flatDiscountAmount?: number
  minimumAmount?: number
  usageLimit?: number
  validUntil?: string
  isActive: boolean
}

export interface UpdateCouponData {
  validUntil?: string
  isActive: boolean
}

export interface CancelOrderResponse {
  success: boolean
  refundProcessed: boolean
  refundAmount: number
}

export interface PickupSlot {
  time: string // HH:MM format
  available: boolean
}

// Tax reporting
export interface TaxReportCategory {
  categoryId: number
  categoryName: string
  rate: number
  totalTaxableAmount: number
  totalTaxCollected: number
  orderCount: number
}

export interface TaxReportSummary {
  startDate: string
  endDate: string
  totalOrders: number
  totalSubtotal: number
  totalTaxCollected: number
  totalServiceCharges: number
  totalVoluntaryTips: number
  totalRevenue: number
  categories: TaxReportCategory[]
}

export interface TaxReportOrder {
  id: number
  displayOrderId: string | null
  createdAt: Date | string | number
  subtotal: number
  taxAmount: number
  orderTotal: number
  taxDetails: { categoryId: number, categoryName: string, rate: number, taxableAmount: number, taxAmount: number }[]
  tipTaxDetails: { categoryId: number, categoryName: string, rate: number, taxableAmount: number, taxAmount: number }[]
  serviceChargeTaxDetails: { categoryId: number, categoryName: string, rate: number, taxableAmount: number, taxAmount: number }[]
}

/* Errors */

export class ItemUnavailableError extends Error {
  constructor(message: string) {
    super(message)
    Object.setPrototypeOf(this, ItemUnavailableError.prototype)
  }
}
