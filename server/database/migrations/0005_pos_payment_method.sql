-- POS: how an onsite order was tendered (card | cash), for the reports snapshot.
ALTER TABLE `orders` ADD COLUMN `payment_method` text;
