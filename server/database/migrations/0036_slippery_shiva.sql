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
CREATE UNIQUE INDEX `unique_tip_tax_item` ON `tip_tax_item_overrides` (`tip_tax_category_id`,`menu_item_id`);