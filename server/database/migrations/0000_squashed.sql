CREATE TABLE `admin_permissions` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` integer NOT NULL,
	`menu_editing` integer DEFAULT true NOT NULL,
	`customers` integer DEFAULT false NOT NULL,
	`order_edit` integer DEFAULT true NOT NULL,
	`order_refund` integer DEFAULT true NOT NULL,
	`coupons` integer DEFAULT false NOT NULL,
	`tax_rates` integer DEFAULT false NOT NULL,
	`tips` integer DEFAULT false NOT NULL,
	`created_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	`updated_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `admin_permissions_user_id_unique` ON `admin_permissions` (`user_id`);--> statement-breakpoint
CREATE TABLE `coupons` (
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
    "coupons"."code" != '' AND
    "coupons"."discount_type" IN ('percentage', 'flat') AND
    (
      ("coupons"."discount_type" = 'percentage' AND
       "coupons"."percentage_discount" IS NOT NULL AND
       "coupons"."percentage_discount" > 0 AND
       "coupons"."percentage_discount" <= 100 AND
       ("coupons"."max_discount_amount" IS NULL OR "coupons"."max_discount_amount" > 0) AND
       "coupons"."flat_discount_amount" IS NULL
      ) OR
      ("coupons"."discount_type" = 'flat' AND
       "coupons"."flat_discount_amount" IS NOT NULL AND
       "coupons"."flat_discount_amount" > 0 AND
       "coupons"."percentage_discount" IS NULL AND
       "coupons"."max_discount_amount" IS NULL
      )
    ) AND
    ("coupons"."minimum_amount" IS NULL OR "coupons"."minimum_amount" > 0) AND
    ("coupons"."valid_until" IS NULL OR "coupons"."valid_until" > "coupons"."created_at") AND
    ("coupons"."usage_limit" IS NULL OR "coupons"."usage_limit" > 0) AND
    "coupons"."aggregated_discount_tracker" >=0 AND
    "coupons"."usage_count" >= 0 AND
    ("coupons"."is_active" IN (0, 1))
  )
);
--> statement-breakpoint
CREATE UNIQUE INDEX `coupons_code_unique` ON `coupons` (`code`);--> statement-breakpoint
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
CREATE TABLE `menu_filters` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`created_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	`updated_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `menu_filters_name_unique` ON `menu_filters` (`name`);--> statement-breakpoint
CREATE TABLE `menu_item_filters` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`menu_item_id` integer NOT NULL,
	`filter_id` integer NOT NULL,
	FOREIGN KEY (`menu_item_id`) REFERENCES `menu_items`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`filter_id`) REFERENCES `menu_filters`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `unique_item_filter` ON `menu_item_filters` (`menu_item_id`,`filter_id`);--> statement-breakpoint
CREATE TABLE `menu_item_tax_groups` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`description` text,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`created_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	`updated_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `menu_item_tax_groups_name_unique` ON `menu_item_tax_groups` (`name`);--> statement-breakpoint
CREATE TABLE `menu_items` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`short_name` text,
	`description` text,
	`price` real NOT NULL,
	`image` text NOT NULL,
	`category_id` integer,
	`tax_group_id` integer,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`available` integer DEFAULT true NOT NULL,
	`hidden` integer DEFAULT false NOT NULL,
	`available_start_time` text,
	`available_end_time` text,
	`available_days` text,
	`options` text,
	`created_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	`updated_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	FOREIGN KEY (`category_id`) REFERENCES `menu_categories`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`tax_group_id`) REFERENCES `menu_item_tax_groups`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "valid_menu_item_fields" CHECK(
    "menu_items"."name" != '' AND
    "menu_items"."price" != '' AND
    "menu_items"."price" > 0 AND
    "menu_items"."image" != '' AND
    ("menu_items"."available" IN (0, 1)) AND
    ("menu_items"."hidden" IN (0, 1)) AND
    "menu_items"."created_at" > 0 AND
    "menu_items"."updated_at" > 0
  )
);
--> statement-breakpoint
CREATE TABLE `operating_hours` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`day_of_week` integer NOT NULL,
	`open_time` text NOT NULL,
	`close_time` text NOT NULL,
	`is_closed` integer DEFAULT false NOT NULL,
	`split_shift_enabled` integer DEFAULT false NOT NULL,
	`shift2_open_time` text,
	`shift2_close_time` text,
	`created_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	`updated_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `operating_hours_day_of_week_unique` ON `operating_hours` (`day_of_week`);--> statement-breakpoint
CREATE TABLE `order_items` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`order_id` integer NOT NULL,
	`menu_item_id` integer NOT NULL,
	`image` text NOT NULL,
	`quantity` integer NOT NULL,
	`price` real NOT NULL,
	`unit_price` real,
	`special_instructions` text,
	`selected_options` text,
	`tax_details` text,
	`tip_tax_details` text,
	`service_charge_tax_details` text,
	`created_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	`updated_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`menu_item_id`) REFERENCES `menu_items`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `idx_order_items_order_id` ON `order_items` (`order_id`);--> statement-breakpoint
CREATE INDEX `idx_order_items_menu_item_id` ON `order_items` (`menu_item_id`);--> statement-breakpoint
CREATE TABLE `orders` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` integer,
	`status` text NOT NULL,
	`order_total` real NOT NULL,
	`original_amount` real,
	`coupon_code` text,
	`coupon_discount_amount` real DEFAULT 0,
	`tax_amount` real DEFAULT 0,
	`tax_details` text,
	`tip_amount` real DEFAULT 0,
	`tip_tax_amount` real DEFAULT 0,
	`tip_tax_details` text,
	`service_charge_amount` real DEFAULT 0,
	`service_charge_tax_amount` real DEFAULT 0,
	`service_charge_tax_details` text,
	`order_type` text NOT NULL,
	`pickup_time` integer,
	`phone_number` text,
	`email` text NOT NULL,
	`name` text NOT NULL,
	`payment_intent_id` text,
	`display_order_id` text,
	`error_message` text,
	`admin_discount` real DEFAULT 0 NOT NULL,
	`is_edited` integer DEFAULT false NOT NULL,
	`edited_at` integer,
	`edit_reason` text,
	`edit_note` text,
	`viewed` integer DEFAULT false NOT NULL,
	`stripe_account_id` text,
	`stripe_charge_id` text,
	`stripe_fee` real,
	`created_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	`updated_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "valid_order" CHECK(
    "orders"."status" IN ('pending', 'preparing', 'ready', 'completed', 'cancelled', 'refunded', 'partly-refunded') AND
    "orders"."order_type" IN ('online', 'onsite') AND
    "orders"."order_total" >= 0 AND
    ("orders"."original_amount" IS NULL OR "orders"."original_amount" >= 0) AND
    ("orders"."coupon_discount_amount" IS NULL OR "orders"."coupon_discount_amount" >= 0) AND
    ("orders"."original_amount" IS NULL OR "orders"."coupon_discount_amount" IS NULL OR "orders"."original_amount" >= "orders"."coupon_discount_amount") AND
    "orders"."email" != '' AND
    "orders"."name" != '' AND
    "orders"."phone_number"!= ''
  )
);
--> statement-breakpoint
CREATE UNIQUE INDEX `orders_payment_intent_id_unique` ON `orders` (`payment_intent_id`);--> statement-breakpoint
CREATE INDEX `idx_orders_created_at` ON `orders` (`created_at`);--> statement-breakpoint
CREATE INDEX `idx_orders_status` ON `orders` (`status`);--> statement-breakpoint
CREATE INDEX `idx_orders_email` ON `orders` (`email`);--> statement-breakpoint
CREATE INDEX `idx_orders_user_id` ON `orders` (`user_id`);--> statement-breakpoint
CREATE INDEX `idx_orders_status_created` ON `orders` (`status`,`created_at`);--> statement-breakpoint
CREATE TABLE `pending_carts` (
	`cart_ref_id` text PRIMARY KEY NOT NULL,
	`user_email` text,
	`payment_intent_id` text,
	`cart_items` text NOT NULL,
	`validated_cart_items` text,
	`created_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	`last_updated_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `push_subscriptions` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`endpoint` text NOT NULL,
	`key_p256dh` text NOT NULL,
	`key_auth` text NOT NULL,
	`created_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `push_subscriptions_endpoint_unique` ON `push_subscriptions` (`endpoint`);--> statement-breakpoint
CREATE TABLE `refunds` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`order_id` integer NOT NULL,
	`amount` real NOT NULL,
	`refund_reference` text,
	`reason` text,
	`source` text DEFAULT 'manual' NOT NULL,
	`arn` text,
	`created_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "valid_refund" CHECK(
    "refunds"."amount" > 0
  )
);
--> statement-breakpoint
CREATE TABLE `restaurant_settings` (
	`id` integer PRIMARY KEY NOT NULL,
	`restaurant_name` text DEFAULT 'My Restaurant' NOT NULL,
	`timezone` text DEFAULT 'America/New_York' NOT NULL,
	`order_cutoff_minutes` integer DEFAULT 40 NOT NULL,
	`split_shifts_enabled` integer DEFAULT false NOT NULL,
	`min_order_lead_minutes` integer DEFAULT 20 NOT NULL,
	`pickup_slot_interval` integer DEFAULT 15 NOT NULL,
	`pickup_slot_window_hours` real DEFAULT 2.5 NOT NULL,
	`tip_enabled` integer DEFAULT false NOT NULL,
	`tip_mode` text DEFAULT 'voluntary' NOT NULL,
	`tip_rates` text DEFAULT '[15, 18, 24]' NOT NULL,
	`mandatory_gratuity_rate` real DEFAULT 18 NOT NULL,
	`mandatory_gratuity_threshold` real,
	`tip_subject_to_tax` integer DEFAULT false NOT NULL,
	`service_charge_subject_to_tax` integer DEFAULT false NOT NULL,
	`tip_label` text DEFAULT 'Gratuity' NOT NULL,
	`stripe_account_id` text,
	`created_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	`updated_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	CONSTRAINT "single_row" CHECK("restaurant_settings"."id" = 1)
);
--> statement-breakpoint
CREATE TABLE `service_charge_tax_categories` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`description` text,
	`rate` real NOT NULL,
	`rate_takeout` real,
	`rate_dinein` real,
	`applies_to` text DEFAULT 'all' NOT NULL,
	`effective_from` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	`effective_until` integer,
	`last_active_tax_id` integer,
	`source_tax_category_id` integer,
	`condition_type` text DEFAULT 'always' NOT NULL,
	`condition_threshold` real,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`external_id` text,
	`created_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	`updated_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `service_charge_tax_item_overrides` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`service_charge_tax_category_id` integer NOT NULL,
	`menu_item_id` integer NOT NULL,
	`rate` real,
	`rate_takeout` real,
	`rate_dinein` real,
	`is_exempt` integer DEFAULT false NOT NULL,
	`created_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	`updated_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	FOREIGN KEY (`service_charge_tax_category_id`) REFERENCES `service_charge_tax_categories`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`menu_item_id`) REFERENCES `menu_items`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `unique_sc_tax_item` ON `service_charge_tax_item_overrides` (`service_charge_tax_category_id`,`menu_item_id`);--> statement-breakpoint
