PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_orders` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` integer NOT NULL,
	`week_id` integer NOT NULL,
	`status` text NOT NULL,
	`order_total` real NOT NULL,
	`order_type` text NOT NULL,
	`phone_number` text,
	`email` text NOT NULL,
	`name` text NOT NULL,
	`payment_intent_id` text,
	`created_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	`updated_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`week_id`) REFERENCES `weeks`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "valid_order" CHECK(
    "__new_orders"."status" IN ('pending', 'completed', 'cancelled') AND
    "__new_orders"."order_type" IN ('subscription', 'online', 'onsite') AND
    "__new_orders"."order_total" >= 0 AND
    "__new_orders"."email" != '' AND
    "__new_orders"."name" != '' AND
    "__new_orders"."phone_number"!= ''
  )
);
--> statement-breakpoint
INSERT INTO `__new_orders`("id", "user_id", "week_id", "status", "order_total", "order_type", "phone_number", "email", "name", "payment_intent_id", "created_at", "updated_at") SELECT "id", "user_id", "week_id", "status", "order_total", "order_type", "phone_number", "email", "name", "payment_intent_id", "created_at", "updated_at" FROM `orders`;--> statement-breakpoint
DROP TABLE `orders`;--> statement-breakpoint
ALTER TABLE `__new_orders` RENAME TO `orders`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE UNIQUE INDEX `orders_payment_intent_id_unique` ON `orders` (`payment_intent_id`);