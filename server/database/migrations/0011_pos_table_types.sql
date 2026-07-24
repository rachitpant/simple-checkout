-- Custom table types for the Floor "Table library" tab. Each type is a template
-- (name, size, shape, seats) that the Arrange palette places instances of. Was
-- hard-coded on the client; now persisted so edits/custom types stick. Seeded
-- with the five standard types.
CREATE TABLE `pos_table_types` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`width` integer NOT NULL,
	`height` integer NOT NULL,
	`shape` text DEFAULT 'rect' NOT NULL,
	`seats` integer DEFAULT 4 NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL,
	CONSTRAINT `valid_table_type` CHECK (`shape` IN ('rect','round'))
);
--> statement-breakpoint
INSERT INTO `pos_table_types` (`name`, `width`, `height`, `shape`, `seats`, `sort_order`) VALUES
	('2-top', 60, 60, 'rect', 2, 0),
	('4-top', 72, 72, 'rect', 4, 1),
	('6-top', 96, 72, 'rect', 6, 2),
	('Round 6', 84, 84, 'round', 6, 3),
	('Booth', 108, 60, 'rect', 4, 4);
