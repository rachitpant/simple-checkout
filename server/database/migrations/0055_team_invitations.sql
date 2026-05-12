CREATE TABLE `team_invitations` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` integer NOT NULL REFERENCES `users`(`id`) ON DELETE CASCADE,
	`token` text NOT NULL UNIQUE,
	`expires_at` integer NOT NULL,
	`cancelled_at` integer,
	`used_at` integer,
	`created_at` integer NOT NULL DEFAULT (cast(strftime('%s','now') as int))
);
