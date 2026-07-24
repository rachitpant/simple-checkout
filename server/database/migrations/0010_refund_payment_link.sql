-- Link a refund to the specific payment it reverses, so per-payment refundable
-- amounts are exact. NULL = refunded against the original online charge (or the
-- order-level charge); a value = refunded against that pos_payments row. Enables
-- the POS transaction popup to refund "against" each payment (online + counter).
ALTER TABLE `refunds` ADD `pos_payment_id` integer;
