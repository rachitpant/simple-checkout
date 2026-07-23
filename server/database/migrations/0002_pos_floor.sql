-- POS floor plan: zones + floor items (tables & partitions). Build contract M03.
CREATE TABLE `pos_zones` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`created_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	`updated_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `pos_floor_items` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`zone_id` integer NOT NULL,
	`kind` text DEFAULT 'table' NOT NULL,
	`label` text,
	`x` integer NOT NULL,
	`y` integer NOT NULL,
	`width` integer NOT NULL,
	`height` integer NOT NULL,
	`shape` text DEFAULT 'rect' NOT NULL,
	`seats` integer DEFAULT 4 NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL,
	FOREIGN KEY (`zone_id`) REFERENCES `pos_zones`(`id`) ON UPDATE no action ON DELETE cascade,
	CHECK (`kind` IN ('table','partition') AND `shape` IN ('rect','round'))
);
--> statement-breakpoint
CREATE INDEX `idx_pos_floor_items_zone` ON `pos_floor_items` (`zone_id`);
--> statement-breakpoint
INSERT INTO `pos_zones` (`name`, `sort_order`) VALUES ('Main', 0);
