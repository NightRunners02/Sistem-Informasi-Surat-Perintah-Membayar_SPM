# Security Specification — Sistem Informasi SPM & SP2D

## 1. Data Invariants
1. **Default Deny**: Every unmatched path is denied (`allow read, write: if false`).
2. **Verified Identity**: All authenticated writes require `request.auth != null && request.auth.token.email_verified == true`.
3. **Admin Trust Source**: Admin privilege is granted ONLY when `request.auth.token.email_verified == true` and either the UID exists in `/admins/{uid}` OR matches the bootstrapped runtime admin email (`funxyle@gmail.com`).
4. **No Self-Privilege Escalation**: Regular users cannot assign or modify `role_id`, `is_active`, or `skpd_id` on `/app_users/{userId}`, nor write to `/admins/{uid}`.
5. **PII Isolation**: User contact PII (`email`, `no_hp`) lives strictly under `/app_users/{userId}/private/{docId}` and is readable/writable only by the owning user or an Admin.
6. **Master Data Governance**: Only Admins can mutate `/settings`, `/skpds`, `/pejabats`, `/kategori_spms`, `/sumber_danas`, `/jenis_dokumens`, `/bank_pencairans`, and `/meta`.
7. **SPM Scope & Terminal Locking**:
   - Bendahara/PPK can only list/read SPM records belonging to their own `skpd_id` (enforced rule-side via `resource.data.skpd_id`).
   - Once an SPM reaches terminal status `Selesai`, non-admin updates are blocked.
   - `ownerUid` and `createdAt` are immutable after creation; `nominal`, `potongan`, `netto` must be non-negative numbers.
8. **Append-Only Audit Trail**: `/audits/{auditId}` allows create only where `actorUid == request.auth.uid` and `createdAt == request.time`. Update and delete are unconditionally denied.
9. **Path & Array Hardening**: Every single-doc path variable uses `isValidId()`, every string enforces `.size()`, and bounded arrays (`dokumen`, `histori`) enforce max size and first-element type validation.
10. **Strict Server Timestamps**: `createdAt` / `updatedAt` / `assignedAt` / `initializedAt` must equal `request.time`.

## 2. "Dirty Dozen" Attack Payloads (Expected: `PERMISSION_DENIED`)
1. **Unauthenticated read of `/spms`** -> Denied (requires verified signed-in role).
2. **Unverified email spoofing admin** (`email: "funxyle@gmail.com"`, `email_verified: false`) -> Denied.
3. **Self-promotion in `/app_users/{uid}`** (`role_id: "ADMIN"` on create/update by non-admin) -> Denied.
4. **Shadow ghost field injection on `/spms/SPM-1`** (`isVerified: true`) -> Denied by `hasOnly(...)`.
5. **Cross-SKPD SPM read by Bendahara (`skpd_id: "SKPD-2"` querying `SKPD-1`)** -> Denied by `resource.data.skpd_id`.
6. **Updating terminal SPM (`status: "Selesai"` -> `"Draft"`) by non-admin** -> Denied by terminal lock.
7. **Spoofing `ownerUid` on SPM creation** (`ownerUid: "someone-else"`) -> Denied.
8. **Forged past timestamp on audit creation** (`createdAt: "2020-01-01"`) -> Denied by `== request.time`.
9. **Mutating or deleting an `/audits/{id}` record** -> Denied unconditionally.
10. **Reading another user's `/app_users/{otherUid}/private/contact`** -> Denied by PII isolation.
11. **ID poisoning with 200-char or invalid characters (`/skpds/bad$id!...`)** -> Denied by `isValidId()`.
12. **Unbounded array / invalid value poisoning** (`dokumen` with 50 items or `nominal: -500`) -> Denied.
