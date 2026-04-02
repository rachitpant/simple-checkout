PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_pending_carts` (
	`cart_ref_id` text PRIMARY KEY NOT NULL,
	`user_email` text,
	`payment_intent_id` text,
	`cart_items` text NOT NULL,
	`validated_cart_items` text,
	`created_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	`last_updated_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL
);
--> statement-breakpoint
INSERT INTO `__new_pending_carts`("cart_ref_id", "user_email", "payment_intent_id", "cart_items", "validated_cart_items", "created_at", "last_updated_at") SELECT "cart_ref_id", "user_email", "payment_intent_id", "cart_items", "validated_cart_items", "created_at", "last_updated_at" FROM `pending_carts`;--> statement-breakpoint
DROP TABLE `pending_carts`;--> statement-breakpoint
ALTER TABLE `__new_pending_carts` RENAME TO `pending_carts`;--> statement-breakpoint
PRAGMA foreign_keys=ON;