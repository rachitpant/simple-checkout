import { sql } from 'drizzle-orm';
import { integer, sqliteTable, text, real, check, unique } from 'drizzle-orm/sqlite-core';

export const products = sqliteTable('products', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  shortName: text('short_name'),
  description: text('description'),
  price: real('price').notNull(),
  image: text('image').notNull(),
  size: text('size').notNull(),
  available_quantity: integer('available_quantity').notNull().default(0),
  available: integer('available', { mode: 'boolean' }).notNull().default(true),
  hidden: integer('hidden', { mode: 'boolean' }).notNull().default(false),
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`),
  updatedAt: integer('updated_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`)
}, (table) => [
  check('valid_product_fields', sql`
    ${table.name} != '' AND
    ${table.price} != '' AND
    ${table.price} > 0 AND
    ${table.image} != '' AND
    ${table.size} != '' AND
    ${table.available_quantity} >= 0 AND
    (${table.available} IN (0, 1)) AND
    (${table.hidden} IN (0, 1)) AND
    ${table.createdAt} > 0 AND
    ${table.updatedAt} > 0
  `)
]);

export const users = sqliteTable('users', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  email: text('email').notNull().unique(),
  name: text('name').notNull(),
  firstName: text('first_name'),
  lastName: text('last_name'),
  picture: text('picture'),
  hashedPassword: text('hashed_password'),
  emailVerified: integer('email_verified', { mode: 'boolean' }).notNull().default(false),
  isAdmin: integer('is_admin', { mode: 'boolean' }).notNull().default(false),
  notifyForOrderConfirmation: integer('notify_for_order_confirmation', { mode: 'boolean' }).notNull().default(false),
  notifyForOrderStatusChange: integer('notify_for_order_status_change', { mode: 'boolean' }).notNull().default(false),
  notifyForSubscriptionFeature: integer('notify_for_subscription', { mode: 'boolean' }).notNull().default(false),
  localAccountEmailVerified: integer('local_account_email_verified', { mode: 'boolean' }).notNull().default(false),
  phone: text('phone'),
  stripeCustomerId: text('stripe_customer_id'),
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`),
  updatedAt: integer('updated_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`)
});

// keep next 8 weeks in table to allow customers to skip future subscription orders.
export const weeks = sqliteTable('weeks', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  startDate: integer('start_date', { mode: 'timestamp' }).notNull(),
  endDate: integer('end_date', { mode: 'timestamp' }).notNull(),
  status: text('status').notNull().default('upcoming'), // 'upcoming', 'active', 'closed'
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`),
  updatedAt: integer('updated_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`)
}, (table) => [
  check('valid_week_dates', sql`${table.endDate} > ${table.startDate}`)
]);

// At the start of every week ,  how much inventory was in stock at the start of the week , and how much was reserved for subscribers. The live count of each product will be tracked in the product table.
export const inventory = sqliteTable('inventory', {
  weekId: integer('week_id').notNull().references(() => weeks.id),
  productId: integer('product_id').notNull().references(() => products.id),
  initialInventory: integer('initial_inventory').notNull(),
  reservedForSubscribers: integer('reserved_for_subscribers').notNull().default(0),
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`),
  updatedAt: integer('updated_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`)
}, (table) => [
  check('valid_inventory_fields', sql`
    ${table.initialInventory} >= 0 AND
    ${table.reservedForSubscribers} >= 0 AND
    ${table.initialInventory} >= ${table.reservedForSubscribers}
  `),
  unique().on(table.weekId, table.productId)
]);

// holds the amount of products subscribed by a subscription account.
export const subscriptions = sqliteTable('subscriptions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  subscriptionAccountId: integer('subscription_account_id').notNull().references(() => subscriptionAccounts.id),
  productId: integer('product_id').notNull().references(() => products.id),
  quantity: integer('quantity').notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`),
  updatedAt: integer('updated_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`)
}, (table) => ({
  check: check('valid_subscription', sql`${table.quantity} > 0`)
}));

// New table for subscription accounts , holds the current balance and status
export const subscriptionAccounts = sqliteTable('subscription_accounts', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').notNull().references(() => users.id),
  status: text('status').notNull().default('active'), // 'active', 'paused', 'cancelled'
  balance: real('balance').notNull().default(0),
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`),
  updatedAt: integer('updated_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`)
}, (table) => ({
  check: check('valid_subscription_account', sql`
    ${table.status} IN ('active', 'paused', 'cancelled') AND
    ${table.balance} >= 0
  `)
}));

