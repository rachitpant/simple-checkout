ALTER TABLE `orders` ADD `stripe_charge_id` text;--> statement-breakpoint
ALTER TABLE `orders` ADD `stripe_fee` real;--> statement-breakpoint
ALTER TABLE `refunds` ADD `arn` text;