CREATE TABLE `tax_categories` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`description` text,
	`rate` real NOT NULL,
	`rate_takeout` real,
	`rate_dinein` real,
	`applies_to` text DEFAULT 'all' NOT NULL,
	`is_active` integer DEFAULT true NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`external_id` text,
	`created_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	`updated_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL
);
--> statement-breakpoint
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
CREATE UNIQUE INDEX `unique_tax_item` ON `tax_item_overrides` (`tax_category_id`,`menu_item_id`);