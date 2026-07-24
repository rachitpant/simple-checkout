-- Order audit trail. As the POS can now add items to (and collect balances on)
-- already-placed online orders, we need a reconstructable "who did what, when"
-- timeline per order. order_events is append-only; actor_name is snapshotted so
-- history survives a pos_user being deactivated/deleted. order_items.added_at
-- marks lines added after the original placement (null = original line).
CREATE TABLE `order_events` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`order_id` integer NOT NULL,
	`actor_type` text NOT NULL,
	`actor_id` integer,
	`actor_name` text,
	`action` text NOT NULL,
	`detail` text,
	`amount` real,
	`device_id` integer,
	`created_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_order_events_order` ON `order_events` (`order_id`);
--> statement-breakpoint
ALTER TABLE `order_items` ADD `added_at` integer;
