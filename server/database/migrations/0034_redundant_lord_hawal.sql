ALTER TABLE `orders` ADD `tip_amount` real DEFAULT 0;--> statement-breakpoint
ALTER TABLE `restaurant_settings` ADD `tip_enabled` integer DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `restaurant_settings` ADD `tip_mode` text DEFAULT 'voluntary' NOT NULL;--> statement-breakpoint
ALTER TABLE `restaurant_settings` ADD `tip_rates` text DEFAULT '[15, 18, 24]' NOT NULL;--> statement-breakpoint
ALTER TABLE `restaurant_settings` ADD `mandatory_gratuity_rate` real DEFAULT 18 NOT NULL;--> statement-breakpoint
ALTER TABLE `restaurant_settings` ADD `tip_subject_to_tax` integer DEFAULT false NOT NULL;