CREATE TABLE `tax_categories` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`description` text,
	`rate` real NOT NULL,
	`rate_takeout` real,
	`rate_dinein` real,
	`applies_to` text DEFAULT 'all' NOT NULL,
	`effective_from` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	`effective_until` integer,
	`last_active_tax_id` integer,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`external_id` text,
	`created_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	`updated_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `tax_group_rate_overrides` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`target_type` text NOT NULL,
	`tax_category_id` integer NOT NULL,
	`menu_item_tax_group_id` integer NOT NULL,
	`is_exempt` integer DEFAULT false NOT NULL,
	`rate` real,
	`rate_takeout` real,
	`rate_dinein` real,
	`created_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	`updated_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	FOREIGN KEY (`menu_item_tax_group_id`) REFERENCES `menu_item_tax_groups`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `unique_tax_group_override` ON `tax_group_rate_overrides` (`target_type`,`tax_category_id`,`menu_item_tax_group_id`);--> statement-breakpoint
CREATE TABLE `tax_item_overrides` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`tax_category_id` integer NOT NULL,
	`menu_item_id` integer NOT NULL,
	`rate` real,
	`rate_takeout` real,
	`rate_dinein` real,
	`is_exempt` integer DEFAULT false NOT NULL,
	`created_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	`updated_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	FOREIGN KEY (`tax_category_id`) REFERENCES `tax_categories`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`menu_item_id`) REFERENCES `menu_items`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `unique_tax_item` ON `tax_item_overrides` (`tax_category_id`,`menu_item_id`);--> statement-breakpoint
