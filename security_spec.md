# Security Specification & Payload-First TDD

## Data Invariants

1. **Default Deny**: All unspecified paths under `/databases/{database}/documents` are denied.
2. **Public Content Integrity**: Only verified admins (`isAdmin()`) may create, update, or delete `/site_settings`, `/stats`, `/projects`, `/partners`, `/news`, and `/reports`. Public visitors may only read published items (`published == true`) or `site_settings/main`.
3. **PII Isolation**: `/donations`, `/volunteers`, and `/messages` contain personal contact details (`email`, `phone`, `donorName`). Public visitors may ONLY `create` new submissions with strictly validated schema, initial status (`pending` / `unread`), and `createdAt == request.time`. Only verified admins may `get`, `list`, `update`, or `delete` them.
4. **Admin Privilege Protection**: Non-admins cannot create or modify `/admins/{adminId}` records, and bootstrapped email admin checks strictly require `request.auth.token.email_verified == true`.
5. **Immutable Audit Timestamps**: `createdAt` must equal `request.time` on create and cannot change on update; `updatedAt` must equal `request.time` on every write.
6. **Bounded Strings & IDs**: Every document ID on single-doc operations matches `^[a-zA-Z0-9_\-]+$` (`<= 128` chars), and every string enforces explicit min/max length bounds matching `firebase-blueprint.json`.

## The "Dirty Dozen" Attack Payloads (Expected: PERMISSION_DENIED)

1. **Shadow Field Injection on Project Create**: Admin sends valid Project plus extra `"isSuperVerified": true` -> blocked by `keys().hasOnly(...)`.
2. **Email Spoofing (Unverified Admin Email)**: Attacker authenticates with `email: "applemusicgoy1@gmail.com"` and `email_verified: false` -> blocked by `request.auth.token.email_verified == true`.
3. **Public PII Read on Donations**: Unauthenticated or non-admin user calls `get(/donations/don-1)` or `list(/donations)` -> blocked by `isAdmin()`.
4. **Public PII Read on Volunteers**: Non-admin authenticated user calls `list(/volunteers)` -> blocked by `isAdmin()`.
5. **Public PII Read on Messages**: Non-admin user calls `get(/messages/msg-1)` -> blocked by `isAdmin()`.
6. **Donation Status Forgery on Create**: Public visitor submits donation with `status: "confirmed"` instead of `"pending"` -> blocked by `incoming().status == 'pending'`.
7. **Contact Message Status Forgery**: Public visitor submits contact message with `status: "replied"` -> blocked by `incoming().status == 'unread'`.
8. **Self-Assigned Admin Escalation**: Non-admin user tries `create(/admins/<their-uid>, { role: "admin", ... })` -> blocked by `isAdmin()`.
9. **Resource Exhaustion / ID Poisoning**: Attacker creates `/messages/<300-char-string>` -> blocked by `isValidId(messageId)`.
10. **Value Poisoning on Update**: Admin updates `/projects/p1` with `titleMn: 12345` or 500-char string -> blocked by `isValidProject(incoming())`.
11. **Timestamp Forgery**: Attacker creates `/volunteers/v1` with backdated `createdAt` -> blocked by `incoming().createdAt == request.time`.
12. **Draft News Scraping**: Public visitor reads unpublished news article (`published: false`) -> blocked by `existing().published == true || isAdmin()`.
13. **Unauthorized SEO Metadata Overwrite**: Non-admin or unverified user attempts to write `/site_seo/main` or inject a `javascript:` / oversized `ogImageUrl` -> blocked by `isAdmin()`, `isValidSiteSeo(incoming())`, and `validOgImageUrl()`.
14. **SEO Shadow Document Creation**: Admin or user tries to create `/site_seo/other` or list `/site_seo` -> blocked by `seoId == 'main'` and `allow list: if false`.
15. **Analytics Event Forgery / Scraping**: Non-admin attempts to read/list `/analytics_events`, mutate an existing event, or submit an arbitrary `eventName` / oversized `label` / forged `createdAt` -> blocked by `isAdmin()` / `isBootstrappedAdmin()`, `allow update: if false`, `isValidAnalyticsEvent(incoming())`, and `incoming().createdAt == request.time`.
16. **Unauthorized FAQ Mutation / Draft Read**: Non-admin attempts to create/update/delete `/faqs/{faqId}` or read an unpublished FAQ (`published: false`) -> blocked by `isAdmin()`, `isValidFaqItem(incoming())`, and `existing().published == true || isAdmin()`.
17. **Invalid GA4 Measurement ID / Type Injection**: Admin or attacker writes a malformed `gaMeasurementId` (e.g., `<script>...` or >20 chars) or non-boolean `firestoreAnalyticsEnabled` to `/site_settings/main` -> blocked by `validGaMeasurementId()` and `firestoreAnalyticsEnabled is bool`.
18. **Unauthorized PublicSnapshot Overwrite or Shadow Doc**: Non-admin tries to overwrite `/public_snapshot/main`, create `/public_snapshot/other`, list `/public_snapshot`, or exceed bounded array sizes -> blocked by `snapshotId == 'main'`, `allow list: if false`, `isAdmin()`, and `isValidPublicSnapshot(incoming())`.
19. **First-Owner Admin Hijack on Active Database**: Non-admin verified user tries to create `/setup_lock/owner` and `/admins/<uid>` when `/site_settings/main` or `/setup_lock/owner` already exists, or tries to update/delete `/setup_lock/owner` -> blocked by `!exists(.../setup_lock/owner) && !exists(.../site_settings/main)` and `allow update, delete: if false`.
20. **Dynamic QR Open-Redirect / Slug Mutation**: Non-admin creates/updates `/qr_codes/{qrId}` or injects `javascript:` / `//evil.com` into `targetUrl`, or admin attempts to mutate `slug` on update, or visitor attempts `list(/qr_codes)` -> blocked by `isAdmin()`, `validQrTargetUrl()`, `incoming().slug == existing().slug`, and `allow list: if isAdmin()`.
21. **Orphan / Forged QR Scan Telemetry**: Visitor logs a scan in `/qr_scans/{scanId}` for a non-existent or paused `qrId`, attempts to read/list `/qr_scans`, or backdates `createdAt` -> blocked by `exists()` + `get(...).data.active == true`, `isAdmin()` reads, and `incoming().createdAt == request.time`.




