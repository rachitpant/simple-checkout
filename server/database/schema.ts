import { sql } from 'drizzle-orm'
import { integer, sqliteTable, text, real, check, unique, uniqueIndex, index } from 'drizzle-orm/sqlite-core'

export const menuCategories = sqliteTable('menu_categories', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  description: text('description'),
  sortOrder: integer('sort_order').notNull().default(0),
  visible: integer('visible', { mode: 'boolean' }).notNull().default(true),
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`),
  updatedAt: integer('updated_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`)
})

export const menuFilters = sqliteTable('menu_filters', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull().unique(),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`),
  updatedAt: integer('updated_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`)
})

export const menuItemTaxGroups = sqliteTable('menu_item_tax_groups', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull().unique(),
  description: text('description'),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`),
  updatedAt: integer('updated_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`)
})

export const taxGroupRateOverrides = sqliteTable('tax_group_rate_overrides', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  targetType: text('target_type').notNull(), // 'food_tax' | 'tip_tax' | 'service_charge_tax'
  taxCategoryId: integer('tax_category_id').notNull(),
  menuItemTaxGroupId: integer('menu_item_tax_group_id').notNull().references(() => menuItemTaxGroups.id, { onDelete: 'cascade' }),
  isExempt: integer('is_exempt', { mode: 'boolean' }).notNull().default(false),
  rate: real('rate'),
  rateTakeout: real('rate_takeout'),
  rateDinein: real('rate_dinein'),
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`),
  updatedAt: integer('updated_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`)
}, table => [
  unique('unique_tax_group_override').on(table.targetType, table.taxCategoryId, table.menuItemTaxGroupId)
])

export const menuItems = sqliteTable('menu_items', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  shortName: text('short_name'),
  description: text('description'),
  price: real('price').notNull(),
  image: text('image').notNull(),
  categoryId: integer('category_id').references(() => menuCategories.id),
  taxGroupId: integer('tax_group_id').references(() => menuItemTaxGroups.id),
  sortOrder: integer('sort_order').notNull().default(0),
  available: integer('available', { mode: 'boolean' }).notNull().default(true),
  hidden: integer('hidden', { mode: 'boolean' }).notNull().default(false),
  availableStartTime: text('available_start_time'), // HH:MM format, e.g. "11:00"
  availableEndTime: text('available_end_time'), // HH:MM format, e.g. "21:00"
  availableDays: text('available_days'), // Comma-separated day numbers: "0,6" (0=Sun, 6=Sat)
  options: text('options'), // JSON: MenuItemOptionGroup[]
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`),
  updatedAt: integer('updated_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`)
}, table => [
  check('valid_menu_item_fields', sql`
    ${table.name} != '' AND
    ${table.price} != '' AND
    ${table.price} > 0 AND
    ${table.image} != '' AND
    (${table.available} IN (0, 1)) AND
    (${table.hidden} IN (0, 1)) AND
    ${table.createdAt} > 0 AND
    ${table.updatedAt} > 0
  `)
])

export const menuItemFilters = sqliteTable('menu_item_filters', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  menuItemId: integer('menu_item_id').notNull().references(() => menuItems.id, { onDelete: 'cascade' }),
  filterId: integer('filter_id').notNull().references(() => menuFilters.id, { onDelete: 'cascade' })
}, table => [
  unique('unique_item_filter').on(table.menuItemId, table.filterId)
])

export const users = sqliteTable('users', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  email: text('email').notNull().unique(),
  name: text('name').notNull(),
  firstName: text('first_name'),
  lastName: text('last_name'),
  picture: text('picture'),
  hashedPassword: text('hashed_password'),
  emailVerified: integer('email_verified', { mode: 'boolean' }).notNull().default(false),
  isSuperAdmin: integer('is_super_admin', { mode: 'boolean' }).notNull().default(false),
  isSubAdmin: integer('is_sub_admin', { mode: 'boolean' }).notNull().default(false),
  isCpa: integer('is_cpa', { mode: 'boolean' }).notNull().default(false),
  notifyForOrderConfirmation: integer('notify_for_order_confirmation', { mode: 'boolean' }).notNull().default(false),
  notifyForOrderStatusChange: integer('notify_for_order_status_change', { mode: 'boolean' }).notNull().default(false),
  localAccountEmailVerified: integer('local_account_email_verified', { mode: 'boolean' }).notNull().default(false),
  phone: text('phone'),
  stripeCustomerId: text('stripe_customer_id'),
  adminNotes: text('admin_notes'),
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`),
  updatedAt: integer('updated_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`)
})

