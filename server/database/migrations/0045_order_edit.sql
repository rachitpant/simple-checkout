-- Add order edit tracking columns
ALTER TABLE orders ADD COLUMN admin_discount REAL NOT NULL DEFAULT 0;
ALTER TABLE orders ADD COLUMN is_edited INTEGER NOT NULL DEFAULT 0;
ALTER TABLE orders ADD COLUMN edited_at INTEGER;
ALTER TABLE orders ADD COLUMN edit_reason TEXT;
ALTER TABLE orders ADD COLUMN edit_note TEXT;

-- Remove order_item_id from refunds (requires table recreation in SQLite)
PRAGMA foreign_keys=OFF;
CREATE TABLE refunds_new (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER NOT NULL REFERENCES orders(id),
  amount REAL NOT NULL,
  refund_reference TEXT,
  reason TEXT,
  created_at INTEGER NOT NULL DEFAULT (cast(strftime('%s','now') as int)),
  CHECK (amount > 0)
);
INSERT INTO refunds_new (id, order_id, amount, refund_reference, reason, created_at)
  SELECT id, order_id, amount, refund_reference, reason, created_at FROM refunds;
DROP TABLE refunds;
ALTER TABLE refunds_new RENAME TO refunds;
PRAGMA foreign_keys=ON;
