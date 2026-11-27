# PesaTrack 2.0 — Phase 4.4.3.2 UI Repair

## Changes
- Reset the main workspace scroll position to the top whenever the selected section changes or Settings is opened/closed. This prevents the Debts page from reopening halfway down the debt-entry form.
- Added a clearer heading and helper text to the debt-entry card.
- Added dedicated responsive styling for the debt-entry form, account-balance summary, debt list amounts, and payment progress bar.
- Kept the existing debt, interest, payment, receipt, and account transaction logic unchanged.

## Validation
- Source edits were reviewed.
- Automated frontend build was not completed in this environment because the ZIP does not include `package-lock.json` and dependency installation timed out. Run `npm install` (or restore the project's lockfile and run `npm ci`) followed by `npm run build` on the Mac before deployment.
- No database migration or AWS deployment was performed.
