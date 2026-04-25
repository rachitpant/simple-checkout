CREATE TABLE `menu_item_tax_groups` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`description` text,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`created_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	`updated_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `menu_item_tax_groups_name_unique` ON `menu_item_tax_groups` (`name`);
--> statement-breakpoint
ALTER TABLE `menu_items` ADD `tax_group_id` integer REFERENCES menu_item_tax_groups(id);
