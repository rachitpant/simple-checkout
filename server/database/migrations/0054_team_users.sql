-- Rename is_admin to is_super_admin and add team user columns
ALTER TABLE users RENAME COLUMN is_admin TO is_super_admin;
ALTER TABLE users ADD COLUMN is_sub_admin INTEGER NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN is_cpa INTEGER NOT NULL DEFAULT 0;

-- Permissions for sub-admins (one row per sub-admin user)
CREATE TABLE `admin_permissions` (
  `id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  `user_id` integer NOT NULL UNIQUE REFERENCES `users`(`id`) ON DELETE CASCADE,
  `menu_editing` integer NOT NULL DEFAULT 1,
  `customers` integer NOT NULL DEFAULT 0,
  `order_edit` integer NOT NULL DEFAULT 1,
  `order_refund` integer NOT NULL DEFAULT 1,
  `coupons` integer NOT NULL DEFAULT 0,
  `tax_rates` integer NOT NULL DEFAULT 0,
  `tips` integer NOT NULL DEFAULT 0,
  `created_at` integer NOT NULL DEFAULT (cast(strftime('%s','now') as int)),
  `updated_at` integer NOT NULL DEFAULT (cast(strftime('%s','now') as int))
);
