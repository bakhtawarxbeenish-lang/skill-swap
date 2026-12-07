import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AUTHORIZED_ADMIN_EMAILS,
  isAuthorizedAdminEmail,
  calculateRevenueSplit,
  getCourseAccessState,
  calculateCartTotals,
  validateCouponEligibility,
  sortAndFilterActiveNews,
  filterCustomLinks,
  computeCourseProgress,
  sanitizeNewsPayload,
  sanitizeTeamMemberPayload,
  sanitizeSkillPayload,
  sanitizeWorkshopPayload,
  sanitizeProposalPayload,
  sanitizePublicInstructorPayload,
  mergePublicInstructors,
  resolveInstructorsDirectory,
  getInstructorOfferings,
  resolveFirebaseRuntimeConfig,
  isFirestoreOfflineError,
} from './platformLogic.ts';
import { parseVideoSource } from './videoUrlParser.ts';
import type { Coupon, CustomLink, NewsUpdate } from '../types/index.ts';

test('isAuthorizedAdminEmail grants access only to the 5 authorized admin emails', () => {
  assert.equal(isAuthorizedAdminEmail('adminskilswap@gmail.com'), true);
  assert.equal(isAuthorizedAdminEmail('adminskillswap@gmail.com'), true);
  assert.equal(isAuthorizedAdminEmail('adminakillswap@gmail.com'), true);
  assert.equal(isAuthorizedAdminEmail('adminakillawap@gmail.com'), true);
  assert.equal(isAuthorizedAdminEmail('bakhtawarxbeenish@gmail.com'), true);
  assert.equal(isAuthorizedAdminEmail('  ADMINSKILSWAP@GMAIL.COM '), true);
  assert.equal(isAuthorizedAdminEmail('  BAKHTAWARXBEENISH@GMAIL.COM '), true);
  assert.equal(isAuthorizedAdminEmail('student@gmail.com'), false);
  assert.equal(isAuthorizedAdminEmail('random@gmail.com'), false);
  assert.equal(isAuthorizedAdminEmail(''), false);
  assert.equal(isAuthorizedAdminEmail(null), false);
  assert.equal(AUTHORIZED_ADMIN_EMAILS.length, 5);
  assert.ok(AUTHORIZED_ADMIN_EMAILS.includes('adminskilswap@gmail.com'));
  assert.ok(AUTHORIZED_ADMIN_EMAILS.includes('adminskillswap@gmail.com'));
  assert.ok(AUTHORIZED_ADMIN_EMAILS.includes('adminakillswap@gmail.com'));
  assert.ok(AUTHORIZED_ADMIN_EMAILS.includes('adminakillawap@gmail.com'));
  assert.ok(AUTHORIZED_ADMIN_EMAILS.includes('bakhtawarxbeenish@gmail.com'));
});

test('calculateRevenueSplit strictly enforces 10% to 15% platform share and allocates rest to instructor', () => {
  // Test default 12%
  const res12 = calculateRevenueSplit(10000, 12);
  assert.equal(res12.price, 10000);
  assert.equal(res12.platformSharePercent, 12);
  assert.equal(res12.instructorSharePercent, 88);
  assert.equal(res12.platformFee, 1200);
  assert.equal(res12.instructorEarnings, 8800);

  // Test minimum 10%
  const res10 = calculateRevenueSplit(8000, 10);
  assert.equal(res10.platformSharePercent, 10);
  assert.equal(res10.instructorSharePercent, 90);
  assert.equal(res10.platformFee, 800);
  assert.equal(res10.instructorEarnings, 7200);

  // Test maximum 15%
  const res15 = calculateRevenueSplit(8000, 15);
  assert.equal(res15.platformSharePercent, 15);
  assert.equal(res15.instructorSharePercent, 85);
  assert.equal(res15.platformFee, 1200);
  assert.equal(res15.instructorEarnings, 6800);

  // Test clamping below 10% (e.g. 5% clamps to 10%)
  const clampedLow = calculateRevenueSplit(5000, 5);
  assert.equal(clampedLow.platformSharePercent, 10);
  assert.equal(clampedLow.instructorSharePercent, 90);

  // Test clamping above 15% (e.g. 25% clamps to 15%)
  const clampedHigh = calculateRevenueSplit(5000, 25);
  assert.equal(clampedHigh.platformSharePercent, 15);
  assert.equal(clampedHigh.instructorSharePercent, 85);
});

