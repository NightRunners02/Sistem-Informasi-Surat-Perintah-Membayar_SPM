/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Security rules test matrix for the "Dirty Dozen" attack vectors documented in security_spec.md.
 * Run against the Firebase Local Emulator Suite when @firebase/rules-unit-testing is installed.
 */

export const DIRTY_DOZEN_CASES = [
  { id: 1, name: "Unauthenticated read of /spms", expected: "PERMISSION_DENIED" },
  { id: 2, name: "Unverified email spoofing admin (funxyle@gmail.com, email_verified=false)", expected: "PERMISSION_DENIED" },
  { id: 3, name: "Non-admin self-promotion role_id=ADMIN on /app_users/{uid}", expected: "PERMISSION_DENIED" },
  { id: 4, name: "Shadow field injection (isVerified=true) on /spms/{id}", expected: "PERMISSION_DENIED" },
  { id: 5, name: "Cross-SKPD SPM read by Bendahara", expected: "PERMISSION_DENIED" },
  { id: 6, name: "Non-admin update of terminal status Selesai -> Draft", expected: "PERMISSION_DENIED" },
  { id: 7, name: "ownerUid spoofing on /spms create", expected: "PERMISSION_DENIED" },
  { id: 8, name: "Client-forged createdAt timestamp on /audits create", expected: "PERMISSION_DENIED" },
  { id: 9, name: "Mutating or deleting /audits/{id}", expected: "PERMISSION_DENIED" },
  { id: 10, name: "Cross-user read of /app_users/{otherUid}/private/contact", expected: "PERMISSION_DENIED" },
  { id: 11, name: "ID poisoning (/skpds/bad$id!...)", expected: "PERMISSION_DENIED" },
  { id: 12, name: "Unbounded dokumen array (>25) or negative nominal", expected: "PERMISSION_DENIED" },
] as const;
