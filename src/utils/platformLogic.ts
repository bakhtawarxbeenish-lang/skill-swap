import {
  CartItem,
  Coupon,
  Course,
  CustomLink,
  Enrollment,
  NewsUpdate,
  Order,
  User,
  AdminProfile,
} from '../types';

export const AUTHORIZED_ADMIN_EMAILS = [
  'adminskillswap@gmail.com',
  'adminakillawap@gmail.com',
  'adminakillswap@gmail.com',
  'bakhtawarxbeenish@gmail.com',
];

export function isAuthorizedAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  return AUTHORIZED_ADMIN_EMAILS.includes(email.trim().toLowerCase());
}

export type CourseAccessStatus =
  | 'unlocked'
  | 'pending_approval'
  | 'pending_payment'
  | 'rejected'
  | 'blocked'
  | 'locked';

export function getCourseAccessState(params: {
  user: Pick<User, 'uid' | 'blocked'> | null;
  courseId: string;
  enrollments: Pick<Enrollment, 'userId' | 'courseId'>[];
  orders: Pick<Order, 'id' | 'orderNumber' | 'userId' | 'status' | 'items' | 'createdAt' | 'rejectReason'>[];
}): { status: CourseAccessStatus; enrollmentOrder?: Order['status']; orderNumber?: string; rejectReason?: string } {
  const { user, courseId, enrollments, orders } = params;
  if (!user) {
    return { status: 'locked' };
  }
  if (user.blocked) {
    return { status: 'blocked' };
  }
  const hasApprovedEnrollment = enrollments.some(
    (e) => e.userId === user.uid && e.courseId === courseId
  );
  if (hasApprovedEnrollment) {
    return { status: 'unlocked' };
  }

  // Check customer's latest order containing this course
  const matchingOrders = orders
    .filter((o) => o.userId === user.uid && o.items.some((i) => i.courseId === courseId))
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));

  const latest = matchingOrders[0];
  if (!latest) {
    return { status: 'locked' };
  }
  if (latest.status === 'under_review') {
    return { status: 'pending_approval', enrollmentOrder: latest.status, orderNumber: latest.orderNumber };
  }
  if (latest.status === 'pending_payment') {
    return { status: 'pending_payment', enrollmentOrder: latest.status, orderNumber: latest.orderNumber };
  }
  if (latest.status === 'rejected') {
    return {
      status: 'rejected',
      enrollmentOrder: latest.status,
      orderNumber: latest.orderNumber,
      rejectReason: latest.rejectReason,
    };
  }
  return { status: 'locked' };
}

export function calculateCartTotals(
  cart: Pick<CartItem, 'price'>[],
  coupon: Pick<Coupon, 'type' | 'value'> | null
): { subtotal: number; discount: number; total: number } {
  const subtotal = Math.max(
    0,
    cart.reduce((sum, item) => sum + (Number.isFinite(item.price) ? Math.max(0, item.price) : 0), 0)
  );
  if (!coupon || subtotal === 0) {
    return { subtotal, discount: 0, total: subtotal };
  }
  const rawDiscount =
    coupon.type === 'percent'
      ? Math.round((subtotal * Math.max(0, Math.min(100, coupon.value))) / 100)
      : Math.max(0, coupon.value);
  const discount = Math.min(subtotal, rawDiscount);
  const total = Math.max(0, subtotal - discount);
  return { subtotal, discount, total };
}

export function validateCouponEligibility(
  coupons: Coupon[],
  rawCode: string,
  nowMs: number = Date.now()
): { valid: boolean; coupon?: Coupon; message: string } {
  const cleanCode = rawCode.trim().toUpperCase();
  if (!cleanCode) {
    return { valid: false, message: 'Please enter a coupon code.' };
  }
  const found = coupons.find((c) => c.code.trim().toUpperCase() === cleanCode && c.active);
  if (!found) {
    return { valid: false, message: 'Invalid or inactive promo voucher.' };
  }
  const expMs = Date.parse(found.expiresAt);
  if (Number.isFinite(expMs) && expMs < nowMs) {
    return { valid: false, message: 'This promo voucher has expired.' };
  }
  if (found.usedCount >= found.usageLimit) {
    return { valid: false, message: 'This coupon has reached maximum redemptions.' };
  }
  return {
    valid: true,
    coupon: found,
    message: `Voucher applied: ${found.type === 'percent' ? `${found.value}% Off` : `Rs. ${found.value} Off`}!`,
  };
}

