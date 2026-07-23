-- POS dine-in: guest count on the order.
ALTER TABLE `orders` ADD COLUMN `guests` integer;
