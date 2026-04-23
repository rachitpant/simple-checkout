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
ALTER TABLE `orders` ADD `service_charge_amount` real DEFAULT 0;--> statement-breakpoint
ALTER TABLE `orders` ADD `service_charge_tax_amount` real DEFAULT 0;--> statement-breakpoint
ALTER TABLE `orders` ADD `service_charge_tax_details` text;--> statement-breakpoint
ALTER TABLE `restaurant_settings` ADD `mandatory_gratuity_threshold` real;--> statement-breakpoint
ALTER TABLE `restaurant_settings` ADD `service_charge_subject_to_tax` integer DEFAULT false NOT NULL;