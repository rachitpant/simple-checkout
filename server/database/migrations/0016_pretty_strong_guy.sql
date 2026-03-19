ALTER TABLE `products` RENAME TO `menu_items`;--> statement-breakpoint
CREATE TABLE `menu_categories` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`description` text,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`visible` integer DEFAULT true NOT NULL,
	`created_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	`updated_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `operating_hours` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`day_of_week` integer NOT NULL,
	`open_time` text NOT NULL,
	`close_time` text NOT NULL,
	`is_closed` integer DEFAULT false NOT NULL,
	`created_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	`updated_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `operating_hours_day_of_week_unique` ON `operating_hours` (`day_of_week`);--> statement-breakpoint
CREATE TABLE `option_groups` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`menu_item_id` integer NOT NULL,
	`name` text NOT NULL,
	`required` integer DEFAULT false NOT NULL,
	`min_selections` integer DEFAULT 0 NOT NULL,
	`max_selections` integer DEFAULT 1 NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`created_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	`updated_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	FOREIGN KEY (`menu_item_id`) REFERENCES `menu_items`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `option_items` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`option_group_id` integer NOT NULL,
	`name` text NOT NULL,
	`price_modifier` real DEFAULT 0 NOT NULL,
	`available` integer DEFAULT true NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`created_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	`updated_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	FOREIGN KEY (`option_group_id`) REFERENCES `option_groups`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `restaurant_settings` (
	`id` integer PRIMARY KEY NOT NULL,
	`restaurant_name` text DEFAULT 'My Restaurant' NOT NULL,
	`order_cutoff_minutes` integer DEFAULT 40 NOT NULL,
	`min_order_lead_minutes` integer DEFAULT 20 NOT NULL,
	`pickup_slot_interval` integer DEFAULT 15 NOT NULL,
	`pickup_slot_window_hours` real DEFAULT 2.5 NOT NULL,
	`created_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	`updated_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	CONSTRAINT "single_row" CHECK("restaurant_settings"."id" = 1)
);
--> statement-breakpoint
DROP TABLE `inventory`;--> statement-breakpoint
DROP TABLE `subscription_account_history`;--> statement-breakpoint
DROP TABLE `subscription_accounts`;--> statement-breakpoint
DROP TABLE `subscription_skips`;--> statement-breakpoint
DROP TABLE `subscriptions`;--> statement-breakpoint
DROP TABLE `weeks`;--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_menu_items` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`short_name` text,
	`description` text,
	`price` real NOT NULL,
	`image` text NOT NULL,
	`category_id` integer,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`available` integer DEFAULT true NOT NULL,
	`hidden` integer DEFAULT false NOT NULL,
	`created_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	`updated_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	FOREIGN KEY (`category_id`) REFERENCES `menu_categories`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "valid_menu_item_fields" CHECK(
    "__new_menu_items"."name" != '' AND
    "__new_menu_items"."price" != '' AND
    "__new_menu_items"."price" > 0 AND
    "__new_menu_items"."image" != '' AND
    ("__new_menu_items"."available" IN (0, 1)) AND
    ("__new_menu_items"."hidden" IN (0, 1)) AND
    "__new_menu_items"."created_at" > 0 AND
    "__new_menu_items"."updated_at" > 0
  )
);
--> statement-breakpoint
INSERT INTO `__new_menu_items`("id", "name", "short_name", "description", "price", "image", "category_id", "sort_order", "available", "hidden", "created_at", "updated_at") SELECT "id", "name", "short_name", "description", "price", "image", "category_id", "sort_order", "available", "hidden", "created_at", "updated_at" FROM `menu_items`;--> statement-breakpoint
DROP TABLE `menu_items`;--> statement-breakpoint
ALTER TABLE `__new_menu_items` RENAME TO `menu_items`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE TABLE `__new_order_items` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`order_id` integer NOT NULL,
	`menu_item_id` integer NOT NULL,
	`image` text NOT NULL,
	`quantity` integer NOT NULL,
	`price` real NOT NULL,
	`unit_price` real,
	`special_instructions` text,
	`selected_options` text,
	`created_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	`updated_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`menu_item_id`) REFERENCES `menu_items`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
INSERT INTO `__new_order_items`("id", "order_id", "menu_item_id", "image", "quantity", "price", "unit_price", "special_instructions", "selected_options", "created_at", "updated_at") SELECT "id", "order_id", "menu_item_id", "image", "quantity", "price", "unit_price", "special_instructions", "selected_options", "created_at", "updated_at" FROM `order_items`;--> statement-breakpoint
DROP TABLE `order_items`;--> statement-breakpoint
ALTER TABLE `__new_order_items` RENAME TO `order_items`;--> statement-breakpoint
CREATE TABLE `__new_orders` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` integer,
	`status` text NOT NULL,
	`order_total` real NOT NULL,
	`original_amount` real,
	`coupon_code` text,
	`coupon_discount_amount` real DEFAULT 0,
	`order_type` text NOT NULL,
	`pickup_time` integer,
	`phone_number` text,
	`email` text NOT NULL,
	`name` text NOT NULL,
	`payment_intent_id` text,
	`error_message` text,
	`created_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	`updated_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "valid_order" CHECK(
    "__new_orders"."status" IN ('pending', 'completed', 'cancelled', 'refunded', 'partly-refunded') AND
    "__new_orders"."order_type" IN ('online', 'onsite') AND
    "__new_orders"."order_total" >= 0 AND
    ("__new_orders"."original_amount" IS NULL OR "__new_orders"."original_amount" >= 0) AND
    ("__new_orders"."coupon_discount_amount" IS NULL OR "__new_orders"."coupon_discount_amount" >= 0) AND
    ("__new_orders"."original_amount" IS NULL OR "__new_orders"."coupon_discount_amount" IS NULL OR "__new_orders"."original_amount" >= "__new_orders"."coupon_discount_amount") AND
    "__new_orders"."email" != '' AND
    "__new_orders"."name" != '' AND
    "__new_orders"."phone_number"!= ''
  )
);
--> statement-breakpoint
INSERT INTO `__new_orders`("id", "user_id", "status", "order_total", "original_amount", "coupon_code", "coupon_discount_amount", "order_type", "pickup_time", "phone_number", "email", "name", "payment_intent_id", "error_message", "created_at", "updated_at") SELECT "id", "user_id", "status", "order_total", "original_amount", "coupon_code", "coupon_discount_amount", "order_type", "pickup_time", "phone_number", "email", "name", "payment_intent_id", "error_message", "created_at", "updated_at" FROM `orders`;--> statement-breakpoint
DROP TABLE `orders`;--> statement-breakpoint
ALTER TABLE `__new_orders` RENAME TO `orders`;--> statement-breakpoint
CREATE UNIQUE INDEX `orders_payment_intent_id_unique` ON `orders` (`payment_intent_id`);--> statement-breakpoint
CREATE TABLE `__new_coupons` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`code` text NOT NULL,
	`discount_type` text DEFAULT 'percentage' NOT NULL,
	`percentage_discount` real,
	`max_discount_amount` real,
	`flat_discount_amount` real,
	`minimum_amount` real,
	`valid_until` integer,
	`is_active` integer DEFAULT true NOT NULL,
	`usage_limit` integer,
	`usage_count` integer DEFAULT 0 NOT NULL,
	`aggregated_discount_tracker` real DEFAULT 0,
	`created_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	`updated_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	CONSTRAINT "valid_coupon_fields" CHECK(
    "__new_coupons"."code" != '' AND
    "__new_coupons"."discount_type" IN ('percentage', 'flat') AND
    (
      ("__new_coupons"."discount_type" = 'percentage' AND
       "__new_coupons"."percentage_discount" IS NOT NULL AND
       "__new_coupons"."percentage_discount" > 0 AND
       "__new_coupons"."percentage_discount" <= 100 AND
       ("__new_coupons"."max_discount_amount" IS NULL OR "__new_coupons"."max_discount_amount" > 0) AND
       "__new_coupons"."flat_discount_amount" IS NULL
      ) OR
      ("__new_coupons"."discount_type" = 'flat' AND
       "__new_coupons"."flat_discount_amount" IS NOT NULL AND
       "__new_coupons"."flat_discount_amount" > 0 AND
       "__new_coupons"."percentage_discount" IS NULL AND
       "__new_coupons"."max_discount_amount" IS NULL
      )
    ) AND
    ("__new_coupons"."minimum_amount" IS NULL OR "__new_coupons"."minimum_amount" > 0) AND
    ("__new_coupons"."valid_until" IS NULL OR "__new_coupons"."valid_until" > "__new_coupons"."created_at") AND
    ("__new_coupons"."usage_limit" IS NULL OR "__new_coupons"."usage_limit" > 0) AND
    "__new_coupons"."aggregated_discount_tracker" >=0 AND
    "__new_coupons"."usage_count" >= 0 AND
    ("__new_coupons"."is_active" IN (0, 1))
  )
);
--> statement-breakpoint
INSERT INTO `__new_coupons`("id", "code", "discount_type", "percentage_discount", "max_discount_amount", "flat_discount_amount", "minimum_amount", "valid_until", "is_active", "usage_limit", "usage_count", "aggregated_discount_tracker", "created_at", "updated_at") SELECT "id", "code", "discount_type", "percentage_discount", "max_discount_amount", "flat_discount_amount", "minimum_amount", "valid_until", "is_active", "usage_limit", "usage_count", "aggregated_discount_tracker", "created_at", "updated_at" FROM `coupons`;--> statement-breakpoint
DROP TABLE `coupons`;--> statement-breakpoint
ALTER TABLE `__new_coupons` RENAME TO `coupons`;--> statement-breakpoint
CREATE UNIQUE INDEX `coupons_code_unique` ON `coupons` (`code`);--> statement-breakpoint
ALTER TABLE `users` DROP COLUMN `notify_for_subscription`;