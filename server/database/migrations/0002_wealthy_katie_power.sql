PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_products` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`description` text,
	`price` real NOT NULL,
	`image` text NOT NULL,
	`size` text NOT NULL,
	`available_quantity` integer DEFAULT 0 NOT NULL,
	`available` integer DEFAULT true NOT NULL,
	`hidden` integer DEFAULT false NOT NULL,
	`created_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	`updated_at` integer DEFAULT (cast(strftime('%s','now') as int)) NOT NULL,
	CONSTRAINT "valid_product_fields" CHECK(
    "__new_products"."name" != '' AND
    "__new_products"."price" != '' AND
    "__new_products"."price" > 0 AND
    "__new_products"."image" != '' AND
    "__new_products"."size" != '' AND
    "__new_products"."available_quantity" >= 0 AND
    ("__new_products"."available" IN (0, 1)) AND
    ("__new_products"."hidden" IN (0, 1)) AND
    "__new_products"."created_at" > 0 AND
    "__new_products"."updated_at" > 0
  )
);
--> statement-breakpoint
INSERT INTO `__new_products`("id", "name", "description", "price", "image", "size", "available_quantity", "available", "hidden", "created_at", "updated_at") SELECT "id", "name", "description", "price", "image", "size", "available_quantity", "available", "hidden", "created_at", "updated_at" FROM `products`;--> statement-breakpoint
DROP TABLE `products`;--> statement-breakpoint
ALTER TABLE `__new_products` RENAME TO `products`;--> statement-breakpoint
PRAGMA foreign_keys=ON;