export const adminPermissions = sqliteTable('admin_permissions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').notNull().unique().references(() => users.id, { onDelete: 'cascade' }),
  menuEditing: integer('menu_editing', { mode: 'boolean' }).notNull().default(true),
  customers: integer('customers', { mode: 'boolean' }).notNull().default(false),
  orderEdit: integer('order_edit', { mode: 'boolean' }).notNull().default(true),
  orderRefund: integer('order_refund', { mode: 'boolean' }).notNull().default(true),
  coupons: integer('coupons', { mode: 'boolean' }).notNull().default(false),
  taxRates: integer('tax_rates', { mode: 'boolean' }).notNull().default(false),
  tips: integer('tips', { mode: 'boolean' }).notNull().default(false),
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`),
  updatedAt: integer('updated_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`)
})

export const orders = sqliteTable('orders', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').references(() => users.id),
  status: text('status').notNull(), // 'pending', 'preparing', 'ready', 'completed', 'cancelled'
  orderTotal: real('order_total').notNull(),
  originalAmount: real('original_amount'),
  couponCode: text('coupon_code'),
  couponDiscountAmount: real('coupon_discount_amount').default(0),
  taxAmount: real('tax_amount').default(0),
  taxDetails: text('tax_details'), // JSON: per-category tax breakdown
  tipAmount: real('tip_amount').default(0),
  tipTaxAmount: real('tip_tax_amount').default(0),
  tipTaxDetails: text('tip_tax_details'),
  serviceChargeAmount: real('service_charge_amount').default(0),
  serviceChargeTaxAmount: real('service_charge_tax_amount').default(0),
  serviceChargeTaxDetails: text('service_charge_tax_details'),
  orderType: text('order_type').notNull(), // 'online', 'onsite'
  pickupTime: integer('pickup_time', { mode: 'timestamp' }),
  phoneNumber: text('phone_number'),
  email: text('email').notNull(),
  name: text('name').notNull(),
  paymentIntentId: text('payment_intent_id').unique(),
  displayOrderId: text('display_order_id'),
  tables: text('tables'), // POS dine-in: JSON array of table labels
  guests: integer('guests'), // POS dine-in: guest count
  paymentMethod: text('payment_method'), // POS tender: 'card' | 'cash'
  amountCollected: real('amount_collected'), // POS: total collected so far (nil = derive from status)
  errorMessage: text('error_message'),
  adminDiscount: real('admin_discount').notNull().default(0),
  isEdited: integer('is_edited', { mode: 'boolean' }).notNull().default(false),
  editedAt: integer('edited_at', { mode: 'timestamp' }),
  editReason: text('edit_reason'), // 'kitchen' | 'customer'
  editNote: text('edit_note'),
  viewed: integer('viewed', { mode: 'boolean' }).notNull().default(false),
  stripeAccountId: text('stripe_account_id'),
  stripeChargeId: text('stripe_charge_id'),
  stripeFee: real('stripe_fee'),
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`),
  updatedAt: integer('updated_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`)
}, table => [
  check('valid_order', sql`
    ${table.status} IN ('pending', 'preparing', 'ready', 'completed', 'cancelled', 'refunded', 'partly-refunded') AND
    ${table.orderType} IN ('online', 'onsite') AND
    ${table.orderTotal} >= 0 AND
    (${table.originalAmount} IS NULL OR ${table.originalAmount} >= 0) AND
    (${table.couponDiscountAmount} IS NULL OR ${table.couponDiscountAmount} >= 0) AND
    (${table.originalAmount} IS NULL OR ${table.couponDiscountAmount} IS NULL OR ${table.originalAmount} >= ${table.couponDiscountAmount}) AND
    ${table.email} != '' AND
    ${table.name} != '' AND
    ${table.phoneNumber}!= ''
  `),
  index('idx_orders_created_at').on(table.createdAt),
  index('idx_orders_status').on(table.status),
  index('idx_orders_email').on(table.email),
  index('idx_orders_user_id').on(table.userId),
  index('idx_orders_status_created').on(table.status, table.createdAt)
])

