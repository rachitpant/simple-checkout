-- POS: staff, role presets, paired devices, pairing codes (build contract M01/M02)
CREATE TABLE `pos_users` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`username` text NOT NULL,
	`display_name` text NOT NULL,
	`role` text DEFAULT 'server' NOT NULL,
	`hashed_password` text,
	`hashed_pin` text,
	`permissions` text DEFAULT '{}' NOT NULL,
	`is_active` integer DEFAULT true NOT NULL,
	`web_user_id` integer,
	`created_by_user_id` integer,
	`created_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	`updated_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	FOREIGN KEY (`web_user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	CHECK (`role` IN ('admin','server','cashier','manager'))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `pos_users_username_unique` ON `pos_users` (`username`);
--> statement-breakpoint
CREATE TABLE `pos_role_presets` (
	`role` text PRIMARY KEY NOT NULL,
	`permissions` text NOT NULL
);
--> statement-breakpoint
INSERT INTO `pos_role_presets` (`role`, `permissions`) VALUES
	('server', '{"applyCoupon":true,"editPlaced":true,"inventory":true}'),
	('cashier', '{"applyCoupon":true,"editPlaced":true,"inventory":true,"noSale":true,"paidInOut":true,"closeDrawer":true}'),
	('manager', '{"refunds":true,"voidOrder":true,"compItems":true,"applyCoupon":true,"manualDiscount":true,"editPlaced":true,"noSale":true,"paidInOut":true,"closeDrawer":true,"zReport":true,"inventory":true,"floorEdit":true,"reports":true,"deviceSettings":true,"manageUsers":true}');
--> statement-breakpoint
CREATE TABLE `pos_devices` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`token_hash` text NOT NULL,
	`paired_by_user_id` integer,
	`training_mode` integer DEFAULT false NOT NULL,
	`last_seen_at` integer,
	`revoked_at` integer,
	`created_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `pos_devices_token_hash_unique` ON `pos_devices` (`token_hash`);
--> statement-breakpoint
CREATE TABLE `pos_pairing_codes` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`code_hash` text NOT NULL,
	`created_by_user_id` integer,
	`expires_at` integer NOT NULL,
	`used_at` integer,
	`created_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `pos_pairing_codes_code_hash_unique` ON `pos_pairing_codes` (`code_hash`);