export function sortAndFilterActiveNews(items: NewsUpdate[]): NewsUpdate[] {
  return [...items]
    .filter((item) => item.active)
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
}

export function filterCustomLinks(
  links: CustomLink[] | undefined,
  target: 'customer' | 'footer'
): CustomLink[] {
  if (!links || !Array.isArray(links)) return [];
  return links.filter((l) => l.active && (l.placement === target || l.placement === 'both'));
}

export function computeCourseProgress(
  completedLessons: string[],
  lessonId: string,
  totalLessons: number,
  existingCertId?: string
): {
  completedLessons: string[];
  progress: number;
  certificateIssued: boolean;
  certificateId?: string;
} {
  const uniqueCompleted = completedLessons.includes(lessonId)
    ? completedLessons
    : [...completedLessons, lessonId];
  const safeTotal = Math.max(1, totalLessons);
  const progress = Math.min(100, Math.round((uniqueCompleted.length / safeTotal) * 100));
  const certificateIssued = progress === 100 || Boolean(existingCertId);
  const certificateId = certificateIssued
    ? existingCertId || `SS-CERT-${Date.now().toString().slice(-6)}`
    : undefined;
  return {
    completedLessons: uniqueCompleted,
    progress,
    certificateIssued,
    certificateId,
  };
}

export function clampString(value: string | undefined, maxLength: number): string {
  if (!value) return '';
  return value.trim().slice(0, maxLength);
}

export function sanitizeNewsPayload(input: {
  id: string;
  title: string;
  message: string;
  badge: string;
  linkLabel?: string;
  linkUrl?: string;
  active: boolean;
  createdAt: string;
  createdBy?: string;
}): NewsUpdate {
  return {
    id: clampString(input.id, 128),
    title: clampString(input.title, 160),
    message: clampString(input.message, 600),
    badge: clampString(input.badge || 'Update', 40),
    linkLabel: input.linkLabel ? clampString(input.linkLabel, 60) : undefined,
    linkUrl: input.linkUrl ? clampString(input.linkUrl, 500) : undefined,
    active: Boolean(input.active),
    createdAt: clampString(input.createdAt, 64),
    createdBy: input.createdBy ? clampString(input.createdBy, 150) : undefined,
  };
}

export function sanitizeUserProfilePayload(user: User): User {
  const fallbackNow = new Date().toISOString();
  return {
    uid: clampString(user.uid, 128),
    name: clampString(user.name || 'SkillSwap Learner', 100),
    email: clampString(user.email, 150).toLowerCase(),
    phone: clampString(user.phone || '', 30),
    photoURL: clampString(
      user.photoURL || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      500
    ),
    role: user.role === 'admin' ? 'admin' : 'student',
    ...(user.adminId ? { adminId: clampString(user.adminId, 80) } : {}),
    city: clampString(user.city || '', 100),
    country: clampString(user.country || '', 100),
    bio: clampString(user.bio || '', 500),
    blocked: Boolean(user.blocked),
    createdAt: clampString(user.createdAt || fallbackNow, 64),
    lastLogin: clampString(user.lastLogin || fallbackNow, 64),
  };
}

export function sanitizeCoursePayload(course: Course): Course {
  return {
    ...course,
    id: clampString(course.id, 128),
    title: clampString(course.title, 200),
    slug: clampString(course.slug, 200),
    description: clampString(course.description, 5000),
    shortDescription: clampString(course.shortDescription, 500),
    price: Math.max(0, Number(course.price) || 0),
    ...(course.discountPrice !== undefined
      ? { discountPrice: Math.max(0, Number(course.discountPrice) || 0) }
      : {}),
    categoryId: clampString(course.categoryId, 100),
    instructorId: clampString(course.instructorId, 100),
    language: clampString(course.language || 'Urdu & English', 50),
    thumbnail: clampString(course.thumbnail, 500),
    ...(course.introVideoUrl ? { introVideoUrl: clampString(course.introVideoUrl, 500) } : {}),
    tags: (course.tags || []).slice(0, 10).map((t) => clampString(t, 50)),
    highlights: (course.highlights || []).slice(0, 15).map((h) => clampString(h, 200)),
    requirements: (course.requirements || []).slice(0, 15).map((r) => clampString(r, 200)),
  };
}

