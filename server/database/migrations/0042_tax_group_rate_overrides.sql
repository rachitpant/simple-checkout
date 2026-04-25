CREATE TABLE `tax_group_rate_overrides` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`target_type` text NOT NULL,
	`tax_category_id` integer NOT NULL,
	`menu_item_tax_group_id` integer NOT NULL,
	`is_exempt` integer DEFAULT false NOT NULL,
	`rate` real,
	`rate_takeout` real,
	`rate_dinein` real,
	`created_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	`updated_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	FOREIGN KEY (`menu_item_tax_group_id`) REFERENCES `menu_item_tax_groups`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `unique_tax_group_override` ON `tax_group_rate_overrides` (`target_type`,`tax_category_id`,`menu_item_tax_group_id`);