export const orderItems = sqliteTable('order_items', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  orderId: integer('order_id').notNull().references(() => orders.id),
  menuItemId: integer('menu_item_id').notNull().references(() => menuItems.id),
  image: text('image').notNull(),
  quantity: integer('quantity').notNull(),
  price: real('price').notNull(),
  unitPrice: real('unit_price'),
  specialInstructions: text('special_instructions'),
  selectedOptions: text('selected_options'), // JSON blob
  taxDetails: text('tax_details'), // JSON: [{ categoryName, rate, taxAmount }]
  tipTaxDetails: text('tip_tax_details'), // JSON: per-category tax breakdown on voluntary tip for this item
  serviceChargeTaxDetails: text('service_charge_tax_details'), // JSON: per-category tax breakdown on service charge for this item
  addedAt: integer('added_at', { mode: 'timestamp' }), // set when a POS add-on inserted this line after placement; null = original
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`),
  updatedAt: integer('updated_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`)
}, table => [
  index('idx_order_items_order_id').on(table.orderId),
  index('idx_order_items_menu_item_id').on(table.menuItemId)
])

export const refunds = sqliteTable('refunds', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  orderId: integer('order_id').notNull().references(() => orders.id),
  amount: real('amount').notNull(),
  refundReference: text('refund_reference'),
  reason: text('reason'),
  source: text('source').notNull().default('manual'), // 'edit' | 'manual' | 'cancel'
  arn: text('arn'),
  actorId: integer('actor_id'), // pos_users.id / users.id who issued it (null = system/customer-facing)
  actorName: text('actor_name'), // snapshot so attribution survives user deletion
  posPaymentId: integer('pos_payment_id'), // pos_payments row this refund reverses (null = online/order-level charge)
  refundInitiatedOn: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`)
}, table => ({
  check: check('valid_refund', sql`
    ${table.amount} > 0
  `)
}))

export const coupons = sqliteTable('coupons', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  code: text('code').notNull().unique(),
  discountType: text('discount_type').notNull().default('percentage'), // 'percentage', 'flat'
  percentageDiscount: real('percentage_discount'),
  maxDiscountAmount: real('max_discount_amount'),
  flatDiscountAmount: real('flat_discount_amount'),
  minimumAmount: real('minimum_amount'),
  validUntil: integer('valid_until', { mode: 'timestamp' }),
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
  usageLimit: integer('usage_limit'),
  usageCount: integer('usage_count').notNull().default(0),
  aggregatedDiscountTracker: real('aggregated_discount_tracker').default(0),
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`),
  updatedAt: integer('updated_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`)
}, table => [
  check('valid_coupon_fields', sql`
    ${table.code} != '' AND
    ${table.discountType} IN ('percentage', 'flat') AND
    (
      (${table.discountType} = 'percentage' AND
       ${table.percentageDiscount} IS NOT NULL AND
       ${table.percentageDiscount} > 0 AND
       ${table.percentageDiscount} <= 100 AND
       (${table.maxDiscountAmount} IS NULL OR ${table.maxDiscountAmount} > 0) AND
       ${table.flatDiscountAmount} IS NULL
      ) OR
      (${table.discountType} = 'flat' AND
       ${table.flatDiscountAmount} IS NOT NULL AND
       ${table.flatDiscountAmount} > 0 AND
       ${table.percentageDiscount} IS NULL AND
       ${table.maxDiscountAmount} IS NULL
      )
    ) AND
    (${table.minimumAmount} IS NULL OR ${table.minimumAmount} > 0) AND
    (${table.validUntil} IS NULL OR ${table.validUntil} > ${table.createdAt}) AND
    (${table.usageLimit} IS NULL OR ${table.usageLimit} > 0) AND
    ${table.aggregatedDiscountTracker} >=0 AND
    ${table.usageCount} >= 0 AND
    (${table.isActive} IN (0, 1))
  `)
])

// Operating hours per day of week
export const operatingHours = sqliteTable('operating_hours', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  dayOfWeek: integer('day_of_week').notNull(), // 0=Sunday, 6=Saturday
  openTime: text('open_time').notNull(), // HH:MM format
  closeTime: text('close_time').notNull(), // HH:MM format
  isClosed: integer('is_closed', { mode: 'boolean' }).notNull().default(false),
  splitShiftEnabled: integer('split_shift_enabled', { mode: 'boolean' }).notNull().default(false),
  shift2OpenTime: text('shift2_open_time'), // HH:MM, null if no second shift
  shift2CloseTime: text('shift2_close_time'), // HH:MM, null if no second shift
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`),
  updatedAt: integer('updated_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`)
}, table => [
  unique().on(table.dayOfWeek)
])

