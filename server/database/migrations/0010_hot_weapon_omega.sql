CREATE TABLE `coupons` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`code` text NOT NULL,
	`discount_type` text DEFAULT 'percentage' NOT NULL,
	`percentage_discount` real,
	`max_discount_amount` real,
	`flat_discount_amount` real,
	`minimum_amount` real,
	`valid_until` integer,
	`is_active` integer DEFAULT true NOT NULL,
	`usage_limit` integer,
	`usage_count` integer DEFAULT 0 NOT NULL,
	`aggregated_discount_tracker` real DEFAULT 0,
	`created_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	`updated_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	CONSTRAINT "valid_coupon_fields" CHECK(
    "coupons"."code" != '' AND
    "coupons"."discount_type" IN ('percentage', 'flat') AND
    (
      ("coupons"."discount_type" = 'percentage' AND 
       "coupons"."percentage_discount" IS NOT NULL AND 
       "coupons"."percentage_discount" > 0 AND 
       "coupons"."percentage_discount" <= 100 AND
       ("coupons"."max_discount_amount" IS NULL OR "coupons"."max_discount_amount" > 0) AND
       "coupons"."flat_discount_amount" IS NULL
      ) OR
      ("coupons"."discount_type" = 'flat' AND 
       "coupons"."flat_discount_amount" IS NOT NULL AND 
       "coupons"."flat_discount_amount" > 0 AND
       "coupons"."percentage_discount" IS NULL AND
       "coupons"."max_discount_amount" IS NULL
      )
    ) AND
    ("coupons"."minimum_amount" IS NULL OR "coupons"."minimum_amount" > 0) AND
    ("coupons"."valid_until" IS NULL OR "coupons"."valid_until" > "coupons"."created_at") AND
    ("coupons"."usage_limit" IS NULL OR "coupons"."usage_limit" > 0) AND
    "coupons"."aggregated_discount_tracker" >=0 AND
    "coupons"."usage_count" >= 0 AND
    ("coupons"."is_active" IN (0, 1))
  )
);
--> statement-breakpoint
CREATE UNIQUE INDEX `coupons_code_unique` ON `coupons` (`code`);