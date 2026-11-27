CREATE TABLE "savings_goals" (
  "id" UUID NOT NULL,
  "user_id" UUID NOT NULL,
  "account_id" UUID NOT NULL,
  "name" VARCHAR(120) NOT NULL,
  "target_amount" DECIMAL(20,4) NOT NULL,
  "currency" CHAR(3) NOT NULL,
  "target_date" DATE,
  "notes" VARCHAR(500),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "savings_goals_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "savings_contributions" (
  "id" UUID NOT NULL,
  "goal_id" UUID NOT NULL,
  "transaction_id" UUID NOT NULL,
  "amount" DECIMAL(20,4) NOT NULL,
  "currency" CHAR(3) NOT NULL,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "savings_contributions_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "savings_goals_user_id_created_at_idx" ON "savings_goals"("user_id", "created_at");
CREATE INDEX "savings_contributions_goal_id_created_at_idx" ON "savings_contributions"("goal_id", "created_at");
CREATE UNIQUE INDEX "savings_contributions_transaction_id_key" ON "savings_contributions"("transaction_id");
ALTER TABLE "savings_goals" ADD CONSTRAINT "savings_goals_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "savings_goals" ADD CONSTRAINT "savings_goals_account_id_fkey" FOREIGN KEY ("account_id") REFERENCES "financial_accounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "savings_contributions" ADD CONSTRAINT "savings_contributions_goal_id_fkey" FOREIGN KEY ("goal_id") REFERENCES "savings_goals"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "savings_contributions" ADD CONSTRAINT "savings_contributions_transaction_id_fkey" FOREIGN KEY ("transaction_id") REFERENCES "financial_transactions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