// Single-row restaurant settings
export const restaurantSettings = sqliteTable('restaurant_settings', {
  id: integer('id').primaryKey(),
  restaurantName: text('restaurant_name').notNull().default('My Restaurant'),
  timezone: text('timezone').notNull().default('America/New_York'),
  orderCutoffMinutes: integer('order_cutoff_minutes').notNull().default(40),
  splitShiftsEnabled: integer('split_shifts_enabled', { mode: 'boolean' }).notNull().default(false),
  minOrderLeadMinutes: integer('min_order_lead_minutes').notNull().default(20),
  pickupSlotInterval: integer('pickup_slot_interval').notNull().default(15),
  pickupSlotWindowHours: real('pickup_slot_window_hours').notNull().default(2.5),
  tipEnabled: integer('tip_enabled', { mode: 'boolean' }).notNull().default(false),
  tipMode: text('tip_mode').notNull().default('voluntary'), // 'voluntary' | 'mandatory'
  tipRates: text('tip_rates').notNull().default('[15, 18, 24]'), // JSON array of percentages (voluntary)
  mandatoryGratuityRate: real('mandatory_gratuity_rate').notNull().default(18), // percentage (mandatory)
  mandatoryGratuityThreshold: real('mandatory_gratuity_threshold'), // dollar amount; NULL = applies to all orders
  tipSubjectToTax: integer('tip_subject_to_tax', { mode: 'boolean' }).notNull().default(false),
  serviceChargeSubjectToTax: integer('service_charge_subject_to_tax', { mode: 'boolean' }).notNull().default(false),
  tipLabel: text('tip_label').notNull().default('Gratuity'),
  stripeAccountId: text('stripe_account_id'),
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`),
  updatedAt: integer('updated_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`)
}, table => [
  check('single_row', sql`${table.id} = 1`)
])

// Pending carts: stores cart JSON keyed by cartRefId (UUID)
// Cart exists from first item add, before any payment intent
export const pendingCarts = sqliteTable('pending_carts', {
  cartRefId: text('cart_ref_id').primaryKey(),
  userEmail: text('user_email'),
  paymentIntentId: text('payment_intent_id'),
  cartItems: text('cart_items').notNull(), // JSON: slim cart for frontend hydration
  validatedCartItems: text('validated_cart_items'), // JSON: server-validated items for webhook
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`),
  lastUpdatedAt: integer('last_updated_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`)
})

// Tax categories: each row is a separate tax type (e.g., "State Sales Tax", "County F&B Tax")
// Multiple rows can share the same name — each represents a rate period (effectiveFrom → effectiveUntil)
export const taxCategories = sqliteTable('tax_categories', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  description: text('description'),
  rate: real('rate').notNull(), // decimal, e.g. 0.0625 for 6.25%
  rateTakeout: real('rate_takeout'), // NULL = same as default rate
  rateDinein: real('rate_dinein'), // NULL = same as default rate
  appliesTo: text('applies_to').notNull().default('all'), // 'all' | 'takeout' | 'dinein'
  effectiveFrom: integer('effective_from', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`),
  effectiveUntil: integer('effective_until', { mode: 'timestamp' }), // NULL = no end date
  lastActiveTaxId: integer('last_active_tax_id'), // Points to the row this rate update replaces
  sortOrder: integer('sort_order').notNull().default(0),
  externalId: text('external_id'), // Future: DAVO/Avalara tax jurisdiction ID
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`),
  updatedAt: integer('updated_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`)
})

// Per-item tax overrides: allows exempting items or setting different rates per tax category
export const taxItemOverrides = sqliteTable('tax_item_overrides', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  taxCategoryId: integer('tax_category_id').notNull().references(() => taxCategories.id, { onDelete: 'cascade' }),
  menuItemId: integer('menu_item_id').notNull().references(() => menuItems.id, { onDelete: 'cascade' }),
  rate: real('rate'), // Override rate (NULL = use category default)
  rateTakeout: real('rate_takeout'),
  rateDinein: real('rate_dinein'),
  isExempt: integer('is_exempt', { mode: 'boolean' }).notNull().default(false),
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`),
  updatedAt: integer('updated_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`)
}, table => [
  unique('unique_tax_item').on(table.taxCategoryId, table.menuItemId)
])