// New table for orders
export const orders = sqliteTable('orders', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').references(() => users.id),
  weekId: integer('week_id').references(() => weeks.id),
  status: text('status').notNull(), // 'pending', 'completed', 'cancelled'
  orderTotal: real('order_total').notNull(),
  originalAmount: real('original_amount'), // Amount before coupon discount
  couponCode: text('coupon_code'), // Applied coupon code
  couponDiscountAmount: real('coupon_discount_amount').default(0), // Discount amount applied
  orderType: text('order_type').notNull(), // 'subscription', 'online', onsite
  phoneNumber: text('phone_number'),
  email: text('email').notNull(),
  name: text('name').notNull(),
  paymentIntentId: text('payment_intent_id').unique(),
  errorMessage: text('error_message'), // Error message for order processing validation issues
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`),
  updatedAt: integer('updated_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`)
}, (table) => ({
  check: check('valid_order', sql`
    ${table.status} IN ('pending', 'completed', 'cancelled', 'refunded', 'partly-refunded') AND
    ${table.orderType} IN ('subscription', 'online', 'onsite') AND
    ${table.orderTotal} >= 0 AND
    (${table.originalAmount} IS NULL OR ${table.originalAmount} >= 0) AND
    (${table.couponDiscountAmount} IS NULL OR ${table.couponDiscountAmount} >= 0) AND
    (${table.originalAmount} IS NULL OR ${table.couponDiscountAmount} IS NULL OR ${table.originalAmount} >= ${table.couponDiscountAmount}) AND
    ${table.email} != '' AND
    ${table.name} != '' AND
    ${table.phoneNumber}!= ''
  `)
}));

// Table for order items, tracking order items for each product
export const orderItems = sqliteTable('order_items', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  orderId: integer('order_id').notNull().references(() => orders.id),
  productId: integer('product_id').notNull().references(() => products.id),
  image: text('image').notNull(),
  quantity: integer('quantity').notNull(),
  price: real('price').notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`),
  updatedAt: integer('updated_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`)
});

// Table for subscription skips, this table will record all the week_ids where a subscription was skipped , will be used by client to mark a future week as skipped
export const subscriptionSkips = sqliteTable('subscription_skips', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  subscriptionId: integer('subscription_id').notNull().references(() => subscriptions.id),
  weekId: integer('week_id').notNull().references(() => weeks.id),
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`)
});

// New table for subscription account history , this table will record all changes in subscription account balance and status
export const subscriptionAccountHistory = sqliteTable('subscription_account_history', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  subscriptionAccountId: integer('subscription_account_id').notNull().references(() => subscriptionAccounts.id),
  orderId: integer('order_id').references(() => orders.id),
  type: text('type').notNull(), // 'credit', 'debit', 'status_change'
  amount: real('amount'),
  balanceAfter: real('balance_after').notNull(),
  oldStatus: text('old_status'),
  newStatus: text('new_status'),
  description: text('description'),
  eventDate: integer('event_date', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`)
}, (table) => ({
  check: check('valid_account_history', sql`
    ${table.type} IN ('credit', 'debit', 'status_change') AND
    (
      (${table.type} IN ('credit', 'debit') AND ${table.amount} IS NOT NULL) OR
      (${table.type} = 'status_change' AND ${table.oldStatus} IS NOT NULL AND ${table.newStatus} IS NOT NULL)
    ) AND
    ${table.balanceAfter} >= 0
  `)
}));

// New refunds table , a refund will be against an order or a specific order item. There cannot be more refund against the total order amount. Also, there cannot be more refund than the order item amount( quantity * price) if the refund is tied to an order item.
export const refunds = sqliteTable('refunds', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  orderId: integer('order_id').notNull().references(() => orders.id),
  orderItemId: integer('order_item_id').references(() => orderItems.id),
  amount: real('amount').notNull(),
  refundReference: text('refund_reference'),
  reason: text('reason'),
  refundInitiatedOn: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`),
}, (table) => ({
  check: check('valid_refund', sql`
    ${table.amount} > 0
  `)
}));



// coupon table. One Coupons can be applied to each order.
export const coupons = sqliteTable('coupons', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  code: text('code').notNull().unique(),
  discountType: text('discount_type').notNull().default('percentage'), // 'percentage', 'flat'
  percentageDiscount: real('percentage_discount'), // Used when discount_type is 'percentage'
  maxDiscountAmount: real('max_discount_amount'), // Optional: Used when discount_type is 'percentage'
  flatDiscountAmount: real('flat_discount_amount'), // Used when discount_type is 'flat'
  minimumAmount: real('minimum_amount'), // Optional minimum cart amount
  validUntil: integer('valid_until', { mode: 'timestamp' }), // Optional expiration date
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
  usageLimit: integer('usage_limit'), // Optional: max number of times coupon can be used
  usageCount: integer('usage_count').notNull().default(0), // Track how many times it's been used
  aggregatedDiscountTracker: real('aggregated_discount_tracker').default(0), // Track total usage across all orders
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`),
  updatedAt: integer('updated_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`)
}, (table) => [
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
]);
