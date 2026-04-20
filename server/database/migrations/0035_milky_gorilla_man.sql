ALTER TABLE `order_items` ADD `tip_tax_details` text;--> statement-breakpoint
ALTER TABLE `orders` ADD `tip_tax_amount` real DEFAULT 0;--> statement-breakpoint
ALTER TABLE `orders` ADD `tip_tax_details` text;