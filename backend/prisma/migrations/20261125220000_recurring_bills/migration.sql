CREATE TABLE "recurring_bills" (
  "id" UUID NOT NULL, "user_id" UUID NOT NULL, "account_id" UUID NOT NULL, "category_id" UUID NOT NULL,
  "name" VARCHAR(120) NOT NULL, "amount" DECIMAL(20,4) NOT NULL, "currency" CHAR(3) NOT NULL,
  "frequency" VARCHAR(20) NOT NULL, "next_due_date" DATE NOT NULL, "is_active" BOOLEAN NOT NULL DEFAULT true,
  "notes" VARCHAR(500), "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "recurring_bills_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "recurring_bills_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "recurring_bills_account_id_fkey" FOREIGN KEY ("account_id") REFERENCES "financial_accounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "recurring_bills_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE INDEX "recurring_bills_user_id_is_active_next_due_date_idx" ON "recurring_bills"("user_id","is_active","next_due_date");
