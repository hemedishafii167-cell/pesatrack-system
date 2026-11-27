# Phase 4.2.9.2 – Receipt Sharing & Download

- Added receipt preview from the Generated Receipts table.
- Added Save / Print PDF action (use the browser print dialog's Save as PDF destination).
- Added WhatsApp share action that prepares a message with receipt number and transaction details.
- Added email share action with receipt details.
- Receipt preview and printable receipt include the account name when returned by the transaction ledger.
- No database schema changes or migrations.
- To send the actual PDF attachment, save it first, then attach the saved PDF in WhatsApp or email. The share actions send/pre-fill receipt details, not the PDF binary itself.