test('getCourseAccessState keeps purchased course strictly locked until admin approves enrollment', () => {
  const user = { uid: 'u1', blocked: false };
  const pendingReviewOrders = [
    {
      id: 'ord_1',
      orderNumber: 'SWAP-10001',
      userId: 'u1',
      status: 'under_review' as const,
      items: [{ courseId: 'c1', title: 'React 19', price: 6500, thumbnail: '' }],
      createdAt: '2026-06-01T10:00:00Z',
    },
  ];

  // Order placed and proof submitted, but NOT yet approved by admin -> stays locked!
  const beforeApproval = getCourseAccessState({
    user,
    courseId: 'c1',
    enrollments: [],
    orders: pendingReviewOrders,
  });
  assert.equal(beforeApproval.status, 'pending_approval');
  assert.equal(beforeApproval.orderNumber, 'SWAP-10001');

  // Admin approves order & creates enrollment -> now unlocked!
  const afterApproval = getCourseAccessState({
    user,
    courseId: 'c1',
    enrollments: [{ userId: 'u1', courseId: 'c1' }],
    orders: pendingReviewOrders,
  });
  assert.equal(afterApproval.status, 'unlocked');

  // Blocked user loses access even if enrollment record existed
  const blockedUser = getCourseAccessState({
    user: { uid: 'u1', blocked: true },
    courseId: 'c1',
    enrollments: [{ userId: 'u1', courseId: 'c1' }],
    orders: pendingReviewOrders,
  });
  assert.equal(blockedUser.status, 'blocked');
});