// Tax categories for gratuity/service charges (mirrors tax_categories structure)
export const tipTaxCategories = sqliteTable('tip_tax_categories', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  description: text('description'),
  rate: real('rate').notNull(),
  rateTakeout: real('rate_takeout'),
  rateDinein: real('rate_dinein'),
  appliesTo: text('applies_to').notNull().default('all'), // 'all' | 'takeout' | 'dinein'
  effectiveFrom: integer('effective_from', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`),
  effectiveUntil: integer('effective_until', { mode: 'timestamp' }),
  lastActiveTaxId: integer('last_active_tax_id'),
  sourceTaxCategoryId: integer('source_tax_category_id'),
  conditionType: text('condition_type').notNull().default('always'), // 'always' | 'rate_exceeds'
  conditionThreshold: real('condition_threshold'), // e.g. 20.0 means gratuity must exceed 20% of subtotal
  sortOrder: integer('sort_order').notNull().default(0),
  externalId: text('external_id'),
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`),
  updatedAt: integer('updated_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`)
})

export const tipTaxItemOverrides = sqliteTable('tip_tax_item_overrides', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  tipTaxCategoryId: integer('tip_tax_category_id').notNull().references(() => tipTaxCategories.id, { onDelete: 'cascade' }),
  menuItemId: integer('menu_item_id').notNull().references(() => menuItems.id, { onDelete: 'cascade' }),
  rate: real('rate'),
  rateTakeout: real('rate_takeout'),
  rateDinein: real('rate_dinein'),
  isExempt: integer('is_exempt', { mode: 'boolean' }).notNull().default(false),
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`),
  updatedAt: integer('updated_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`)
}, table => [
  unique('unique_tip_tax_item').on(table.tipTaxCategoryId, table.menuItemId)
])

// Tax categories for mandatory service charges (mirrors tip_tax_categories)
export const serviceChargeTaxCategories = sqliteTable('service_charge_tax_categories', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  description: text('description'),
  rate: real('rate').notNull(),
  rateTakeout: real('rate_takeout'),
  rateDinein: real('rate_dinein'),
  appliesTo: text('applies_to').notNull().default('all'),
  effectiveFrom: integer('effective_from', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`),
  effectiveUntil: integer('effective_until', { mode: 'timestamp' }),
  lastActiveTaxId: integer('last_active_tax_id'),
  sourceTaxCategoryId: integer('source_tax_category_id'),
  conditionType: text('condition_type').notNull().default('always'),
  conditionThreshold: real('condition_threshold'),
  sortOrder: integer('sort_order').notNull().default(0),
  externalId: text('external_id'),
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`),
  updatedAt: integer('updated_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`)
})

export const serviceChargeTaxItemOverrides = sqliteTable('service_charge_tax_item_overrides', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  serviceChargeTaxCategoryId: integer('service_charge_tax_category_id').notNull().references(() => serviceChargeTaxCategories.id, { onDelete: 'cascade' }),
  menuItemId: integer('menu_item_id').notNull().references(() => menuItems.id, { onDelete: 'cascade' }),
  rate: real('rate'),
  rateTakeout: real('rate_takeout'),
  rateDinein: real('rate_dinein'),
  isExempt: integer('is_exempt', { mode: 'boolean' }).notNull().default(false),
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`),
  updatedAt: integer('updated_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`)
}, table => [
  unique('unique_sc_tax_item').on(table.serviceChargeTaxCategoryId, table.menuItemId)
])

export const teamInvitations = sqliteTable('team_invitations', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  token: text('token').notNull().unique(),
  expiresAt: integer('expires_at', { mode: 'timestamp' }).notNull(),
  cancelledAt: integer('cancelled_at', { mode: 'timestamp' }),
  usedAt: integer('used_at', { mode: 'timestamp' }),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(sql`(cast(strftime('%s','now') as int))`),
})

// Push notification subscriptions for admin order alerts
export const pushSubscriptions = sqliteTable('push_subscriptions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  endpoint: text('endpoint').notNull().unique(),
  keyP256dh: text('key_p256dh').notNull(),
  keyAuth: text('key_auth').notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`)
})


// ── POS (GrowdaddyPOS iPad app) ─────────────────────────────────────────────
// POS staff are separate from web users: only the web super admin signs into
// the POS with web credentials (auto-provisioned below via webUserId link);
// everyone else exists solely in pos_users. See growdaddy-pos/docs/BUILD_CONTRACT.md.

export const posUsers = sqliteTable('pos_users', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  username: text('username').notNull().unique(),
  displayName: text('display_name').notNull(),
  role: text('role').notNull().default('server'), // 'admin' (web-linked super admin) | 'server' | 'cashier' | 'manager'
  hashedPin: text('hashed_pin'),
  permissions: text('permissions').notNull().default('{}'), // JSON keys per build contract §4
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
  webUserId: integer('web_user_id').references(() => users.id), // set for the super admin's row
  createdByUserId: integer('created_by_user_id'),
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`),
  updatedAt: integer('updated_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`)
})

