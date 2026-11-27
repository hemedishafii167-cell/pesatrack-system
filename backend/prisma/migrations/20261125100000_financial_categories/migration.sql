ALTER TABLE "financial_transactions"
  ADD COLUMN "category_id" UUID;

ALTER TABLE "financial_transactions"
  ADD CONSTRAINT "financial_transactions_category_id_fkey"
  FOREIGN KEY ("category_id") REFERENCES "categories"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

CREATE INDEX "financial_transactions_category_id_idx"
  ON "financial_transactions"("category_id");
