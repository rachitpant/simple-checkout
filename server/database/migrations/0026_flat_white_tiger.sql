ALTER TABLE `tax_categories` ADD `effective_from` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL;--> statement-breakpoint
ALTER TABLE `tax_categories` ADD `effective_until` integer;--> statement-breakpoint
ALTER TABLE `tax_categories` DROP COLUMN `is_active`;