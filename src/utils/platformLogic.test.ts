import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AUTHORIZED_ADMIN_EMAILS,
  isAuthorizedAdminEmail,
  getCourseAccessState,
  calculateCartTotals,
  validateCouponEligibility,
  sortAndFilterActiveNews,
  filterCustomLinks,
  computeCourseProgress,
  sanitizeNewsPayload,
  sanitizeTeamMemberPayload,
  resolveFirebaseRuntimeConfig,
  isFirestoreOfflineError,
} from './platformLogic.ts';
import { parseVideoSource } from './videoUrlParser.ts';
import type { Coupon, CustomLink, NewsUpdate } from '../types/index.ts';

test('isAuthorizedAdminEmail grants access only to authorized admin emails', () => {
  assert.equal(isAuthorizedAdminEmail('adminskilswap@gmail.com'), true);
  assert.equal(isAuthorizedAdminEmail('adminskillswap@gmail.com'), true);
  assert.equal(isAuthorizedAdminEmail('  ADMINSKILSWAP@GMAIL.COM '), true);
  assert.equal(isAuthorizedAdminEmail('  ADMINSKILLSWAP@GMAIL.COM '), true);
  assert.equal(isAuthorizedAdminEmail('student@gmail.com'), false);
  assert.equal(isAuthorizedAdminEmail('random@gmail.com'), false);
  assert.equal(isAuthorizedAdminEmail(''), false);
  assert.equal(isAuthorizedAdminEmail(null), false);
  assert.ok(AUTHORIZED_ADMIN_EMAILS.includes('adminskilswap@gmail.com'));
  assert.ok(AUTHORIZED_ADMIN_EMAILS.includes('adminskillswap@gmail.com'));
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

