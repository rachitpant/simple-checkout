ALTER TABLE `tip_tax_categories` ADD `condition_type` text DEFAULT 'always' NOT NULL;--> statement-breakpoint
ALTER TABLE `tip_tax_categories` ADD `condition_threshold` real;