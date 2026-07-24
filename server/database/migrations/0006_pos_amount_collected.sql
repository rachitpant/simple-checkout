-- POS: amount actually collected on an order, tracked separately from
-- order_total so POS add-ons to a paid order surface a real balance due.
ALTER TABLE `orders` ADD COLUMN `amount_collected` real;
