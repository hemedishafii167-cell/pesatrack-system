CREATE TYPE "DebtDirection" AS ENUM ('I_OWE', 'OWED_TO_ME');
CREATE TYPE "DebtStatus" AS ENUM ('OPEN', 'SETTLED');
CREATE TABLE "debts" (
 "id" UUID NOT NULL,
 "user_id" UUID NOT NULL,
 "person_name" VARCHAR(120) NOT NULL,
 "direction" "DebtDirection" NOT NULL,
 "amount" DECIMAL(20,4) NOT NULL,
 "currency" CHAR(3) NOT NULL,
 "due_date" TIMESTAMP(3),
 "notes" VARCHAR(500),
 "status" "DebtStatus" NOT NULL DEFAULT 'OPEN',
 "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 "updated_at" TIMESTAMP(3) NOT NULL,
 CONSTRAINT "debts_pkey" PRIMARY KEY ("id"),
 CONSTRAINT "debts_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "debts_user_id_status_created_at_idx" ON "debts"("user_id","status","created_at");
