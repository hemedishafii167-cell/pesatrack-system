-- Additive cash-flow classification; existing transactions remain unchanged and NULL means unclassified.
CREATE TYPE "CashFlowClassification" AS ENUM ('OPERATING', 'INVESTING', 'FINANCING', 'NON_CASH', 'EXCLUDED');
ALTER TABLE "financial_transactions"
ADD COLUMN "cash_flow_classification" "CashFlowClassification";
