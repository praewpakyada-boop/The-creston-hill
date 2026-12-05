# The Creston Hill — Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants & Relationship Map

- **Master Source of Truth**:
  - `users/{userId}`: Owned exclusively by the verified Firebase Auth user whose `request.auth.uid == userId`. Contains PII (`email`, `displayName`), strictly readable only by the owner or an estate admin.
  - `users/{userId}/savedCollections/{itemId}`: Subcollection gated by the parent `/users/{userId}` document (`exists(/databases/$(database)/documents/users/$(userId))`). Owned exclusively by `userId` (`ownerId == request.auth.uid`), with strict string bounds and canonical slug IDs.
  - `enquiries/{enquiryId}`: Private client enquiries containing PII (`fullName`, `email`, `phone`, `message`) and PDPA consent flags. Created only by verified users (`request.auth.token.email_verified == true`) with `ownerId == request.auth.uid`, `referenceId == enquiryId`, `status == 'submitted'`, `advisoryNote == ''`, and `privacyAccepted == true`.
    - Readable (`get`) only by the owning user or an estate admin.
    - Queryable (`list`) strictly when `resource.data.ownerId == request.auth.uid` or the caller is the bootstrapped verified estate admin (zero `get()`/`exists()` inside `allow list`).
    - Clients may only withdraw/edit their own non-terminal (`status == 'submitted'`) enquiry message/preferredDate via an action-scoped `affectedKeys().hasOnly(...)` branch, and may NEVER mutate `status`, `advisoryNote`, `ownerId`, `referenceId`, or `createdAt`.
    - Estate admins may transition `status` (`submitted` -> `scheduled` -> `completed` -> `archived`) and update `advisoryNote` while preserving immutable fields (`ownerId`, `referenceId`, `createdAt`, `privacyAccepted`).
  - `admins/{adminId}`: Trusted RBAC directory. Clients cannot self-assign admin status. Only the bootstrapped verified estate owner (`praewpakyada@gmail.com` with `email_verified == true`) may create or delete admin records.

## 2. The "Dirty Dozen" Adversarial Payloads (Must All Be Rejected)

1. **Unverified Email Spoofing (Admin Impersonation)**:
   - Auth: `{ uid: "attacker", email: "praewpakyada@gmail.com", email_verified: false }`
   - Action: `get /enquiries/TCH-20261203-ABCDEF`
   - Expected: `PERMISSION_DENIED` (email_verified is false).

2. **Cross-Tenant PII Theft (`get` on another user's profile)**:
   - Auth: `{ uid: "user-b", email: "b@example.com", email_verified: true }`
   - Action: `get /users/user-a`
   - Expected: `PERMISSION_DENIED` (PII strictly owner/admin isolated).

3. **Identity Spoofing on Enquiry Create**:
   - Auth: `{ uid: "user-a", email: "a@example.com", email_verified: true }`
   - Payload on `/enquiries/TCH-20261203-SPOOF01`: `{ ownerId: "user-b", referenceId: "TCH-20261203-SPOOF01", ... }`
   - Expected: `PERMISSION_DENIED` (`ownerId != request.auth.uid`).

4. **Shadow Field Injection on User Profile Create**:
   - Auth: `{ uid: "user-a", email: "a@example.com", email_verified: true }`
   - Payload on `/users/user-a`: `{ uid: "user-a", displayName: "A", email: "a@example.com", preferredLang: "en", role: "admin", isAdmin: true, createdAt: SERVER_TIME, updatedAt: SERVER_TIME }`
   - Expected: `PERMISSION_DENIED` (`keys().hasOnly(...)` blocks `role` and `isAdmin`).

5. **Self-Assigned Admin Privilege Escalation**:
   - Auth: `{ uid: "user-a", email: "a@example.com", email_verified: true }`
   - Payload on `/admins/user-a`: `{ uid: "user-a", email: "a@example.com", role: "admin", createdAt: SERVER_TIME }`
   - Expected: `PERMISSION_DENIED` (non-bootstrapped user cannot write `/admins`).

6. **Client State Shortcutting / System-Only Field Tampering (`advisoryNote` / `status`)**:
   - Auth: `{ uid: "user-a", email: "a@example.com", email_verified: true }`
   - Action: `update /enquiries/TCH-20261203-AAA111` with `{ status: "completed", advisoryNote: "VIP approved", updatedAt: SERVER_TIME }`
   - Expected: `PERMISSION_DENIED` (client update branch forbids `status` and `advisoryNote`).

7. **Terminal State Violation (Client modifying an `archived` enquiry)**:
   - Auth: `{ uid: "user-a", email: "a@example.com", email_verified: true }`
   - Existing doc: `{ ownerId: "user-a", status: "archived", ... }`
   - Action: `update /enquiries/TCH-20261203-ARCH01` with `{ message: "Reopen", updatedAt: SERVER_TIME }`
   - Expected: `PERMISSION_DENIED` (`existing().status == 'submitted'` required for client edits).

8. **Value Poisoning on Whitelisted Update Field**:
   - Auth: `{ uid: "user-a", email: "a@example.com", email_verified: true }`
   - Action: `update /enquiries/TCH-20261203-AAA111` with `{ message: 123456, updatedAt: SERVER_TIME }` or 2,500-char string
   - Expected: `PERMISSION_DENIED` (`isValidPrivateEnquiry` rejects non-string or >2000 chars).

9. **Path Variable / ID Poisoning Attack**:
   - Auth: `{ uid: "user-a", email: "a@example.com", email_verified: true }`
   - Action: `create /users/user-a/savedCollections/../../../evil$id` or 200-char document ID
   - Expected: `PERMISSION_DENIED` (`isValidId` rejects illegal characters / >128 chars).

10. **Array Bound Exhaustion Attack on `preferredReferences`**:
    - Auth: `{ uid: "user-a", email: "a@example.com", email_verified: true }`
    - Payload on `/enquiries/TCH-20261203-ARR001`: `{ preferredReferences: ["creston-i", "creston-ii", "creston-iii", "creston-iv", "land", "extra-6"], ... }`
    - Expected: `PERMISSION_DENIED` (`preferredReferences.size() <= 5`).

11. **Timestamp Forgery / Immutable Field Mutation**:
    - Auth: `{ uid: "user-a", email: "a@example.com", email_verified: true }`
    - Action: `create /enquiries/TCH-20261203-TIME01` with `createdAt: "2020-01-01T00:00:00Z"` (client-supplied timestamp != `request.time`) or `update` mutating `createdAt`
    - Expected: `PERMISSION_DENIED` (`incoming().createdAt == request.time` on create; `incoming().createdAt == existing().createdAt` on update).

12. **Unscoped List Query Scraping / Orphaned Subcollection Write**:
    - Auth: `{ uid: "user-b", email: "b@example.com", email_verified: true }`
    - Action A: `list /enquiries` without `where("ownerId", "==", "user-b")`
    - Action B: `create /users/user-b/savedCollections/creston-i` when `/users/user-b` parent doc does not exist
    - Expected: `PERMISSION_DENIED` (enforced by `resource.data.ownerId == request.auth.uid` on `list`, and parent `exists()` Master Gate on `savedCollections`).
