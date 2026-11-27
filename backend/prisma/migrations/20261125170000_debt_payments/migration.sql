CREATE TABLE "debt_payments" (
 "id" UUID NOT NULL,
 "debt_id" UUID NOT NULL,
 "transaction_id" UUID NOT NULL,
 "amount" DECIMAL(20,4) NOT NULL,
 "currency" CHAR(3) NOT NULL,
 "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT "debt_payments_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "debt_payments_transaction_id_key" ON "debt_payments"("transaction_id");
CREATE INDEX "debt_payments_debt_id_created_at_idx" ON "debt_payments"("debt_id","created_at");
ALTER TABLE "debt_payments" ADD CONSTRAINT "debt_payments_debt_id_fkey" FOREIGN KEY ("debt_id") REFERENCES "debts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "debt_payments" ADD CONSTRAINT "debt_payments_transaction_id_fkey" FOREIGN KEY ("transaction_id") REFERENCES "financial_transactions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
