CREATE TABLE `pending_carts` (
	`payment_intent_id` text PRIMARY KEY NOT NULL,
	`cart_items` text NOT NULL,
	`created_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL
);
