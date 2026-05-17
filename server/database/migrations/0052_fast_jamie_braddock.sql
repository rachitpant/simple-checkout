ALTER TABLE `operating_hours` ADD `split_shift_enabled` integer DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `operating_hours` ADD `shift2_open_time` text;--> statement-breakpoint
ALTER TABLE `operating_hours` ADD `shift2_close_time` text;--> statement-breakpoint
ALTER TABLE `restaurant_settings` ADD `split_shifts_enabled` integer DEFAULT false NOT NULL;