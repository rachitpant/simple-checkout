-- POS dine-in: store the table labels an onsite order occupies (JSON array).
ALTER TABLE `orders` ADD COLUMN `tables` text;