CREATE TABLE `team_invitations` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` integer NOT NULL,
	`token` text NOT NULL,
	`expires_at` integer NOT NULL,
	`cancelled_at` integer,
	`used_at` integer,
	`created_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `team_invitations_token_unique` ON `team_invitations` (`token`);--> statement-breakpoint
CREATE TABLE `tip_tax_categories` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`description` text,
	`rate` real NOT NULL,
	`rate_takeout` real,
	`rate_dinein` real,
	`applies_to` text DEFAULT 'all' NOT NULL,
	`effective_from` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	`effective_until` integer,
	`last_active_tax_id` integer,
	`source_tax_category_id` integer,
	`condition_type` text DEFAULT 'always' NOT NULL,
	`condition_threshold` real,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`external_id` text,
	`created_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	`updated_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `tip_tax_item_overrides` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`tip_tax_category_id` integer NOT NULL,
	`menu_item_id` integer NOT NULL,
	`rate` real,
	`rate_takeout` real,
	`rate_dinein` real,
	`is_exempt` integer DEFAULT false NOT NULL,
	`created_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	`updated_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	FOREIGN KEY (`tip_tax_category_id`) REFERENCES `tip_tax_categories`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`menu_item_id`) REFERENCES `menu_items`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `unique_tip_tax_item` ON `tip_tax_item_overrides` (`tip_tax_category_id`,`menu_item_id`);--> statement-breakpoint
CREATE TABLE `users` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`email` text NOT NULL,
	`name` text NOT NULL,
	`first_name` text,
	`last_name` text,
	`picture` text,
	`hashed_password` text,
	`email_verified` integer DEFAULT false NOT NULL,
	`is_super_admin` integer DEFAULT false NOT NULL,
	`is_sub_admin` integer DEFAULT false NOT NULL,
	`is_cpa` integer DEFAULT false NOT NULL,
	`notify_for_order_confirmation` integer DEFAULT false NOT NULL,
	`notify_for_order_status_change` integer DEFAULT false NOT NULL,
	`local_account_email_verified` integer DEFAULT false NOT NULL,
	`phone` text,
	`stripe_customer_id` text,
	`admin_notes` text,
	`created_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	`updated_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `users_email_unique` ON `users` (`email`);