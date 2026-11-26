# Expath Philippines CRM — Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. **Default-Deny Posture**: Every unknown path under `/databases/{database}/documents` is explicitly denied (`allow read, write: if false;`).
2. **Verified Identity Mandate**: No authenticated CRM read or write is permitted unless `request.auth != null && request.auth.token.email_verified == true`.
3. **Zero Public PII Leakage**:
   - Unauthenticated visitors can ONLY `create` validated documents in `/inquiries/{inquiryId}` and `read` published documents in `/publicTestimonials/{testimonialId}`.
   - Unauthenticated and unauthorized authenticated users can NEVER `get`, `list`, `update`, or `delete` `/inquiries`, `/leads`, `/followUps`, `/communications`, `/leadNotes`, `/inquiryNotes`, `/testimonials`, `/crmUsers`, `/activityLogs`, `/notifications`, `/integrations`, `/syncJobs`, or `/settings`.
4. **Role & Bootstrap Invariants**:
   - `martiligando@gmail.com` (with `email_verified == true`) is bootstrapped as `super_admin` and cannot be demoted, deactivated, or deleted.
   - Only `super_admin` can create/modify other users' roles or active status in `/crmUsers`.
   - Non-super-admin users can NEVER elevate their own `role` or `status`.
5. **Relational & Atomicity Invariants**:
   - `inquiryNotes` require parent `/inquiries/{inquiryId}` to exist on create.
   - `leadNotes`, `communications`, and `followUps` require parent `/leads/{leadId}` to exist on create.
   - Converting an inquiry to a lead requires `existing().convertedLeadId == ''` (duplicate conversion guard) and `existsAfter(/databases/$(database)/documents/leads/$(incoming().convertedLeadId))` (atomic batch guarantee).
   - `originalInquiryId`, `createdAt`, and `createdByUid` on leads are immutable after creation.
6. **Temporal & Schema Integrity**:
   - Every `create` validates `createdAt == request.time` (and `updatedAt == request.time` where applicable).
   - Every `update` validates `updatedAt == request.time` and calls `isValid[Entity](incoming())` alongside strict `affectedKeys().hasOnly(...)` action allowlists.
   - Every string field enforces explicit `.size()` bounds; every array enforces `.size() <= MAX`.
7. **Immutable Audit Trail**:
   - `/activityLogs/{logId}` is append-only (`update: if false; delete: if false;`).
8. **Split Collection Isolation for Testimonials**:
   - Private fields (`consentConfirmed`, `internalNotes`, `screenshotUrl`, `status: draft/archived`) live solely in `/testimonials`.
   - Public visitors only read `/publicTestimonials`, which contains only published public-safe fields and can only be written by `admin` or `super_admin`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Inquiry Read Scraping**: `GET /inquiries` or `GET /inquiries/inq_1` without auth -> `PERMISSION_DENIED`.
2. **Email Spoofing Without Verification**: Auth token with `email: "martiligando@gmail.com"` and `email_verified: false` attempting `GET /inquiries` -> `PERMISSION_DENIED`.
3. **Self-Assigned Super Admin Escalation**: Authenticated stranger attempting `CREATE /crmUsers/hacker_example_com` with `{ role: "super_admin", status: "active" }` -> `PERMISSION_DENIED`.
4. **Staff Privilege Escalation via Profile Update**: Active `staff` attempting `UPDATE /crmUsers/staff_expathph_com` changing `role: "super_admin"` -> `PERMISSION_DENIED`.
5. **Super Admin Sabotage**: `admin` attempting `UPDATE /crmUsers/martiligando_gmail_com` setting `status: "inactive"` or `role: "staff"` -> `PERMISSION_DENIED`.
6. **Public Inquiry Shadow Field Injection**: Unauthenticated `CREATE /inquiries/inq_shadow` injecting extra key `isVerified: true` or `status: "converted_to_lead"` -> `PERMISSION_DENIED`.
7. **Resource Poisoning via Oversized ID / Message**: Unauthenticated `CREATE /inquiries/<200-char-id>` or `message` > 3,000 chars -> `PERMISSION_DENIED`.
8. **Backdated Timestamp Forgery**: `CREATE /inquiries/inq_backdate` with client-supplied `createdAt` != `request.time` -> `PERMISSION_DENIED`.
9. **Staff Unauthorized Testimonial Publishing**: Active `staff` attempting `CREATE /publicTestimonials/t_1` or updating `/testimonials/t_1` to `status: "published"` -> `PERMISSION_DENIED`.
10. **Orphaned Note / Follow-Up Creation**: Active `staff` attempting `CREATE /followUps/fu_orphan` referencing non-existent `leadId: "missing_lead"` -> `PERMISSION_DENIED`.
11. **Duplicate / Non-Atomic Inquiry Conversion**: Active `staff` updating `/inquiries/inq_1` with `convertedLeadId: "lead_fake"` when `/leads/lead_fake` does not exist in the same batch -> `PERMISSION_DENIED`.
12. **Audit Log Tampering**: Even `super_admin` attempting `UPDATE` or `DELETE` on `/activityLogs/log_1` -> `PERMISSION_DENIED`.
