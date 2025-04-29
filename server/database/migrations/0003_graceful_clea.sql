CREATE TABLE `inventory` (
	`week_id` integer NOT NULL,
	`product_id` integer NOT NULL,
	`initial_inventory` integer NOT NULL,
	`reserved_for_subscribers` integer DEFAULT 0 NOT NULL,
	`created_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	`updated_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	FOREIGN KEY (`week_id`) REFERENCES `weeks`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "valid_inventory_fields" CHECK(
    "inventory"."initial_inventory" >= 0 AND
    "inventory"."reserved_for_subscribers" >= 0 AND
    "inventory"."initial_inventory" >= "inventory"."reserved_for_subscribers"
  )
);
--> statement-breakpoint
CREATE UNIQUE INDEX `inventory_week_id_product_id_unique` ON `inventory` (`week_id`,`product_id`);--> statement-breakpoint
CREATE TABLE `order_items` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`order_id` integer NOT NULL,
	`product_id` integer NOT NULL,
	`image` text NOT NULL,
	`quantity` integer NOT NULL,
	`price` real NOT NULL,
	`created_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	`updated_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `orders` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` integer NOT NULL,
	`week_id` integer NOT NULL,
	`status` text NOT NULL,
	`order_total` real NOT NULL,
	`order_type` text NOT NULL,
	`phone_number` text,
	`created_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	`updated_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`week_id`) REFERENCES `weeks`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "valid_order" CHECK(
    "orders"."status" IN ('pending', 'completed', 'cancelled') AND
    "orders"."order_type" IN ('subscription', 'online', 'onsite') AND
    "orders"."order_total" >= 0
  )
);
--> statement-breakpoint
CREATE TABLE `refunds` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`order_id` integer NOT NULL,
	`order_item_id` integer,
	`amount` real NOT NULL,
	`refund_reference` text,
	`reason` text,
	`created_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`order_item_id`) REFERENCES `order_items`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "valid_refund" CHECK(
    "refunds"."amount" > 0
  )
);
--> statement-breakpoint
CREATE TABLE `subscription_account_history` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`subscription_account_id` integer NOT NULL,
	`order_id` integer,
	`type` text NOT NULL,
	`amount` real,
	`balance_after` real NOT NULL,
	`old_status` text,
	`new_status` text,
	`description` text,
	`event_date` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	FOREIGN KEY (`subscription_account_id`) REFERENCES `subscription_accounts`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "valid_account_history" CHECK(
    "subscription_account_history"."type" IN ('credit', 'debit', 'status_change') AND
    (
      ("subscription_account_history"."type" IN ('credit', 'debit') AND "subscription_account_history"."amount" IS NOT NULL) OR
      ("subscription_account_history"."type" = 'status_change' AND "subscription_account_history"."old_status" IS NOT NULL AND "subscription_account_history"."new_status" IS NOT NULL)
    ) AND
    "subscription_account_history"."balance_after" >= 0
  )
);
--> statement-breakpoint
CREATE TABLE `subscription_accounts` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` integer NOT NULL,
	`status` text DEFAULT 'active' NOT NULL,
	`balance` real DEFAULT 0 NOT NULL,
	`created_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	`updated_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "valid_subscription_account" CHECK(
    "subscription_accounts"."status" IN ('active', 'paused', 'cancelled') AND
    "subscription_accounts"."balance" >= 0
  )
);
--> statement-breakpoint
CREATE TABLE `subscription_skips` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`subscription_id` integer NOT NULL,
	`week_id` integer NOT NULL,
	`created_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	FOREIGN KEY (`subscription_id`) REFERENCES `subscriptions`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`week_id`) REFERENCES `weeks`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `subscriptions` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`subscription_account_id` integer NOT NULL,
	`product_id` integer NOT NULL,
	`quantity` integer NOT NULL,
	`created_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	`updated_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	FOREIGN KEY (`subscription_account_id`) REFERENCES `subscription_accounts`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "valid_subscription" CHECK("subscriptions"."quantity" > 0)
);
--> statement-breakpoint
CREATE TABLE `weeks` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`start_date` integer NOT NULL,
	`end_date` integer NOT NULL,
	`status` text DEFAULT 'upcoming' NOT NULL,
	`created_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	`updated_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	CONSTRAINT "valid_week_dates" CHECK("weeks"."end_date" > "weeks"."start_date")
);
