-- Payment attribution. Records who collected each POS payment and who issued
-- each refund, plus per-payment Stripe references. orders.stripe_charge_id only
-- holds the single online charge; a POS add-on can produce a *second* Stripe
-- charge (Terminal), so its intent/charge id must live per pos_payments row — and
-- refunds must target the right payment. actor_name/collected_by_name are
-- snapshots so attribution survives a pos_user being deactivated/deleted.
ALTER TABLE `pos_payments` ADD `pos_user_id` integer;--> statement-breakpoint
ALTER TABLE `pos_payments` ADD `collected_by_name` text;--> statement-breakpoint
ALTER TABLE `pos_payments` ADD `stripe_payment_intent_id` text;--> statement-breakpoint
ALTER TABLE `pos_payments` ADD `stripe_charge_id` text;--> statement-breakpoint
ALTER TABLE `refunds` ADD `actor_id` integer;--> statement-breakpoint
ALTER TABLE `refunds` ADD `actor_name` text;
