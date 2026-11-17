# SkillSwap Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Identity Integrity (`users/{userId}`)**: A user profile document ID must match `request.auth.uid`, contain valid schema fields (`uid`, `name`, `email`, `role`, `createdAt`, `lastLogin`), never allow self-escalation to `role: "admin"`, and restrict reads of PII (`email`, `phone`) strictly to the profile owner or a verified administrator.
2. **Catalog & Content Control (`courses`, `news`, `siteSettings`, `coupons`)**: Only verified administrators may create, modify, or delete masterclasses, top-of-panel news updates, bank account details, footer/custom links, or discount coupons. Public visitors may only list `published` courses and `active` news updates, and read `siteSettings/main`.
3. **Order Lifecycle & Receipt Guard (`orders/{orderId}`)**: A student can only create an order for themselves with `status: "pending_payment"`. Students can only update their own order when transitioning from `pending_payment` or `rejected` to `under_review` with bounded proof fields (`paymentProofUrl`, `transactionId`, `status`, `submittedAt`), and cannot alter totals or self-approve orders.
4. **Enrollment & Progress Integrity (`enrollments/{enrollmentId}`)**: Only verified administrators may create or delete enrollment records (when approving/refunding orders). Students may only read their own enrollments and update learning progress (`progress`, `completedLessons`, `lastAccessedAt`, `certificateIssued`, `certificateId`, `certificateIssuedAt`).
5. **Review Moderation (`reviews/{reviewId}`)**: Authenticated users may only create reviews with `userId == request.auth.uid` and `approved: false`. Only verified administrators may approve or delete reviews.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unverified Admin Email Spoof**: User with `{ email: "adminakillawap@gmail.com", email_verified: false }` attempts to write `/courses/c_1`.
2. **Student Privilege Escalation on Signup**: New user creates `/users/{uid}` with `{ role: "admin" }`.
3. **Student Role Tampering on Update**: Existing student updates `/users/{uid}` changing `role` to `"admin"` or `blocked` to `false`.
4. **PII Cross-User Read**: Student A calls `get(/users/studentB)` or `list(/users)`.
5. **Shadow Field Injection on Order**: Student creates `/orders/o_1` with `{ ..., isVerifiedAdminOverride: true }`.
6. **Student Self-Approval of Order**: Student updates `/orders/o_1` setting `status: "approved"` or modifying `total: 0`.
7. **Terminal State Bypass on Order**: Student updates an already `approved` order `/orders/o_1` to change `transactionId` or `status`.
8. **Order Query Scraping**: Student B runs `list(/orders)` without scoping to `userId == request.auth.uid`.
9. **Unauthorized Enrollment Creation**: Student attempts to create `/enrollments/{uid}_course_1` directly without admin approval.
10. **ID Poisoning**: Attacker attempts write to `/orders/${'x'.repeat(200)}` or `/orders/bad$id`.
11. **Auto-Approved Review Injection**: Student creates `/reviews/rev_1` with `{ approved: true }`.
12. **Public Draft Course Leak**: Unauthenticated visitor queries `/courses` where `status == "draft"`.
