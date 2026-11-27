ALTER TABLE debts
  ADD COLUMN borrowed_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

ALTER TABLE debt_payments
  ADD COLUMN payment_date TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- Existing records retain their historical creation timestamps as the best available date.
UPDATE debts SET borrowed_at = created_at WHERE borrowed_at IS DISTINCT FROM created_at;
UPDATE debt_payments SET payment_date = created_at WHERE payment_date IS DISTINCT FROM created_at;