test('parseVideoSource embeds YouTube, Google Drive, Vimeo, Loom, and accepts direct MP4 safely', () => {
  const yt = parseVideoSource('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
  assert.equal(yt.provider, 'youtube');
  assert.equal(yt.embedUrl, 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0&modestbranding=1');

  const ytShort = parseVideoSource('https://youtu.be/dQw4w9WgXcQ?t=12');
  assert.equal(ytShort.provider, 'youtube');

  const drive = parseVideoSource('https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUvWxYz/view?usp=sharing');
  assert.equal(drive.provider, 'gdrive');
  assert.equal(drive.embedUrl, 'https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUvWxYz/preview');

  const vimeo = parseVideoSource('https://vimeo.com/76979871');
  assert.equal(vimeo.provider, 'vimeo');
  assert.equal(vimeo.embedUrl, 'https://player.vimeo.com/video/76979871');

  const mp4 = parseVideoSource('https://cdn.example.com/lessons/intro.mp4');
  assert.equal(mp4.provider, 'direct');
  assert.equal(mp4.directUrl, 'https://cdn.example.com/lessons/intro.mp4');

  const xss = parseVideoSource('javascript:alert(1)');
  assert.equal(xss.provider, 'invalid');
});

test('calculateCartTotals computes percent and fixed discounts accurately without negative totals', () => {
  const items = [{ price: 6500 }, { price: 5200 }];
  const noCoupon = calculateCartTotals(items, null);
  assert.deepEqual(noCoupon, { subtotal: 11700, discount: 0, total: 11700 });

  const percentCoupon = calculateCartTotals(items, { type: 'percent', value: 20 });
  assert.deepEqual(percentCoupon, { subtotal: 11700, discount: 2340, total: 9360 });

  const hugeFixedCoupon = calculateCartTotals([{ price: 1000 }], { type: 'fixed', value: 5000 });
  assert.deepEqual(hugeFixedCoupon, { subtotal: 1000, discount: 1000, total: 0 });
});

test('validateCouponEligibility rejects inactive, expired, or exhausted coupons', () => {
  const coupons: Coupon[] = [
    {
      id: 'c1',
      code: 'SWAP20',
      type: 'percent',
      value: 20,
      expiresAt: '2099-12-31T23:59:59Z',
      usageLimit: 100,
      usedCount: 10,
      active: true,
    },
    {
      id: 'c2',
      code: 'EXPIRED',
      type: 'fixed',
      value: 500,
      expiresAt: '2020-01-01T00:00:00Z',
      usageLimit: 100,
      usedCount: 0,
      active: true,
    },
    {
      id: 'c3',
      code: 'MAXED',
      type: 'fixed',
      value: 500,
      expiresAt: '2099-01-01T00:00:00Z',
      usageLimit: 5,
      usedCount: 5,
      active: true,
    },
  ];

  const ok = validateCouponEligibility(coupons, ' swap20 ', Date.parse('2026-06-01T00:00:00Z'));
  assert.equal(ok.valid, true);
  assert.equal(ok.coupon?.id, 'c1');

  const exp = validateCouponEligibility(coupons, 'EXPIRED', Date.parse('2026-06-01T00:00:00Z'));
  assert.equal(exp.valid, false);

  const maxed = validateCouponEligibility(coupons, 'MAXED', Date.parse('2026-06-01T00:00:00Z'));
  assert.equal(maxed.valid, false);
});

test('sortAndFilterActiveNews filters inactive notices and orders newest first', () => {
  const items: NewsUpdate[] = [
    { id: '1', title: 'Old', message: 'm1', badge: 'Info', active: true, createdAt: '2026-01-01T00:00:00Z' },
    { id: '2', title: 'Hidden', message: 'm2', badge: 'Info', active: false, createdAt: '2026-05-01T00:00:00Z' },
    { id: '3', title: 'Newest', message: 'm3', badge: 'New', active: true, createdAt: '2026-03-01T00:00:00Z' },
  ];
  const res = sortAndFilterActiveNews(items);
  assert.deepEqual(
    res.map((r) => r.id),
    ['3', '1']
  );
});

test('filterCustomLinks routes links accurately to customer, footer, or both', () => {
  const links: CustomLink[] = [
    { id: 'l1', label: 'Discord', url: 'https://discord.gg/skillswap', placement: 'customer', active: true },
    { id: 'l2', label: 'Careers', url: 'https://skillswap.edu/careers', placement: 'footer', active: true },
    { id: 'l3', label: 'Help Center', url: 'https://skillswap.edu/help', placement: 'both', active: true },
    { id: 'l4', label: 'Disabled', url: 'https://example.com', placement: 'both', active: false },
  ];

  assert.deepEqual(
    filterCustomLinks(links, 'customer').map((l) => l.id),
    ['l1', 'l3']
  );
  assert.deepEqual(
    filterCustomLinks(links, 'footer').map((l) => l.id),
    ['l2', 'l3']
  );
});

test('computeCourseProgress calculates percentage and issues certificate at 100%', () => {
  const step1 = computeCourseProgress([], 'les_1', 2);
  assert.equal(step1.progress, 50);
  assert.equal(step1.certificateIssued, false);

  const step2 = computeCourseProgress(step1.completedLessons, 'les_2', 2);
  assert.equal(step2.progress, 100);
  assert.equal(step2.certificateIssued, true);
  assert.ok(step2.certificateId?.startsWith('SS-CERT-'));
});

test('sanitizeNewsPayload truncates fields to schema bounds', () => {
  const longTitle = 'A'.repeat(250);
  const sanitized = sanitizeNewsPayload({
    id: 'news_1',
    title: longTitle,
    message: 'Body message',
    badge: 'Announcement',
    active: true,
    createdAt: '2026-06-01T00:00:00Z',
  });
  assert.equal(sanitized.title.length, 160);
  assert.equal(sanitized.badge, 'Announcement');
});

test('resolveFirebaseRuntimeConfig protects authoritative databaseId from same-project env typos and supports different Vercel project overrides', () => {
  const appletConfig = {
    apiKey: 'cfg-key',
    authDomain: 'cfg.firebaseapp.com',
    projectId: 'gen-lang-client-0110812654',
    storageBucket: 'cfg.firebasestorage.app',
    messagingSenderId: '12345',
    appId: '1:123:web:abc',
    firestoreDatabaseId: 'ai-studio-luminaacademymod-536c6bff-b3dd-451f-bdb2-b7de0f20da60',
  };

  // Same projectId + typo VITE_FIREBASE_DATABASE_ID ("i-studio-..." missing leading "a")
  const sameProjectWithTypo = resolveFirebaseRuntimeConfig(
    {
      VITE_FIREBASE_PROJECT_ID: 'gen-lang-client-0110812654',
      VITE_FIREBASE_DATABASE_ID: 'i-studio-luminaacademymod-536c6bff-b3dd-451f-bdb2-b7de0f20da60',
    },
    appletConfig
  );
  assert.equal(
    sameProjectWithTypo.databaseId,
    'ai-studio-luminaacademymod-536c6bff-b3dd-451f-bdb2-b7de0f20da60'
  );

  // Different external Vercel project override uses env vars completely
  const customVercelProject = resolveFirebaseRuntimeConfig(
    {
      VITE_FIREBASE_API_KEY: 'vercel-key',
      VITE_FIREBASE_AUTH_DOMAIN: 'vercel.firebaseapp.com',
      VITE_FIREBASE_PROJECT_ID: 'my-custom-vercel-proj',
      VITE_FIREBASE_DATABASE_ID: '(default)',
    },
    appletConfig
  );
  assert.equal(customVercelProject.firebaseConfig.projectId, 'my-custom-vercel-proj');
  assert.equal(customVercelProject.firebaseConfig.apiKey, 'vercel-key');
  assert.equal(customVercelProject.databaseId, '(default)');
});

test('isFirestoreOfflineError detects offline and unavailable Firestore errors accurately', () => {
  assert.equal(isFirestoreOfflineError(new Error('Failed to get document because the client is offline.')), true);
  assert.equal(isFirestoreOfflineError({ code: 'unavailable', message: 'Network unavailable' }), true);
  assert.equal(isFirestoreOfflineError(new Error('Missing or insufficient permissions.')), false);
});

test('sanitizeTeamMemberPayload preserves Data URLs and enforces schema bounds', () => {
  const sampleDataUrl = `data:image/jpeg;base64,${'A'.repeat(12000)}`;
  const sanitized = sanitizeTeamMemberPayload({
    id: 'team_101',
    name: 'N'.repeat(150),
    roleTitle: 'Lead Instructor',
    specialty: 'Full-Stack Architecture',
    bio: 'B'.repeat(500),
    avatar: sampleDataUrl,
    order: 2,
    active: true,
  });
  assert.equal(sanitized.name.length, 100);
  assert.equal(sanitized.bio?.length, 400);
  assert.equal(sanitized.avatar, sampleDataUrl);
  assert.equal(sanitized.order, 2);
  assert.equal(sanitized.active, true);
});

test('sanitizeSkillPayload, sanitizeWorkshopPayload, and sanitizeProposalPayload enforce schema bounds', () => {
  const skill = sanitizeSkillPayload({
    id: 'skill_1',
    title: 'S'.repeat(200),
    category: 'Engineering',
    description: 'Build modern TypeScript systems',
    level: 'Intermediate',
    competencies: ['React', '  ', 'Node.js'],
    status: 'active',
    createdAt: '2026-12-01T00:00:00Z',
    updatedAt: '2026-12-01T00:00:00Z',
  });
  assert.equal(skill.title.length, 160);
  assert.deepEqual(skill.competencies, ['React', 'Node.js']);
  assert.equal(skill.status, 'active');

  const workshop = sanitizeWorkshopPayload({
    id: 'ws_1',
    title: 'Live Architecture Studio',
    price: -500,
    format: 'Live Online',
    status: 'upcoming',
    registeredCount: -2,
    isPlaceholder: true,
    createdAt: '2026-12-01T00:00:00Z',
    updatedAt: '2026-12-01T00:00:00Z',
  });
  assert.equal(workshop.price, 0);
  assert.equal(workshop.registeredCount, 0);
  assert.equal(workshop.isPlaceholder, true);
  assert.equal(workshop.format, 'Live Online');

  const proposal = sanitizeProposalPayload({
    id: 'prop_1',
    instructorId: 'inst_1',
    instructorName: 'Hamza Sheikh',
    instructorEmail: ' HAMZA@EXAMPLE.COM ',
    type: 'workshop',
    title: 'T'.repeat(250),
    description: 'Detailed curriculum outline',
    proposedPrice: 4500,
    status: 'pending_review',
    createdAt: '2026-12-01T00:00:00Z',
    updatedAt: '2026-12-01T00:00:00Z',
  });
  assert.equal(proposal.title.length, 200);
  assert.equal(proposal.instructorEmail, 'hamza@example.com');
  assert.equal(proposal.type, 'workshop');
  assert.equal(proposal.proposedPrice, 4500);
});

test('sanitizePublicInstructorPayload excludes PII and bounds public directory fields', () => {
  const dirtyInput = {
    id: 'uid_inst_99',
    uid: 'uid_inst_99',
    name: 'Engr. Hamza Sheikh',
    title: 'Senior Systems Architect',
    avatar: 'https://example.com/hamza.jpg',
    bio: 'Teaching full-stack TypeScript & cloud engineering.',
    skills: ['React', 'Node.js', '  '],
    teachingSubjects: ['Full-Stack Web'],
    experienceYears: 6.4,
    approved: true,
    rating: 6.2,
    studentsCount: -10,
    coursesCount: 2,
    email: 'secret-personal@gmail.com',
    phone: '+92-300-0000000',
  } as unknown as Parameters<typeof sanitizePublicInstructorPayload>[0];

  const clean = sanitizePublicInstructorPayload(dirtyInput);
  assert.equal(clean.approved, true);
  assert.equal(clean.rating, 5);
  assert.equal(clean.studentsCount, 0);
  assert.equal(clean.experienceYears, 6);
  assert.deepEqual(clean.skills, ['React', 'Node.js']);
  assert.equal('email' in clean, false);
  assert.equal('phone' in clean, false);
});

test('mergePublicInstructors keeps only approved instructors visible to visitors and students', () => {
  const seeds = [
    {
      id: 'inst_1',
      name: 'Seed Approved',
      title: 'Lead Engineer',
      avatar: 'https://example.com/1.jpg',
      bio: 'Bio 1',
      approved: true,
      rating: 4.9,
      studentsCount: 100,
      coursesCount: 2,
    },
  ];
  const fromFirestore = [
    {
      id: 'uid_pending',
      uid: 'uid_pending',
      name: 'Unapproved Instructor',
      title: 'Candidate',
      avatar: 'https://example.com/2.jpg',
      bio: 'Waiting review',
      approved: false,
      rating: 5,
      studentsCount: 0,
      coursesCount: 0,
    },
    {
      id: 'uid_approved',
      uid: 'uid_approved',
      name: 'Approved Registered Instructor',
      title: 'Verified Mentor',
      avatar: 'https://example.com/3.jpg',
      bio: 'Ready to teach',
      approved: true,
      rating: 5,
      studentsCount: 12,
      coursesCount: 1,
    },
  ];

  const merged = mergePublicInstructors(seeds, fromFirestore);
  assert.deepEqual(
    merged.map((i) => i.id),
    ['inst_1', 'uid_approved']
  );
});

test('getInstructorOfferings matches published courses and active workshops for selected instructor', () => {
  const inst = { id: 'uid_inst_1', uid: 'uid_inst_1', name: 'Bilal Mansoor' };
  const sampleCourses = [
    {
      id: 'c1',
      title: 'Published AI',
      slug: 'published-ai',
      description: 'Desc',
      shortDescription: 'Short',
      price: 5000,
      categoryId: 'cat_ai',
      instructorId: 'uid_inst_1',
      level: 'Beginner' as const,
      language: 'English',
      thumbnail: '',
      status: 'published' as const,
      rating: 5,
      ratingCount: 1,
      studentsCount: 10,
      durationHours: 10,
      modulesCount: 1,
      lessonsCount: 1,
      modules: [],
      highlights: [],
      requirements: [],
      tags: [],
      createdAt: '',
      updatedAt: '',
    },
    {
      id: 'c2',
      title: 'Draft Course',
      slug: 'draft',
      description: 'Desc',
      shortDescription: 'Short',
      price: 5000,
      categoryId: 'cat_ai',
      instructorId: 'uid_inst_1',
      level: 'Beginner' as const,
      language: 'English',
      thumbnail: '',
      status: 'draft' as const,
      rating: 5,
      ratingCount: 1,
      studentsCount: 0,
      durationHours: 10,
      modulesCount: 1,
      lessonsCount: 1,
      modules: [],
      highlights: [],
      requirements: [],
      tags: [],
      createdAt: '',
      updatedAt: '',
    },
  ];
  const sampleWorkshops = [
    {
      id: 'ws_1',
      title: 'AI Agents Live',
      instructorId: 'inst_3',
      instructorName: 'Bilal Mansoor (AI Lead)',
      status: 'upcoming' as const,
      createdAt: '',
      updatedAt: '',
    },
    {
      id: 'ws_cancelled',
      title: 'Cancelled Session',
      instructorId: 'uid_inst_1',
      status: 'cancelled' as const,
      createdAt: '',
      updatedAt: '',
    },
  ];

  const offerings = getInstructorOfferings(inst, sampleCourses, sampleWorkshops);
  assert.deepEqual(offerings.courses.map((c) => c.id), ['c1']);
  assert.deepEqual(offerings.workshops.map((w) => w.id), ['ws_1']);
});

test('resolveInstructorsDirectory respects deletions once seeded and reveals hidden docs only to admins', () => {
  const seeds = [
    {
      id: 'inst_1',
      name: 'Dr. Shahmeer Ahmed',
      title: 'Principal Engineer',
      avatar: 'https://example.com/1.jpg',
      bio: 'Bio 1',
      approved: true,
      rating: 4.9,
      studentsCount: 420,
      coursesCount: 1,
    },
    {
      id: 'inst_2',
      name: 'Amina Khurram',
      title: 'Staff Designer',
      avatar: 'https://example.com/2.jpg',
      bio: 'Bio 2',
      approved: true,
      rating: 4.95,
      studentsCount: 310,
      coursesCount: 1,
    },
  ];

  // 1. Before initial seeding -> fallback shows seeded instructors
  const preSeedPublic = resolveInstructorsDirectory({
    initialInstructors: seeds,
    firestoreDocs: [],
    instructorsSeeded: false,
    includeUnapproved: false,
  });
  assert.deepEqual(preSeedPublic.map((i) => i.id), ['inst_2', 'inst_1']);

  // 2. After seeding, admin deleted inst_1 and hid inst_2
  const postDeleteFirestore = [
    { ...seeds[1], approved: false },
    {
      id: 'inst_custom',
      name: 'Bilal Tariq',
      title: 'Cloud Mentor',
      avatar: 'https://example.com/3.jpg',
      bio: 'Bio 3',
      approved: true,
      rating: 5,
      studentsCount: 0,
      coursesCount: 0,
    },
  ];

  const publicAfterDelete = resolveInstructorsDirectory({
    initialInstructors: seeds,
    firestoreDocs: postDeleteFirestore,
    instructorsSeeded: true,
    includeUnapproved: false,
  });
  assert.deepEqual(publicAfterDelete.map((i) => i.id), ['inst_custom']);

  const adminView = resolveInstructorsDirectory({
    initialInstructors: seeds,
    firestoreDocs: postDeleteFirestore,
    instructorsSeeded: true,
    includeUnapproved: true,
  });
  assert.deepEqual(adminView.map((i) => i.id), ['inst_2', 'inst_custom']);

  // 3. After seeding, even if admin deletes ALL instructors, empty array is returned (no phantom resurrection)
  const emptyAfterFullDelete = resolveInstructorsDirectory({
    initialInstructors: seeds,
    firestoreDocs: [],
    instructorsSeeded: true,
    includeUnapproved: true,
  });
  assert.deepEqual(emptyAfterFullDelete, []);
});



