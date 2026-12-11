# Security Specification: Verma Alankar Jewelers

## 1. Data Invariants
1. **Owner-Only Write Authority**: Public visitors, anonymous users, and non-owner Google accounts MUST NEVER be allowed to create, update, or delete any document in `products`, `settings`, `orders`, `orderTracking`, `customers`, `ledger`, or `owners`.
2. **PII & Financial Isolation**: Customer phone numbers, village addresses, advance payments, balances due, and ledger entries (`orders`, `customers`, `ledger`) MUST ONLY be readable by an authenticated, email-verified `OWNER`.
3. **Privilege Escalation Prevention**: No user may create or update a document in `/owners/{uid}` to grant themselves `role: "OWNER"`. Only the bootstrapped primary owner (`laxmanverma.official.csf@gmail.com` with `email_verified == true`) can manage `/owners/{uid}`.
4. **Input & Resource Hardening**: All document IDs (`isValidId`) must match `^[a-zA-Z0-9_\-]+$` (<= 128 chars). Every string field has strict `.size()` limits, every map enforces exact `hasAll` + `hasOnly` keys, and all timestamps are enforced equal to `request.time`.
5. **Immutable Audit Fields**: `createdAt` is immutable on update; `updatedBy` must equal `request.auth.uid` on writes.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Product Create**: Anonymous visitor attempts `POST /products/VAJ-HACK-1` -> Expected: `PERMISSION_DENIED`.
2. **Non-Owner Google Account Product Update**: Signed-in customer (`customer@gmail.com`) attempts `UPDATE /products/VAJ-CAT-01` to change `estimatedPrice` to `1` -> Expected: `PERMISSION_DENIED`.
3. **Public Visitor Rate Tampering**: Visitor attempts `UPDATE /settings/rates` to set `gold22kPer10g: 100` -> Expected: `PERMISSION_DENIED`.
4. **Self-Promotion to OWNER**: Signed-in non-owner (`attacker@gmail.com`) attempts `CREATE /owners/{attackerUid}` with `role: "OWNER", active: true` -> Expected: `PERMISSION_DENIED`.
5. **Unverified Email Spoofing**: Token with `email: "laxmanverma.official.csf@gmail.com"` and `email_verified: false` attempts to read `/orders` or write `/products` -> Expected: `PERMISSION_DENIED`.
6. **Public PII Scraping on Orders**: Unauthenticated or non-owner user runs `list` on `/orders` or `/customers` or `/ledger` -> Expected: `PERMISSION_DENIED`.
7. **Public List Scraping on OrderTracking**: Unauthenticated user runs `list` on `/orderTracking` without exact `get` -> Expected: `PERMISSION_DENIED`.
8. **Shadow Field Injection on Product**: Owner (or attacker) sends extra ghost field `isAdminBypass: true` in `/products/VAJ-CAT-99` -> Expected: `PERMISSION_DENIED` (blocked by `hasOnly`).
9. **ID Poisoning**: Attempt to create `/products/../../evil` or 500-char ID -> Expected: `PERMISSION_DENIED` (blocked by `isValidId`).
10. **Value / Type Poisoning**: Attempt to update `weightGrams` with a string `"free"` or negative number `-5` -> Expected: `PERMISSION_DENIED`.
11. **Timestamp Forgery**: Attempt to create a ledger entry with backdated `createdAt` not equal to `request.time` -> Expected: `PERMISSION_DENIED`.
12. **Immutable Field Mutation**: Attempt to overwrite `createdAt` or `customerId` on an existing ledger entry -> Expected: `PERMISSION_DENIED`.
