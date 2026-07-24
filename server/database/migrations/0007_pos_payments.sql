-- POS payments collected at the counter (card/cash), separate from the online
-- checkout charge. Lets an order carry an online payment + POS balance payment.
CREATE TABLE `pos_payments` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`order_id` integer NOT NULL,
	`method` text NOT NULL,
	`amount` real NOT NULL,
	`created_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_pos_payments_order` ON `pos_payments` (`order_id`);