export const posRolePresets = sqliteTable('pos_role_presets', {
  role: text('role').primaryKey(),
  permissions: text('permissions').notNull() // JSON, defaults for new users of this role
})

export const posDevices = sqliteTable('pos_devices', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  tokenHash: text('token_hash').notNull().unique(),
  pairedByUserId: integer('paired_by_user_id'),
  trainingMode: integer('training_mode', { mode: 'boolean' }).notNull().default(false),
  lastSeenAt: integer('last_seen_at', { mode: 'timestamp' }),
  revokedAt: integer('revoked_at', { mode: 'timestamp' }),
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`)
})

export const posPairingCodes = sqliteTable('pos_pairing_codes', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  codeHash: text('code_hash').notNull().unique(),
  createdByUserId: integer('created_by_user_id'),
  expiresAt: integer('expires_at', { mode: 'timestamp' }).notNull(),
  usedAt: integer('used_at', { mode: 'timestamp' }),
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`)
})

// POS floor plan (build contract M03). Zones group floor items; items are
// tables (label + seats + shape) or partitions (decorative walls). Occupancy
// is derived at read time from open orders that carry a table label.
export const posZones = sqliteTable('pos_zones', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`),
  updatedAt: integer('updated_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`)
})

export const posPayments = sqliteTable('pos_payments', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  orderId: integer('order_id').notNull().references(() => orders.id, { onDelete: 'cascade' }),
  method: text('method').notNull(), // 'card' | 'cash'
  amount: real('amount').notNull(),
  posUserId: integer('pos_user_id'), // who collected it
  collectedByName: text('collected_by_name'), // snapshot so attribution survives user deletion
  stripePaymentIntentId: text('stripe_payment_intent_id'), // Terminal charge (null for cash); refunds target this
  stripeChargeId: text('stripe_charge_id'),
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`)
}, table => [index('idx_pos_payments_order').on(table.orderId)])

// Append-only audit trail for an order's lifecycle. Both the web admin and the
// POS write here so there is one timeline per order. Never updated or deleted;
// actor_name is a snapshot taken at write time so history survives user deletion.
export const orderEvents = sqliteTable('order_events', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  orderId: integer('order_id').notNull().references(() => orders.id, { onDelete: 'cascade' }),
  actorType: text('actor_type').notNull(), // 'pos_user' | 'web_user' | 'customer' | 'system'
  actorId: integer('actor_id'), // pos_users.id / users.id (null for customer/system)
  actorName: text('actor_name'), // snapshot, e.g. "Maya · Server"
  action: text('action').notNull(), // 'placed' | 'items_added' | 'items_removed' | 'qty_changed' | 'payment_collected' | 'refund_issued' | 'status_changed' | 'tables_changed'
  detail: text('detail'), // JSON payload specific to the action
  amount: real('amount'), // optional signed money delta (payments/refunds)
  deviceId: integer('device_id'), // which iPad (null for web/system)
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`)
}, table => [index('idx_order_events_order').on(table.orderId)])

// Table library: reusable table-type templates the Arrange palette places
// instances of. Seeded with the five standard types (migration 0011).
export const posTableTypes = sqliteTable('pos_table_types', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  width: integer('width').notNull(),
  height: integer('height').notNull(),
  shape: text('shape').notNull().default('rect'), // 'rect' | 'round'
  seats: integer('seats').notNull().default(4),
  sortOrder: integer('sort_order').notNull().default(0)
}, table => [
  check('valid_table_type', sql`${table.shape} IN ('rect','round')`)
])

export const posFloorItems = sqliteTable('pos_floor_items', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  zoneId: integer('zone_id').notNull().references(() => posZones.id, { onDelete: 'cascade' }),
  kind: text('kind').notNull().default('table'), // 'table' | 'partition'
  label: text('label'),
  x: integer('x').notNull(),
  y: integer('y').notNull(),
  width: integer('width').notNull(),
  height: integer('height').notNull(),
  shape: text('shape').notNull().default('rect'), // 'rect' | 'round'
  seats: integer('seats').notNull().default(4),
  sortOrder: integer('sort_order').notNull().default(0)
}, table => [
  index('idx_pos_floor_items_zone').on(table.zoneId),
  check('valid_floor_item', sql`${table.kind} IN ('table','partition') AND ${table.shape} IN ('rect','round')`)
])
