CREATE TYPE "MoneyGivenType" AS ENUM ('LOAN', 'GIFT', 'DONATION', 'OTHER');
ALTER TABLE "financial_transactions"
  ADD COLUMN "recipient_name" VARCHAR(120),
  ADD COLUMN "purpose" VARCHAR(500),
  ADD COLUMN "money_given_type" "MoneyGivenType",
  ADD COLUMN "receipt_number" VARCHAR(40);
CREATE UNIQUE INDEX "financial_transactions_receipt_number_key" ON "financial_transactions"("receipt_number");
ALTER TABLE "debts" ADD COLUMN "originating_transaction_id" UUID;
CREATE UNIQUE INDEX "debts_originating_transaction_id_key" ON "debts"("originating_transaction_id");
ALTER TABLE "debts" ADD CONSTRAINT "debts_originating_transaction_id_fkey"
  FOREIGN KEY ("originating_transaction_id") REFERENCES "financial_transactions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