export interface FirebaseEnvInput {
  VITE_FIREBASE_API_KEY?: string;
  VITE_FIREBASE_AUTH_DOMAIN?: string;
  VITE_FIREBASE_PROJECT_ID?: string;
  VITE_FIREBASE_STORAGE_BUCKET?: string;
  VITE_FIREBASE_MESSAGING_SENDER_ID?: string;
  VITE_FIREBASE_APP_ID?: string;
  VITE_FIREBASE_DATABASE_ID?: string;
}

export interface FirebaseAppletConfigInput {
  apiKey?: string;
  authDomain?: string;
  projectId?: string;
  storageBucket?: string;
  messagingSenderId?: string;
  appId?: string;
  firestoreDatabaseId?: string;
}

export function resolveFirebaseRuntimeConfig(
  env: FirebaseEnvInput,
  appletConfig: FirebaseAppletConfigInput
): {
  firebaseConfig: {
    apiKey: string;
    authDomain: string;
    projectId: string;
    storageBucket: string;
    messagingSenderId: string;
    appId: string;
  };
  databaseId: string;
} {
  const envProjectId = (env.VITE_FIREBASE_PROJECT_ID || '').trim();
  const cfgProjectId = (appletConfig.projectId || '').trim();
  const hasRealAppletConfig = Boolean(cfgProjectId && cfgProjectId !== 'remixed-project-id');
  const isDifferentProjectOverride = Boolean(
    envProjectId && hasRealAppletConfig && envProjectId !== cfgProjectId
  );

  const pick = (envVal?: string, cfgVal?: string): string => {
    const cleanEnv = (envVal || '').trim();
    const cleanCfg = (cfgVal || '').trim();
    if (isDifferentProjectOverride || !hasRealAppletConfig) {
      return cleanEnv || cleanCfg;
    }
    return cleanCfg || cleanEnv;
  };

  let databaseId = pick(env.VITE_FIREBASE_DATABASE_ID, appletConfig.firestoreDatabaseId);
  if (
    databaseId.startsWith('i-studio-') &&
    appletConfig.firestoreDatabaseId &&
    appletConfig.firestoreDatabaseId.trim() === `a${databaseId}`
  ) {
    databaseId = appletConfig.firestoreDatabaseId.trim();
  }

  return {
    firebaseConfig: {
      apiKey: pick(env.VITE_FIREBASE_API_KEY, appletConfig.apiKey),
      authDomain: pick(env.VITE_FIREBASE_AUTH_DOMAIN, appletConfig.authDomain),
      projectId: pick(env.VITE_FIREBASE_PROJECT_ID, appletConfig.projectId),
      storageBucket: pick(env.VITE_FIREBASE_STORAGE_BUCKET, appletConfig.storageBucket),
      messagingSenderId: pick(env.VITE_FIREBASE_MESSAGING_SENDER_ID, appletConfig.messagingSenderId),
      appId: pick(env.VITE_FIREBASE_APP_ID, appletConfig.appId),
    },
    databaseId,
  };
}

export function isFirestoreOfflineError(error: unknown): boolean {
  if (!error) return false;
  const msg = error instanceof Error ? error.message : String(error);
  const code = typeof error === 'object' && error !== null ? (error as { code?: string }).code : '';
  return (
    code === 'unavailable' ||
    msg.toLowerCase().includes('the client is offline') ||
    msg.toLowerCase().includes('client is offline')
  );
}

export function sanitizeTeamMemberPayload(input: {
  id: string;
  name: string;
  roleTitle: string;
  specialty?: string;
  bio?: string;
  email?: string;
  avatar: string;
  order?: number;
  active?: boolean;
  createdAt?: string;
  updatedAt?: string;
}): AdminProfile & {
  order: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
} {
  const nowIso = new Date().toISOString();
  const fallbackAvatar =
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80';
  return {
    id: clampString(input.id, 128),
    name: clampString(input.name || 'Team Member', 100),
    roleTitle: clampString(input.roleTitle || 'Academic Mentor', 120),
    ...(input.specialty?.trim() ? { specialty: clampString(input.specialty, 120) } : {}),
    ...(input.bio?.trim() ? { bio: clampString(input.bio, 400) } : {}),
    ...(input.email?.trim() ? { email: clampString(input.email, 150) } : {}),
    avatar: clampString(input.avatar || fallbackAvatar, 500000),
    order: Number.isFinite(Number(input.order)) ? Math.max(0, Math.round(Number(input.order))) : 1,
    active: input.active !== undefined ? Boolean(input.active) : true,
    createdAt: clampString(input.createdAt || nowIso, 64),
    updatedAt: clampString(input.updatedAt || nowIso, 64),
  };
}


