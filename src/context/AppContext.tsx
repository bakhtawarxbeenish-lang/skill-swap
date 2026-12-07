import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import {
  onAuthStateChanged,
  User as FirebaseUser,
  sendEmailVerification,
} from 'firebase/auth';
import {
  collection,
  doc,
  onSnapshot,
  setDoc,
  updateDoc,
  deleteDoc,
  getDoc,
  getDocs,
  enableNetwork,
  query,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  updateProfile,
  OperationType,
  handleFirestoreError,
} from '../lib/firebase';
import {
  User,
  AdminProfile,
  Course,
  Category,
  Instructor,
  Order,
  OrderItem,
  Enrollment,
  Coupon,
  BankAccountSetting,
  SiteSettings,
  AuditLog,
  Review,
  CartItem,
  Module,
  Lesson,
  NewsUpdate,
  CustomLink,
  Skill,
  Workshop,
  InstructorProposal,
} from '../types';
import {
  PRIMARY_ADMIN_CREDENTIAL,
  ADMIN_TEAM,
  INITIAL_INSTRUCTORS,
  INITIAL_CATEGORIES,
  INITIAL_COURSES,
  INITIAL_SITE_SETTINGS,
  INITIAL_COUPONS,
  INITIAL_NEWS_UPDATES,
  INITIAL_SKILLS,
  INITIAL_WORKSHOPS,
  INITIAL_PROPOSALS,
} from '../lib/mockData';
import {
  isAuthorizedAdminEmail,
  calculateCartTotals,
  validateCouponEligibility,
  computeCourseProgress,
  sanitizeCoursePayload,
  sanitizeNewsPayload,
  sanitizeTeamMemberPayload,
  sanitizeUserProfilePayload,
  sanitizeSkillPayload,
  sanitizeWorkshopPayload,
  sanitizeProposalPayload,
  sanitizePublicInstructorPayload,
  resolveInstructorsDirectory,
  calculateRevenueSplit,
  isFirestoreOfflineError,
  clampString,
} from '../utils/platformLogic';

function stripUndefined<T>(obj: T): T {
  if (Array.isArray(obj)) {
    return obj.map((item) => stripUndefined(item)) as unknown as T;
  }
  if (obj !== null && typeof obj === 'object') {
    const cleaned: Record<string, unknown> = {};
    Object.entries(obj as Record<string, unknown>).forEach(([key, val]) => {
      if (val !== undefined) {
        cleaned[key] = stripUndefined(val);
      }
    });
    return cleaned as T;
  }
  return obj;
}

interface AppContextType {
  // Theme & Currency
  isDark: boolean;
  toggleDarkMode: () => void;
  currency: 'PKR' | 'USD';
  toggleCurrency: () => void;
  formatPrice: (pkrAmount: number) => string;

  // Auth & Roles
  authReady: boolean;
  currentUser: User | null;
  currentRole: 'visitor' | 'student' | 'instructor' | 'admin';
  loginWithStudentCredentials: (
    email: string,
    pass: string,
    name?: string,
    isSignup?: boolean
  ) => Promise<{ success: boolean; message: string }>;
  loginAsInstructor: (
    email: string,
    pass: string,
    name?: string,
    instructorDetails?: {
      skills?: string[];
      experienceYears?: number;
      teachingSubjects?: string[];
      instructorBio?: string;
    },
    isSignup?: boolean
  ) => Promise<{ success: boolean; message: string }>;
  loginWithGoogle: () => Promise<{ success: boolean; message: string; isAdmin?: boolean }>;
  loginAdminWithCredentials: (
    email: string,
    pass: string
  ) => Promise<{ success: boolean; message: string }>;
  logout: () => Promise<void>;
  updateUserProfile: (updates: Partial<User>) => Promise<void>;
  primaryAdminCredential: typeof PRIMARY_ADMIN_CREDENTIAL;
  adminTeam: AdminProfile[];
  addTeamMember: (member: Omit<AdminProfile, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateTeamMember: (id: string, updates: Partial<AdminProfile>) => Promise<void>;
  deleteTeamMember: (id: string) => Promise<void>;

  // Services: Skills Catalog
  skills: Skill[];
  addSkill: (skill: Omit<Skill, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateSkill: (id: string, updates: Partial<Skill>) => Promise<void>;
  deleteSkill: (id: string) => Promise<void>;

  // Services: Workshops
  workshops: Workshop[];
  addWorkshop: (workshop: Omit<Workshop, 'id' | 'createdAt' | 'updatedAt' | 'registeredCount'>) => Promise<void>;
  updateWorkshop: (id: string, updates: Partial<Workshop>) => Promise<void>;
  deleteWorkshop: (id: string) => Promise<void>;
  registerForWorkshop: (workshop: Workshop) => Promise<{ success: boolean; message: string }>;

  // Instructor Proposals (requires admin approval)
  proposals: InstructorProposal[];
  submitProposal: (
    proposal: Omit<InstructorProposal, 'id' | 'status' | 'createdAt' | 'updatedAt' | 'instructorId' | 'instructorName' | 'instructorEmail'>
  ) => Promise<{ success: boolean; message: string }>;
  adminReviewProposal: (proposalId: string, status: 'approved' | 'rejected', adminNotes?: string) => Promise<void>;
  deleteProposal: (proposalId: string) => Promise<void>;

  // Revenue Sharing (10% to 15%)
  revenueSharePercent: number;
  updateRevenueSharePercent: (percent: number) => Promise<void>;
  calculateSplit: (price: number) => {
    price: number;
    platformSharePercent: number;
    instructorSharePercent: number;
    platformFee: number;
    instructorEarnings: number;
  };

  // Courses & Curriculum
  courses: Course[];
  instructors: Instructor[];
  adminInstructors: Instructor[];
  addInstructor: (instructor: Omit<Instructor, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateInstructor: (id: string, updates: Partial<Instructor>) => Promise<void>;
  deleteInstructor: (id: string) => Promise<void>;
  categories: Category[];
  addCourse: (
    course: Omit<Course, 'id' | 'createdAt' | 'updatedAt' | 'studentsCount' | 'rating' | 'ratingCount'>
  ) => Promise<void>;
  updateCourse: (id: string, updates: Partial<Course>) => Promise<void>;
  deleteCourse: (id: string) => Promise<void>;
  toggleCourseStatus: (id: string) => Promise<void>;
  addModule: (courseId: string, title: string) => Promise<void>;
  updateModule: (courseId: string, moduleId: string, title: string) => Promise<void>;
  deleteModule: (courseId: string, moduleId: string) => Promise<void>;
  addLesson: (
    courseId: string,
    moduleId: string,
    lesson: Omit<Lesson, 'id' | 'order'>
  ) => Promise<void>;
  updateLesson: (
    courseId: string,
    moduleId: string,
    lessonId: string,
    updates: Partial<Lesson>
  ) => Promise<void>;
  deleteLesson: (courseId: string, moduleId: string, lessonId: string) => Promise<void>;

  // Cart & Checkout
  cart: CartItem[];
  addToCart: (course: Course) => void;
  removeFromCart: (courseId: string) => void;
  clearCart: () => void;
  appliedCoupon: Coupon | null;
  applyCoupon: (code: string) => { success: boolean; message: string };
  removeCoupon: () => void;
  cartSubtotal: number;
  cartDiscount: number;
  cartTotal: number;

  // Orders
  orders: Order[];
  createOrder: (
    paymentMethod: string,
    contactOverride?: { name?: string; email?: string; phone?: string }
  ) => Promise<Order | null>;
  submitPaymentProof: (
    orderId: string,
    proofUrl: string,
    transactionId: string
  ) => Promise<void>;
  adminApproveOrder: (orderId: string) => Promise<void>;
  adminRejectOrder: (orderId: string, reason: string) => Promise<void>;
  adminRefundOrder: (orderId: string) => Promise<void>;

  // Enrollments & Learning
  enrollments: Enrollment[];
  isEnrolled: (courseId: string) => boolean;
  getEnrollment: (courseId: string) => Enrollment | undefined;
  markLessonComplete: (courseId: string, lessonId: string) => Promise<void>;

  // Wishlist
  wishlist: string[];
  toggleWishlist: (courseId: string) => void;

  // Bank, Footer, Custom Links & Site Settings
  siteSettings: SiteSettings;
  updateSiteSettings: (settings: Partial<SiteSettings>) => Promise<void>;
  updateBankAccount: (account: BankAccountSetting) => Promise<void>;
  addBankAccount: (account: Omit<BankAccountSetting, 'id'>) => Promise<void>;
  deleteBankAccount: (id: string) => Promise<void>;
  addCustomLink: (link: Omit<CustomLink, 'id'>) => Promise<void>;
  updateCustomLink: (link: CustomLink) => Promise<void>;
  deleteCustomLink: (id: string) => Promise<void>;

  // Latest News Updates (Top of Customer Panel)
  newsUpdates: NewsUpdate[];
  addNewsUpdate: (news: Omit<NewsUpdate, 'id' | 'createdAt' | 'createdBy'>) => Promise<void>;
  updateNewsUpdate: (id: string, updates: Partial<NewsUpdate>) => Promise<void>;
  toggleNewsActive: (id: string) => Promise<void>;
  deleteNewsUpdate: (id: string) => Promise<void>;

  // Audit Logs
  auditLogs: AuditLog[];
  logAdminAction: (action: string, target: string, details?: string) => Promise<void>;

  // Coupons
  coupons: Coupon[];
  addCoupon: (coupon: Omit<Coupon, 'id' | 'usedCount'>) => Promise<void>;
  toggleCouponActive: (id: string) => Promise<void>;
  deleteCoupon: (id: string) => Promise<void>;

  // Reviews
  reviews: Review[];
  addReview: (courseId: string, rating: number, comment: string) => Promise<void>;
  toggleApproveReview: (id: string) => Promise<void>;
  deleteReview: (id: string) => Promise<void>;

  // Customers, Instructors & Manual Access Control
  studentsList: User[];
  toggleBlockStudent: (uid: string) => Promise<void>;
  adminApproveInstructor: (uid: string, approved: boolean) => Promise<void>;
  adminGrantCourseAccess: (userId: string, courseId: string) => Promise<void>;
  adminRevokeEnrollment: (enrollmentId: string) => Promise<void>;
  resetToFreshHandoverState: () => Promise<void>;

  // Notification Toast Helper
  toast: { message: string; type: 'success' | 'error' | 'info' } | null;
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
}

const AppContext = createContext<AppContextType | null>(null);

const STORAGE_PREFIX = 'skillswap_app_';

function getStored<T>(key: string, defaultValue: T): T {
  try {
    const item = localStorage.getItem(STORAGE_PREFIX + key);
    return item ? JSON.parse(item) : defaultValue;
  } catch {
    return defaultValue;
  }
}

function setStored<T>(key: string, value: T): void {
  try {
    localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
  } catch (err) {
    console.error('Failed to store local preference:', err);
  }
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Theme state with guaranteed documentElement synchronization
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_PREFIX + 'dark_mode');
      if (saved !== null) return JSON.parse(saved);
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem(STORAGE_PREFIX + 'dark_mode', JSON.stringify(isDark));
  }, [isDark]);

  const toggleDarkMode = () => {
    setIsDark((prev) => {
      const next = !prev;
      const root = document.documentElement;
      if (next) {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
      return next;
    });
  };

  // Currency (PKR / USD)
  const [currency, setCurrency] = useState<'PKR' | 'USD'>(() => getStored('currency', 'PKR'));
  const toggleCurrency = () => {
    setCurrency((prev) => {
      const next = prev === 'PKR' ? 'USD' : 'PKR';
      setStored('currency', next);
      return next;
    });
  };

  const formatPrice = (pkrAmount: number): string => {
    if (currency === 'USD') {
      const usdAmount = Math.round(pkrAmount / 278);
      return `$${usdAmount.toLocaleString()}`;
    }
    return `Rs. ${pkrAmount.toLocaleString()}`;
  };

  // Toast
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const showToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((curr) => (curr?.message === message ? null : curr));
    }, 4500);
  }, []);

  // Firebase Auth & Current User State (ZERO demo auto-login!)
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  const isAdminVerified = Boolean(
    firebaseUser &&
      !firebaseUser.isAnonymous &&
      isAuthorizedAdminEmail(firebaseUser.email)
  );

  const currentRole: 'visitor' | 'student' | 'instructor' | 'admin' = currentUser
    ? currentUser.role === 'admin' && isAdminVerified
      ? 'admin'
      : currentUser.role === 'instructor'
      ? 'instructor'
      : 'student'
    : 'visitor';

  // Data Collections (Backed by Real-Time Cloud Firestore)
  const [courses, setCourses] = useState<Course[]>(INITIAL_COURSES);
  const [skills, setSkills] = useState<Skill[]>(INITIAL_SKILLS);
  const [workshops, setWorkshops] = useState<Workshop[]>(INITIAL_WORKSHOPS);
  const [proposals, setProposals] = useState<InstructorProposal[]>(INITIAL_PROPOSALS);
  const [publicInstructorsDocs, setPublicInstructorsDocs] = useState<Instructor[]>([]);
  const [categories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [orders, setOrders] = useState<Order[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>(INITIAL_COUPONS);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(INITIAL_SITE_SETTINGS);
  const [newsUpdates, setNewsUpdates] = useState<NewsUpdate[]>(INITIAL_NEWS_UPDATES);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [studentsList, setStudentsList] = useState<User[]>([]);
  const [teamMembers, setTeamMembers] = useState<AdminProfile[]>(ADMIN_TEAM);

  const instructors = useMemo(
    () =>
      resolveInstructorsDirectory({
        initialInstructors: INITIAL_INSTRUCTORS,
        firestoreDocs: publicInstructorsDocs,
        instructorsSeeded: Boolean(siteSettings.instructorsSeeded),
        includeUnapproved: false,
      }),
    [publicInstructorsDocs, siteSettings.instructorsSeeded]
  );

  const adminInstructors = useMemo(
    () =>
      resolveInstructorsDirectory({
        initialInstructors: INITIAL_INSTRUCTORS,
        firestoreDocs: publicInstructorsDocs,
        instructorsSeeded: Boolean(siteSettings.instructorsSeeded),
        includeUnapproved: true,
      }),
    [publicInstructorsDocs, siteSettings.instructorsSeeded]
  );

  // Local Cart & Wishlist (client shopping state)
  const [wishlist, setWishlist] = useState<string[]>(() => getStored('wishlist', []));
  const [cart, setCart] = useState<CartItem[]>(() => getStored('cart', []));
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);

  useEffect(() => setStored('wishlist', wishlist), [wishlist]);
  useEffect(() => setStored('cart', cart), [cart]);

  // Seed initial Firestore catalog/settings ONLY once when database is brand new and admin signs in
  const seedDatabaseIfEmpty = useCallback(async () => {
    const firestore = db;
    if (!firestore || !auth?.currentUser) return;
    if (!isAuthorizedAdminEmail(auth.currentUser.email)) return;

    try {
      const settingsRef = doc(firestore, 'siteSettings', 'main');
      const settingsSnap = await getDoc(settingsRef);
      if (settingsSnap.exists()) {
        const settingsData = settingsSnap.data() as SiteSettings;
        if (!settingsData.instructorsSeeded) {
          const pubInstSnap = await getDocs(collection(firestore, 'publicInstructors'));
          const migrateBatch = writeBatch(firestore);
          if (pubInstSnap.empty) {
            INITIAL_INSTRUCTORS.forEach((inst) => {
              migrateBatch.set(
                doc(firestore, 'publicInstructors', inst.id),
                stripUndefined(sanitizePublicInstructorPayload(inst))
              );
            });
          }
          migrateBatch.set(settingsRef, { instructorsSeeded: true }, { merge: true });
          await migrateBatch.commit();
        }
        return;
      }

      const batch = writeBatch(firestore);
      batch.set(settingsRef, stripUndefined(INITIAL_SITE_SETTINGS));
      INITIAL_COURSES.forEach((course) => {
        batch.set(doc(firestore, 'courses', course.id), stripUndefined(sanitizeCoursePayload(course)));
      });
      INITIAL_NEWS_UPDATES.forEach((news) => {
        batch.set(doc(firestore, 'news', news.id), stripUndefined(sanitizeNewsPayload(news)));
      });
      INITIAL_COUPONS.forEach((coupon) => {
        batch.set(doc(firestore, 'coupons', coupon.id), stripUndefined(coupon));
      });
      ADMIN_TEAM.forEach((member) => {
        batch.set(doc(firestore, 'team', member.id), stripUndefined(sanitizeTeamMemberPayload(member)));
      });
      INITIAL_SKILLS.forEach((skill) => {
        batch.set(doc(firestore, 'skills', skill.id), stripUndefined(sanitizeSkillPayload(skill)));
      });
      INITIAL_WORKSHOPS.forEach((ws) => {
        batch.set(doc(firestore, 'workshops', ws.id), stripUndefined(sanitizeWorkshopPayload(ws)));
      });
      INITIAL_PROPOSALS.forEach((prop) => {
        batch.set(doc(firestore, 'proposals', prop.id), stripUndefined(sanitizeProposalPayload(prop)));
      });
      INITIAL_INSTRUCTORS.forEach((inst) => {
        batch.set(
          doc(firestore, 'publicInstructors', inst.id),
          stripUndefined(sanitizePublicInstructorPayload(inst))
        );
      });
      await batch.commit();
    } catch (err) {
      console.warn('Initial Firestore seed check skipped or handled:', err);
    }
  }, []);

  const buildFallbackUserProfile = useCallback((fbUser: FirebaseUser): User => {
    const email = (fbUser.email || '').trim().toLowerCase();
    const isAdminAccount = !fbUser.isAnonymous && isAuthorizedAdminEmail(email);
    const nowIso = new Date().toISOString();
    const defaultAvatar =
      fbUser.photoURL ||
      (isAdminAccount
        ? PRIMARY_ADMIN_CREDENTIAL.avatar
        : 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80');

    return sanitizeUserProfilePayload({
      uid: fbUser.uid,
      name:
        fbUser.displayName ||
        (isAdminAccount ? PRIMARY_ADMIN_CREDENTIAL.name : email.split('@')[0]) ||
        'SkillSwap Learner',
      email,
      phone: fbUser.phoneNumber || '',
      photoURL: defaultAvatar,
      role: isAdminAccount ? 'admin' : 'student',
      city: '',
      country: 'Pakistan',
      blocked: false,
      createdAt: nowIso,
      lastLogin: nowIso,
      bio: isAdminAccount ? 'SkillSwap Master Administrator' : 'SkillSwap Learner',
    });
  }, []);

  // Upsert Firebase user profile document on sign-in
  const syncUserProfileOnAuth = useCallback(async (fbUser: FirebaseUser): Promise<User> => {
    const email = (fbUser.email || '').trim().toLowerCase();
    const isAdminAccount = !fbUser.isAnonymous && isAuthorizedAdminEmail(email);
    const nowIso = new Date().toISOString();
    const defaultAvatar =
      fbUser.photoURL ||
      (isAdminAccount
        ? PRIMARY_ADMIN_CREDENTIAL.avatar
        : 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80');

    if (!db) {
      return buildFallbackUserProfile(fbUser);
    }

    const userRef = doc(db, 'users', fbUser.uid);
    let existingSnap;
    try {
      existingSnap = await getDoc(userRef);
    } catch (getErr) {
      if (isFirestoreOfflineError(getErr)) {
        try {
          await enableNetwork(db);
          existingSnap = await getDoc(userRef);
        } catch (retryErr) {
          handleFirestoreError(retryErr, OperationType.GET, `users/${fbUser.uid}`);
        }
      } else {
        handleFirestoreError(getErr, OperationType.GET, `users/${fbUser.uid}`);
      }
    }

    try {
      if (existingSnap && existingSnap.exists()) {
        const existingData = existingSnap.data() as User;
        const resolvedRole = isAdminAccount
          ? 'admin'
          : existingData.role === 'instructor'
          ? 'instructor'
          : 'student';
        const merged: User = sanitizeUserProfilePayload({
          ...existingData,
          uid: fbUser.uid,
          email: email || existingData.email,
          name: existingData.name || fbUser.displayName || email.split('@')[0] || 'SkillSwap Learner',
          photoURL: existingData.photoURL || defaultAvatar,
          role: resolvedRole,
          createdAt: existingData.createdAt || nowIso,
          lastLogin: nowIso,
        });
        await setDoc(userRef, stripUndefined(merged), { merge: true });
        return merged;
      } else {
        const freshUser = buildFallbackUserProfile(fbUser);
        await setDoc(userRef, stripUndefined(freshUser));
        return freshUser;
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${fbUser.uid}`);
    }
  }, [buildFallbackUserProfile]);

  // Auth State Listener
  useEffect(() => {
    if (!auth) {
      setAuthReady(true);
      return;
    }

    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      if (fbUser) {
        try {
          const profile = await syncUserProfileOnAuth(fbUser);
          setCurrentUser(profile);
          if (isAuthorizedAdminEmail(fbUser.email)) {
            void seedDatabaseIfEmpty();
          }
        } catch (err) {
          console.error('Failed to sync user profile:', err);
          if (isFirestoreOfflineError(err)) {
            setCurrentUser(buildFallbackUserProfile(fbUser));
          }
        }
      } else {
        setCurrentUser(null);
        setOrders([]);
        setEnrollments([]);
        setStudentsList([]);
        setAuditLogs([]);
      }
      setAuthReady(true);
    });

    return () => unsub();
  }, [syncUserProfileOnAuth, seedDatabaseIfEmpty, buildFallbackUserProfile]);

  // Real-time Public Catalog, SiteSettings, News & Approved Reviews Listeners
  useEffect(() => {
    if (!db) return;

    // 1. Site Settings (main document)
    const settingsUnsub = onSnapshot(
      doc(db, 'siteSettings', 'main'),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as SiteSettings;
          setSiteSettings({
            ...INITIAL_SITE_SETTINGS,
            ...data,
            bankAccounts: data.bankAccounts || INITIAL_SITE_SETTINGS.bankAccounts,
            customLinks: data.customLinks || INITIAL_SITE_SETTINGS.customLinks,
          });
        }
      },
      (error) => {
        console.warn('SiteSettings listener fallback:', error.message);
      }
    );

    // 2. Courses (all if verified admin, published-only if visitor/student)
    const coursesQuery = isAdminVerified
      ? collection(db, 'courses')
      : query(collection(db, 'courses'), where('status', '==', 'published'));

    const coursesUnsub = onSnapshot(
      coursesQuery,
      (snap) => {
        if (!snap.empty) {
          const loaded = snap.docs.map((d) => ({ ...(d.data() as Course), id: d.id }));
          loaded.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
          setCourses(loaded);
        } else if (isAdminVerified) {
          setCourses([]);
        } else {
          setCourses(INITIAL_COURSES);
        }
      },
      (error) => {
        console.warn('Courses listener notice:', error.message);
      }
    );

    // 3. Latest News Updates (all if verified admin, active-only if visitor/student)
    const newsQuery = isAdminVerified
      ? collection(db, 'news')
      : query(collection(db, 'news'), where('active', '==', true));

    const newsUnsub = onSnapshot(
      newsQuery,
      (snap) => {
        const loaded = snap.docs.map((d) => ({ ...(d.data() as NewsUpdate), id: d.id }));
        loaded.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
        setNewsUpdates(loaded.length > 0 ? loaded : isAdminVerified ? [] : INITIAL_NEWS_UPDATES);
      },
      (error) => {
        console.warn('News listener notice:', error.message);
      }
    );

    // 4. Reviews
    const reviewsQuery = isAdminVerified
      ? collection(db, 'reviews')
      : query(collection(db, 'reviews'), where('approved', '==', true));

    const reviewsUnsub = onSnapshot(
      reviewsQuery,
      (snap) => {
        const loaded = snap.docs.map((d) => ({ ...(d.data() as Review), id: d.id }));
        loaded.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
        setReviews(loaded);
      },
      (error) => {
        console.warn('Reviews listener notice:', error.message);
      }
    );

    // 5. Core Team Behind SkillSwap
    const teamQuery = isAdminVerified
      ? collection(db, 'team')
      : query(collection(db, 'team'), where('active', '==', true));

    const teamUnsub = onSnapshot(
      teamQuery,
      (snap) => {
        const loaded = snap.docs.map((d) => ({ ...(d.data() as AdminProfile), id: d.id }));
        loaded.sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
        setTeamMembers(loaded.length > 0 ? loaded : isAdminVerified ? [] : ADMIN_TEAM);
      },
      (error) => {
        console.warn('Team listener notice:', error.message);
      }
    );

    // 6. Skills Catalog
    const skillsQuery = isAdminVerified
      ? collection(db, 'skills')
      : query(collection(db, 'skills'), where('status', '==', 'active'));

    const skillsUnsub = onSnapshot(
      skillsQuery,
      (snap) => {
        if (!snap.empty) {
          const loaded = snap.docs.map((d) => ({ ...(d.data() as Skill), id: d.id }));
          loaded.sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
          setSkills(loaded);
        } else if (isAdminVerified) {
          setSkills([]);
        } else {
          setSkills(INITIAL_SKILLS);
        }
      },
      (error) => {
        console.warn('Skills listener notice:', error.message);
      }
    );

    // 7. Workshops
    const workshopsQuery = isAdminVerified
      ? collection(db, 'workshops')
      : query(collection(db, 'workshops'), where('status', 'in', ['upcoming', 'completed']));

    const workshopsUnsub = onSnapshot(
      workshopsQuery,
      (snap) => {
        if (!snap.empty) {
          const loaded = snap.docs.map((d) => ({ ...(d.data() as Workshop), id: d.id }));
          loaded.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
          setWorkshops(loaded);
        } else if (isAdminVerified) {
          setWorkshops([]);
        } else {
          setWorkshops(INITIAL_WORKSHOPS);
        }
      },
      (error) => {
        console.warn('Workshops listener notice:', error.message);
      }
    );

    // 8. Public Approved Instructors Directory
    const pubInstQuery = isAdminVerified
      ? collection(db, 'publicInstructors')
      : query(collection(db, 'publicInstructors'), where('approved', '==', true));

    const pubInstUnsub = onSnapshot(
      pubInstQuery,
      (snap) => {
        const loaded = snap.docs.map((d) => ({ ...(d.data() as Instructor), id: d.id }));
        setPublicInstructorsDocs(loaded);
      },
      (error) => {
        console.warn('Public instructors listener notice:', error.message);
      }
    );

    return () => {
      settingsUnsub();
      coursesUnsub();
      newsUnsub();
      reviewsUnsub();
      teamUnsub();
      skillsUnsub();
      workshopsUnsub();
      pubInstUnsub();
    };
  }, [isAdminVerified]);

  // Authenticated User & Admin Real-time Listeners
  useEffect(() => {
    if (!db || !authReady || !firebaseUser) return;

    const uid = firebaseUser.uid;

    // 1. Own User Profile real-time sync
    const profileUnsub = onSnapshot(
      doc(db, 'users', uid),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as User;
          const resolvedRole = isAdminVerified
            ? 'admin'
            : data.role === 'instructor'
            ? 'instructor'
            : 'student';
          setCurrentUser({
            ...data,
            role: resolvedRole,
          });
        }
      },
      (error) => handleFirestoreError(error, OperationType.GET, `users/${uid}`)
    );

    // 2. Coupons
    const couponsQuery = isAdminVerified
      ? collection(db, 'coupons')
      : query(collection(db, 'coupons'), where('active', '==', true));
    const couponsUnsub = onSnapshot(
      couponsQuery,
      (snap) => {
        if (!snap.empty || isAdminVerified) {
          setCoupons(snap.docs.map((d) => ({ ...(d.data() as Coupon), id: d.id })));
        }
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'coupons')
    );

    // 3. Orders
    const ordersQuery = isAdminVerified
      ? collection(db, 'orders')
      : query(collection(db, 'orders'), where('userId', '==', uid));
    const ordersUnsub = onSnapshot(
      ordersQuery,
      (snap) => {
        const loaded = snap.docs.map((d) => ({ ...(d.data() as Order), id: d.id }));
        loaded.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
        setOrders(loaded);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'orders')
    );

    // 4. Enrollments
    const enrollmentsQuery = isAdminVerified
      ? collection(db, 'enrollments')
      : query(collection(db, 'enrollments'), where('userId', '==', uid));
    const enrollmentsUnsub = onSnapshot(
      enrollmentsQuery,
      (snap) => {
        setEnrollments(snap.docs.map((d) => ({ ...(d.data() as Enrollment), id: d.id })));
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'enrollments')
    );

    // 5. Proposals (All if admin, own if instructor)
    const proposalsQuery = isAdminVerified
      ? collection(db, 'proposals')
      : query(collection(db, 'proposals'), where('instructorId', '==', uid));
    const proposalsUnsub = onSnapshot(
      proposalsQuery,
      (snap) => {
        const loaded = snap.docs.map((d) => ({ ...(d.data() as InstructorProposal), id: d.id }));
        loaded.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
        setProposals(loaded);
      },
      (error) => console.warn('Proposals listener notice:', error.message)
    );

    // 6. Admin-only Collections (Students List + Audit Logs)
    let usersUnsub = () => {};
    let auditUnsub = () => {};

    if (isAdminVerified) {
      usersUnsub = onSnapshot(
        collection(db, 'users'),
        (snap) => {
          const list = snap.docs.map((d) => ({ ...(d.data() as User), id: d.id } as User));
          setStudentsList(list.filter((u) => u.role !== 'admin'));
        },
        (error) => handleFirestoreError(error, OperationType.LIST, 'users')
      );

      auditUnsub = onSnapshot(
        collection(db, 'auditLogs'),
        (snap) => {
          const loaded = snap.docs.map((d) => ({ ...(d.data() as AuditLog), id: d.id }));
          loaded.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
          setAuditLogs(loaded);
        },
        (error) => handleFirestoreError(error, OperationType.LIST, 'auditLogs')
      );
    }

    return () => {
      profileUnsub();
      couponsUnsub();
      ordersUnsub();
      enrollmentsUnsub();
      proposalsUnsub();
      usersUnsub();
      auditUnsub();
    };
  }, [authReady, firebaseUser, isAdminVerified]);

  // Auth Actions
  const formatFirebaseAuthError = (err: unknown): string => {
    const code = (err as { code?: string })?.code || '';
    if (code === 'auth/operation-not-allowed') {
      return 'Email/Password sign-in is not enabled in Firebase Console. Please use "Continue with Google" or enable Email/Password under Authentication → Sign-in method.';
    }
    if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
      return 'Invalid email or password. Please verify your credentials or continue with Google.';
    }
    if (code === 'auth/email-already-in-use') {
      return 'An account with this email already exists. Please switch to Sign In.';
    }
    if (code === 'auth/weak-password') {
      return 'Password must be at least 6 characters long.';
    }
    if (code === 'auth/popup-closed-by-user') {
      return 'Google sign-in popup was closed before completing.';
    }
    return err instanceof Error ? err.message : 'Authentication failed.';
  };

  const loginWithStudentCredentials = async (
    email: string,
    pass: string,
    name?: string,
    isSignup?: boolean
  ): Promise<{ success: boolean; message: string }> => {
    if (!auth) {
      return { success: false, message: 'Firebase Authentication is not configured.' };
    }
    const cleanEmail = email.trim().toLowerCase();
    try {
      if (isSignup) {
        const cred = await createUserWithEmailAndPassword(auth, cleanEmail, pass);
        if (name?.trim()) {
          await updateProfile(cred.user, { displayName: name.trim() });
        }
        await syncUserProfileOnAuth(cred.user);
        showToast(`Account created! Welcome to SkillSwap, ${name || cleanEmail}`, 'success');
        return { success: true, message: 'Account created successfully.' };
      } else {
        const cred = await signInWithEmailAndPassword(auth, cleanEmail, pass);
        await syncUserProfileOnAuth(cred.user);
        showToast(`Signed in as ${cred.user.displayName || cleanEmail}`, 'success');
        return { success: true, message: 'Signed in successfully.' };
      }
    } catch (err) {
      const msg = formatFirebaseAuthError(err);
      showToast(msg, 'error');
      return { success: false, message: msg };
    }
  };

  const loginAsInstructor = async (
    email: string,
    pass: string,
    name?: string,
    instructorDetails?: {
      skills?: string[];
      experienceYears?: number;
      teachingSubjects?: string[];
      instructorBio?: string;
    },
    isSignup = false
  ): Promise<{ success: boolean; message: string }> => {
    if (!auth) {
      return { success: false, message: 'Firebase Authentication is not configured.' };
    }
    const cleanEmail = email.trim().toLowerCase();
    try {
      if (isSignup) {
        const cred = await createUserWithEmailAndPassword(auth, cleanEmail, pass);
        const displayName = name?.trim() || cleanEmail.split('@')[0] || 'Instructor';
        await updateProfile(cred.user, { displayName });
        try {
          await sendEmailVerification(cred.user);
        } catch {
          // non-blocking
        }
        const nowIso = new Date().toISOString();
        const profile: User = sanitizeUserProfilePayload({
          uid: cred.user.uid,
          email: cleanEmail,
          name: displayName,
          phone: cred.user.phoneNumber || '',
          photoURL: cred.user.photoURL || '',
          role: 'instructor',
          skills: instructorDetails?.skills || [],
          experienceYears: instructorDetails?.experienceYears || 1,
          teachingSubjects: instructorDetails?.teachingSubjects || [],
          instructorBio: instructorDetails?.instructorBio || '',
          approvedInstructor: false,
          country: 'Pakistan',
          createdAt: nowIso,
          lastLogin: nowIso,
        });
        if (db) {
          await setDoc(doc(db, 'users', cred.user.uid), stripUndefined(profile));
        }
        setCurrentUser(profile);
        showToast(`Instructor account registered! Welcome to SkillSwap, ${displayName}!`, 'success');
        return { success: true, message: 'Instructor account registered successfully.' };
      } else {
        const cred = await signInWithEmailAndPassword(auth, cleanEmail, pass);
        if (db) {
          const userRef = doc(db, 'users', cred.user.uid);
          const snap = await getDoc(userRef);
          if (snap.exists()) {
            const u = snap.data() as User;
            if (u.role !== 'instructor' && !isAuthorizedAdminEmail(cleanEmail)) {
              const updated = sanitizeUserProfilePayload({
                ...u,
                role: 'instructor',
                lastLogin: new Date().toISOString(),
              });
              await setDoc(userRef, stripUndefined(updated), { merge: true });
              setCurrentUser(updated);
            } else {
              setCurrentUser(u);
            }
          }
        }
        showToast(`Signed into Instructor Studio as ${cred.user.displayName || cleanEmail}`, 'success');
        return { success: true, message: 'Signed in as instructor.' };
      }
    } catch (err) {
      const msg = formatFirebaseAuthError(err);
      showToast(msg, 'error');
      return { success: false, message: msg };
    }
  };

  const loginWithGoogle = async (): Promise<{
    success: boolean;
    message: string;
    isAdmin?: boolean;
  }> => {
    if (!auth) {
      showToast('Firebase Auth is not initialized.', 'error');
      return { success: false, message: 'Firebase Auth is not initialized.' };
    }
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const profile = await syncUserProfileOnAuth(cred.user);
      const adminOk = isAuthorizedAdminEmail(cred.user.email);
      showToast(
        adminOk
          ? `Authenticated as SkillSwap Administrator (${cred.user.email})`
          : `Welcome to SkillSwap, ${profile.name}!`,
        'success'
      );
      return { success: true, message: 'Google authentication successful.', isAdmin: adminOk };
    } catch (err) {
      const msg = formatFirebaseAuthError(err);
      showToast(msg, 'error');
      return { success: false, message: msg };
    }
  };

  const loginAdminWithCredentials = async (
    email: string,
    pass: string
  ): Promise<{ success: boolean; message: string }> => {
    if (!auth) {
      return { success: false, message: 'Firebase Authentication is not configured.' };
    }
    const cleanEmail = email.trim().toLowerCase();
    if (!isAuthorizedAdminEmail(cleanEmail)) {
      return {
        success: false,
        message: 'Access denied. Only authorized administrator accounts may open the Admin Control Center.',
      };
    }

    try {
      let cred;
      try {
        cred = await signInWithEmailAndPassword(auth, cleanEmail, pass);
      } catch (signInErr: any) {
        // If account doesn't exist yet in Firebase Auth, create it automatically so the admin can log in instantly!
        try {
          cred = await createUserWithEmailAndPassword(auth, cleanEmail, pass);
          if (cred.user) {
            await updateProfile(cred.user, { displayName: 'SkillSwap Chief Administrator' });
          }
        } catch (createErr: any) {
          if (createErr?.code === 'auth/email-already-in-use') {
            return {
              success: false,
              message: 'Incorrect security password. Please re-enter your administrator password and try again.',
            };
          }
          const msg = formatFirebaseAuthError(signInErr || createErr);
          return { success: false, message: msg };
        }
      }

      // Ensure user profile doc is synced and admin role is set
      await syncUserProfileOnAuth(cred.user);
      showToast(`Authenticated as SkillSwap Administrator (${cleanEmail})`, 'success');
      return { success: true, message: 'Authentication successful.' };
    } catch (err) {
      const msg = formatFirebaseAuthError(err);
      return { success: false, message: msg };
    }
  };

  const logout = async () => {
    if (auth) {
      await signOut(auth);
    }
    setCurrentUser(null);
    showToast('Signed Out of SkillSwap', 'info');
  };

  const updateUserProfile = async (updates: Partial<User>) => {
    if (!currentUser || !db) return;
    const allowed: Partial<User> = {
      ...(updates.name !== undefined ? { name: clampString(updates.name, 100) } : {}),
      ...(updates.phone !== undefined ? { phone: clampString(updates.phone, 30) } : {}),
      ...(updates.photoURL !== undefined ? { photoURL: clampString(updates.photoURL, 500) } : {}),
      ...(updates.city !== undefined ? { city: clampString(updates.city, 100) } : {}),
      ...(updates.country !== undefined ? { country: clampString(updates.country, 100) } : {}),
      ...(updates.bio !== undefined ? { bio: clampString(updates.bio, 500) } : {}),
      ...(updates.role === 'instructor' && currentUser.role === 'student' ? { role: 'instructor' } : {}),
      ...(updates.skills !== undefined ? { skills: updates.skills.slice(0, 20).map((s) => clampString(s, 60)).filter(Boolean) } : {}),
      ...(updates.experienceYears !== undefined ? { experienceYears: Math.max(0, Number(updates.experienceYears) || 0) } : {}),
      ...(updates.teachingSubjects !== undefined
        ? { teachingSubjects: updates.teachingSubjects.slice(0, 15).map((s) => clampString(s, 60)).filter(Boolean) }
        : {}),
      ...(updates.instructorBio !== undefined ? { instructorBio: clampString(updates.instructorBio, 800) } : {}),
      lastLogin: new Date().toISOString(),
    };
    try {
      await updateDoc(doc(db, 'users', currentUser.uid), stripUndefined(allowed));
      if (currentUser.role === 'instructor' && currentUser.approvedInstructor) {
        const publicUpdates: Record<string, unknown> = {
          ...(allowed.name ? { name: allowed.name } : {}),
          ...(updates.instructorBio !== undefined
            ? { bio: clampString(updates.instructorBio, 800) }
            : updates.bio !== undefined
            ? { bio: clampString(updates.bio, 800) }
            : {}),
          ...(allowed.skills !== undefined ? { skills: allowed.skills } : {}),
          ...(allowed.teachingSubjects !== undefined
            ? { teachingSubjects: allowed.teachingSubjects }
            : {}),
          ...(allowed.experienceYears !== undefined
            ? { experienceYears: allowed.experienceYears }
            : {}),
          updatedAt: new Date().toISOString(),
        };
        try {
          await updateDoc(doc(db, 'publicInstructors', currentUser.uid), stripUndefined(publicUpdates));
        } catch {
          // Public card may not exist yet before admin approval
        }
      }
      showToast('Profile updated successfully!', 'success');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${currentUser.uid}`);
    }
  };

  // Audit Log helper
  const logAdminAction = async (action: string, target: string, details?: string) => {
    if (!db || !isAdminVerified) return;
    const id = `audit_${Date.now()}`;
    const newLog: AuditLog = {
      id,
      adminName: clampString(currentUser?.name || PRIMARY_ADMIN_CREDENTIAL.name, 100),
      adminEmail: clampString(currentUser?.email || PRIMARY_ADMIN_CREDENTIAL.email, 150),
      action: clampString(action, 120),
      target: clampString(target, 200),
      ...(details ? { details: clampString(details, 500) } : {}),
      createdAt: new Date().toISOString(),
    };
    try {
      await setDoc(doc(db, 'auditLogs', id), stripUndefined(newLog));
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `auditLogs/${id}`);
    }
  };

  // Course CRUD
  const addCourse = async (
    data: Omit<Course, 'id' | 'createdAt' | 'updatedAt' | 'studentsCount' | 'rating' | 'ratingCount'>
  ) => {
    if (!db) return;
    const id = `course_${Date.now()}`;
    const newCourse = sanitizeCoursePayload({
      ...data,
      id,
      studentsCount: 0,
      rating: 5.0,
      ratingCount: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    try {
      await setDoc(doc(db, 'courses', id), stripUndefined(newCourse));
      await logAdminAction('Course Created', newCourse.title, `Price: Rs. ${newCourse.price}`);
      showToast(`Masterclass "${newCourse.title}" saved to database!`, 'success');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `courses/${id}`);
    }
  };

  const updateCourse = async (id: string, updates: Partial<Course>) => {
    if (!db) return;
    const existing = courses.find((c) => c.id === id);
    if (!existing) return;
    const merged = sanitizeCoursePayload({
      ...existing,
      ...updates,
      updatedAt: new Date().toISOString(),
    });
    try {
      await setDoc(doc(db, 'courses', id), stripUndefined(merged));
      await logAdminAction('Course Updated', merged.title, `Fields: ${Object.keys(updates).join(', ')}`);
      showToast('Course updated in real time!', 'success');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `courses/${id}`);
    }
  };

  const deleteCourse = async (id: string) => {
    if (!db) return;
    const course = courses.find((c) => c.id === id);
    try {
      await deleteDoc(doc(db, 'courses', id));
      if (course) {
        await logAdminAction('Course Deleted', course.title);
      }
      showToast('Course deleted from catalog.', 'info');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `courses/${id}`);
    }
  };

  const toggleCourseStatus = async (id: string) => {
    const course = courses.find((c) => c.id === id);
    if (!course) return;
    const newStatus = course.status === 'published' ? 'draft' : 'published';
    await updateCourse(id, { status: newStatus });
  };

  // Curriculum
  const addModule = async (courseId: string, title: string) => {
    const course = courses.find((c) => c.id === courseId);
    if (!course) return;
    const newModule: Module = {
      id: `mod_${Date.now()}`,
      title: clampString(title, 150),
      order: (course.modules?.length || 0) + 1,
      lessons: [],
    };
    const updatedModules = [...(course.modules || []), newModule];
    await updateCourse(courseId, {
      modules: updatedModules,
      modulesCount: updatedModules.length,
    });
  };

  const updateModule = async (courseId: string, moduleId: string, title: string) => {
    const course = courses.find((c) => c.id === courseId);
    if (!course) return;
    const updatedModules = course.modules.map((m) =>
      m.id === moduleId ? { ...m, title: clampString(title, 150) } : m
    );
    await updateCourse(courseId, { modules: updatedModules });
  };

  const deleteModule = async (courseId: string, moduleId: string) => {
    const course = courses.find((c) => c.id === courseId);
    if (!course) return;
    const updatedModules = course.modules.filter((m) => m.id !== moduleId);
    const totalLessons = updatedModules.reduce((acc, m) => acc + (m.lessons?.length || 0), 0);
    await updateCourse(courseId, {
      modules: updatedModules,
      modulesCount: updatedModules.length,
      lessonsCount: totalLessons,
    });
  };

  const addLesson = async (
    courseId: string,
    moduleId: string,
    lessonData: Omit<Lesson, 'id' | 'order'>
  ) => {
    const course = courses.find((c) => c.id === courseId);
    if (!course) return;
    const updatedModules = course.modules.map((m) => {
      if (m.id === moduleId) {
        const newLesson: Lesson = {
          ...lessonData,
          id: `les_${Date.now()}`,
          order: (m.lessons?.length || 0) + 1,
        };
        return { ...m, lessons: [...m.lessons, newLesson] };
      }
      return m;
    });
    const totalLessons = updatedModules.reduce((acc, m) => acc + (m.lessons?.length || 0), 0);
    await updateCourse(courseId, { modules: updatedModules, lessonsCount: totalLessons });
  };

  const updateLesson = async (
    courseId: string,
    moduleId: string,
    lessonId: string,
    updates: Partial<Lesson>
  ) => {
    const course = courses.find((c) => c.id === courseId);
    if (!course) return;
    const updatedModules = course.modules.map((m) =>
      m.id === moduleId
        ? { ...m, lessons: m.lessons.map((l) => (l.id === lessonId ? { ...l, ...updates } : l)) }
        : m
    );
    await updateCourse(courseId, { modules: updatedModules });
  };

  const deleteLesson = async (courseId: string, moduleId: string, lessonId: string) => {
    const course = courses.find((c) => c.id === courseId);
    if (!course) return;
    const updatedModules = course.modules.map((m) =>
      m.id === moduleId ? { ...m, lessons: m.lessons.filter((l) => l.id !== lessonId) } : m
    );
    const totalLessons = updatedModules.reduce((acc, m) => acc + (m.lessons?.length || 0), 0);
    await updateCourse(courseId, { modules: updatedModules, lessonsCount: totalLessons });
  };

  // Cart Operations
  const addToCart = (course: Course) => {
    if (cart.some((item) => item.courseId === course.id)) {
      showToast('Course is already in your cart!', 'info');
      return;
    }
    const instructor = instructors.find(
      (i) => i.id === course.instructorId || i.uid === course.instructorId
    );
    const item: CartItem = {
      courseId: course.id,
      title: course.title,
      slug: course.slug,
      price: course.discountPrice || course.price,
      discountPrice: course.discountPrice,
      thumbnail: course.thumbnail,
      instructorName: instructor?.name || 'SkillSwap Faculty',
    };
    setCart((prev) => [...prev, item]);
    showToast(`Added "${course.title}" to cart!`, 'success');
  };

  const removeFromCart = (courseId: string) => {
    setCart((prev) => prev.filter((item) => item.courseId !== courseId));
    showToast('Course removed from cart.', 'info');
  };

  const clearCart = () => {
    setCart([]);
    setAppliedCoupon(null);
  };

  const { subtotal: cartSubtotal, discount: cartDiscount, total: cartTotal } = calculateCartTotals(
    cart,
    appliedCoupon
  );

  const applyCoupon = (code: string) => {
    const res = validateCouponEligibility(coupons, code);
    if (!res.valid || !res.coupon) {
      return { success: false, message: res.message };
    }
    setAppliedCoupon(res.coupon);
    return { success: true, message: res.message };
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
  };

  // Orders & Real-Time Bank Payment Workflow
  const createOrder = async (
    paymentMethod: string,
    contactOverride?: { name?: string; email?: string; phone?: string }
  ): Promise<Order | null> => {
    if (!db || !auth?.currentUser || !currentUser) {
      showToast('Please sign in to place an order.', 'error');
      return null;
    }
    if (cart.length === 0) {
      showToast('Your cart is empty.', 'error');
      return null;
    }

    const id = `ord_${Date.now()}`;
    const orderNumber = `SWAP-${Math.floor(10000 + Math.random() * 90000)}`;
    const items: OrderItem[] = cart.map((c) => ({
      courseId: c.courseId,
      title: c.title,
      price: c.price,
      thumbnail: c.thumbnail,
    }));

    const newOrder: Order = {
      id,
      orderNumber,
      userId: auth.currentUser.uid,
      userName: clampString(contactOverride?.name || currentUser.name, 100),
      userEmail: clampString(contactOverride?.email || currentUser.email, 150),
      userPhone: clampString(contactOverride?.phone || currentUser.phone || '', 30),
      items,
      subtotal: cartSubtotal,
      discount: cartDiscount,
      ...(appliedCoupon?.code ? { couponCode: clampString(appliedCoupon.code, 50) } : {}),
      total: cartTotal,
      currency: 'PKR',
      status: 'pending_payment',
      paymentMethod: clampString(paymentMethod, 100),
      createdAt: new Date().toISOString(),
    };

    try {
      await setDoc(doc(db, 'orders', id), stripUndefined(newOrder));
      clearCart();
      return newOrder;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `orders/${id}`);
    }
  };

  const submitPaymentProof = async (orderId: string, proofUrl: string, transactionId: string) => {
    if (!db) return;
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        paymentProofUrl: clampString(proofUrl, 690000),
        transactionId: clampString(transactionId, 100),
        status: 'under_review',
        submittedAt: new Date().toISOString(),
      });
      showToast('Payment receipt uploaded! Your order is now Under Review.', 'success');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
    }
  };

  const adminApproveOrder = async (orderId: string) => {
    const firestore = db;
    if (!firestore) return;
    const order = orders.find((o) => o.id === orderId);
    if (!order) return;

    const reviewerTag = clampString(
      `${currentUser?.email || PRIMARY_ADMIN_CREDENTIAL.email} (${currentUser?.name || PRIMARY_ADMIN_CREDENTIAL.name})`,
      150
    );
    const nowIso = new Date().toISOString();

    try {
      const batch = writeBatch(firestore);
      batch.update(doc(firestore, 'orders', orderId), {
        status: 'approved',
        reviewedBy: reviewerTag,
        reviewedAt: nowIso,
      });

      order.items.forEach((item) => {
        const enrollmentId = `${order.userId}_${item.courseId}`;
        const exists = enrollments.some(
          (e) => e.userId === order.userId && e.courseId === item.courseId
        );
        if (!exists) {
          const newEnrollment: Enrollment = {
            id: enrollmentId,
            userId: order.userId,
            courseId: item.courseId,
            orderId: order.orderNumber,
            progress: 0,
            completedLessons: [],
            enrolledAt: nowIso,
            lastAccessedAt: nowIso,
            certificateIssued: false,
          };
          batch.set(doc(firestore, 'enrollments', enrollmentId), stripUndefined(newEnrollment));
        }

        const c = courses.find((course) => course.id === item.courseId);
        if (c) {
          batch.update(doc(firestore, 'courses', c.id), {
            studentsCount: (c.studentsCount || 0) + 1,
            updatedAt: nowIso,
          });
        }
      });

      await batch.commit();
      await logAdminAction(
        'Order Approved',
        `Order #${order.orderNumber} (Rs. ${order.total.toLocaleString()})`,
        `Unlocked courses for ${order.userName}`
      );
      showToast(`Order #${order.orderNumber} Approved! Student access unlocked in real time.`, 'success');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
    }
  };

  const adminRejectOrder = async (orderId: string, reason: string) => {
    if (!db) return;
    const order = orders.find((o) => o.id === orderId);
    if (!order) return;

    const reviewerTag = clampString(
      `${currentUser?.email || PRIMARY_ADMIN_CREDENTIAL.email} (${currentUser?.name || PRIMARY_ADMIN_CREDENTIAL.name})`,
      150
    );

    try {
      await updateDoc(doc(db, 'orders', orderId), {
        status: 'rejected',
        reviewedBy: reviewerTag,
        reviewedAt: new Date().toISOString(),
        rejectReason: clampString(reason, 500),
      });
      await logAdminAction('Order Rejected', `Order #${order.orderNumber}`, `Reason: ${reason}`);
      showToast(`Order #${order.orderNumber} rejected with feedback.`, 'info');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
    }
  };

  const adminRefundOrder = async (orderId: string) => {
    const firestore = db;
    if (!firestore) return;
    const order = orders.find((o) => o.id === orderId);
    if (!order) return;

    try {
      const batch = writeBatch(firestore);
      batch.update(doc(firestore, 'orders', orderId), { status: 'cancelled' });
      enrollments
        .filter((e) => e.orderId === order.orderNumber)
        .forEach((e) => batch.delete(doc(firestore, 'enrollments', e.id)));
      await batch.commit();

      await logAdminAction('Order Refunded / Cancelled', `Order #${order.orderNumber}`);
      showToast(`Order #${order.orderNumber} marked as cancelled.`, 'info');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
    }
  };

  // Learning Progress (Course unlocks ONLY if enrolled via Admin approval AND user is not blocked)
  const isEnrolled = (courseId: string): boolean => {
    if (!currentUser || currentUser.blocked) return false;
    return enrollments.some((e) => e.userId === currentUser.uid && e.courseId === courseId);
  };

  const getEnrollment = (courseId: string): Enrollment | undefined => {
    if (!currentUser || currentUser.blocked) return undefined;
    return enrollments.find((e) => e.userId === currentUser.uid && e.courseId === courseId);
  };

  const markLessonComplete = async (courseId: string, lessonId: string) => {
    if (!db || !currentUser) return;
    const course = courses.find((c) => c.id === courseId);
    const enrollment = getEnrollment(courseId);
    if (!course || !enrollment) return;

    const totalLessons = course.modules?.reduce((acc, m) => acc + (m.lessons?.length || 0), 0) || 1;
    const computed = computeCourseProgress(
      enrollment.completedLessons || [],
      lessonId,
      totalLessons,
      enrollment.certificateId
    );
    const nowIso = new Date().toISOString();

    try {
      await updateDoc(
        doc(db, 'enrollments', enrollment.id),
        stripUndefined({
          completedLessons: computed.completedLessons,
          progress: computed.progress,
          lastAccessedAt: nowIso,
          certificateIssued: computed.certificateIssued,
          ...(computed.certificateId ? { certificateId: computed.certificateId } : {}),
          ...(computed.certificateIssued
            ? { certificateIssuedAt: enrollment.certificateIssuedAt || nowIso }
            : {}),
        })
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `enrollments/${enrollment.id}`);
    }
  };

  // Wishlist
  const toggleWishlist = (courseId: string) => {
    setWishlist((prev) => {
      const exists = prev.includes(courseId);
      const next = exists ? prev.filter((id) => id !== courseId) : [...prev, courseId];
      showToast(exists ? 'Removed from wishlist' : 'Added to wishlist', 'info');
      return next;
    });
  };

  // Site Settings, Bank Accounts & Custom Links
  const updateSiteSettings = async (settings: Partial<SiteSettings>) => {
    if (!db) return;
    const nextSettings: SiteSettings = {
      ...siteSettings,
      ...settings,
    };
    try {
      await setDoc(doc(db, 'siteSettings', 'main'), stripUndefined(nextSettings));
      await logAdminAction('Site Settings Updated', 'General, Footer & Links Configuration');
      showToast('Settings synced to live platform!', 'success');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'siteSettings/main');
    }
  };

  const updateBankAccount = async (account: BankAccountSetting) => {
    const nextAccounts = siteSettings.bankAccounts.map((b) => (b.id === account.id ? account : b));
    await updateSiteSettings({ bankAccounts: nextAccounts });
  };

  const addBankAccount = async (account: Omit<BankAccountSetting, 'id'>) => {
    const newAcc: BankAccountSetting = { ...account, id: `bank_${Date.now()}` };
    await updateSiteSettings({ bankAccounts: [...siteSettings.bankAccounts, newAcc] });
  };

  const deleteBankAccount = async (id: string) => {
    await updateSiteSettings({
      bankAccounts: siteSettings.bankAccounts.filter((b) => b.id !== id),
    });
  };

  const addCustomLink = async (link: Omit<CustomLink, 'id'>) => {
    const newLink: CustomLink = {
      ...link,
      id: `link_${Date.now()}`,
      label: clampString(link.label, 60),
      url: clampString(link.url, 500),
    };
    await updateSiteSettings({
      customLinks: [...(siteSettings.customLinks || []), newLink],
    });
  };

  const updateCustomLink = async (link: CustomLink) => {
    await updateSiteSettings({
      customLinks: (siteSettings.customLinks || []).map((l) => (l.id === link.id ? link : l)),
    });
  };

  const deleteCustomLink = async (id: string) => {
    await updateSiteSettings({
      customLinks: (siteSettings.customLinks || []).filter((l) => l.id !== id),
    });
  };

  // Latest News Updates (Top of Customer Panel)
  const addNewsUpdate = async (
    news: Omit<NewsUpdate, 'id' | 'createdAt' | 'createdBy'>
  ) => {
    if (!db) return;
    const id = `news_${Date.now()}`;
    const payload = sanitizeNewsPayload({
      ...news,
      id,
      createdAt: new Date().toISOString(),
      createdBy: currentUser?.email || PRIMARY_ADMIN_CREDENTIAL.email,
    });
    try {
      await setDoc(doc(db, 'news', id), stripUndefined(payload));
      await logAdminAction('Latest News Published', payload.title);
      showToast('Latest news update published to top of Customer Panel!', 'success');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `news/${id}`);
    }
  };

  const updateNewsUpdate = async (id: string, updates: Partial<NewsUpdate>) => {
    if (!db) return;
    const existing = newsUpdates.find((n) => n.id === id);
    if (!existing) return;
    const payload = sanitizeNewsPayload({ ...existing, ...updates });
    try {
      await setDoc(doc(db, 'news', id), stripUndefined(payload));
      await logAdminAction('Latest News Updated', payload.title);
      showToast('News update saved!', 'success');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `news/${id}`);
    }
  };

  const toggleNewsActive = async (id: string) => {
    const existing = newsUpdates.find((n) => n.id === id);
    if (!existing) return;
    await updateNewsUpdate(id, { active: !existing.active });
  };

  const deleteNewsUpdate = async (id: string) => {
    if (!db) return;
    const existing = newsUpdates.find((n) => n.id === id);
    try {
      await deleteDoc(doc(db, 'news', id));
      if (existing) await logAdminAction('Latest News Deleted', existing.title);
      showToast('News item deleted.', 'info');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `news/${id}`);
    }
  };

  // Core Team Behind SkillSwap CRUD
  const addTeamMember = async (
    member: Omit<AdminProfile, 'id' | 'createdAt' | 'updatedAt'>
  ) => {
    if (!db) return;
    const id = `team_${Date.now()}`;
    const nowIso = new Date().toISOString();
    const payload = sanitizeTeamMemberPayload({
      ...member,
      id,
      order: member.order ?? teamMembers.length + 1,
      active: member.active !== false,
      createdAt: nowIso,
      updatedAt: nowIso,
    });
    try {
      await setDoc(doc(db, 'team', id), stripUndefined(payload));
      await logAdminAction('Team Member Added', payload.name, payload.roleTitle);
      showToast(`Team member "${payload.name}" added to Core Team!`, 'success');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `team/${id}`);
    }
  };

  const updateTeamMember = async (id: string, updates: Partial<AdminProfile>) => {
    if (!db) return;
    const existing = teamMembers.find((m) => m.id === id);
    if (!existing) return;
    const payload = sanitizeTeamMemberPayload({
      ...existing,
      ...updates,
      id,
      updatedAt: new Date().toISOString(),
    });
    try {
      await setDoc(doc(db, 'team', id), stripUndefined(payload));
      await logAdminAction('Team Member Updated', payload.name, payload.roleTitle);
      showToast(`Updated "${payload.name}" in Core Team!`, 'success');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `team/${id}`);
    }
  };

  const deleteTeamMember = async (id: string) => {
    if (!db) return;
    const existing = teamMembers.find((m) => m.id === id);
    try {
      await deleteDoc(doc(db, 'team', id));
      if (existing) await logAdminAction('Team Member Removed', existing.name);
      showToast('Team member removed from Core Team.', 'info');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `team/${id}`);
    }
  };

  // Coupons
  const addCoupon = async (data: Omit<Coupon, 'id' | 'usedCount'>) => {
    if (!db) return;
    const id = `coup_${Date.now()}`;
    const newCoupon: Coupon = {
      ...data,
      id,
      code: clampString(data.code.toUpperCase(), 40),
      usedCount: 0,
    };
    try {
      await setDoc(doc(db, 'coupons', id), stripUndefined(newCoupon));
      await logAdminAction('Coupon Created', newCoupon.code);
      showToast(`Coupon ${newCoupon.code} created!`, 'success');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `coupons/${id}`);
    }
  };

  const toggleCouponActive = async (id: string) => {
    if (!db) return;
    const c = coupons.find((item) => item.id === id);
    if (!c) return;
    try {
      await updateDoc(doc(db, 'coupons', id), { active: !c.active });
      await logAdminAction(`Coupon ${c.code} ${!c.active ? 'Activated' : 'Deactivated'}`, c.code);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `coupons/${id}`);
    }
  };

  const deleteCoupon = async (id: string) => {
    if (!db) return;
    const c = coupons.find((item) => item.id === id);
    try {
      await deleteDoc(doc(db, 'coupons', id));
      if (c) await logAdminAction('Coupon Deleted', c.code);
      showToast('Coupon removed.', 'info');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `coupons/${id}`);
    }
  };

  // Reviews
  const addReview = async (courseId: string, rating: number, comment: string) => {
    if (!db || !currentUser || !auth?.currentUser) {
      showToast('Please sign in to submit a review.', 'error');
      return;
    }
    const id = `rev_${Date.now()}`;
    const newReview: Review = {
      id,
      courseId,
      userId: auth.currentUser.uid,
      userName: clampString(currentUser.name, 100),
      userAvatar: clampString(currentUser.photoURL, 500),
      rating: Math.max(1, Math.min(5, rating)),
      comment: clampString(comment, 1000),
      approved: false,
      createdAt: new Date().toISOString(),
    };
    try {
      await setDoc(doc(db, 'reviews', id), stripUndefined(newReview));
      showToast('Review submitted! It will appear once approved by admin.', 'info');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `reviews/${id}`);
    }
  };

  const toggleApproveReview = async (id: string) => {
    if (!db) return;
    const rev = reviews.find((r) => r.id === id);
    if (!rev) return;
    try {
      await updateDoc(doc(db, 'reviews', id), { approved: !rev.approved });
      await logAdminAction(`Review ${!rev.approved ? 'Approved' : 'Unapproved'}`, `Review by ${rev.userName}`);
      showToast('Review status updated.', 'success');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `reviews/${id}`);
    }
  };

  const deleteReview = async (id: string) => {
    if (!db) return;
    try {
      await deleteDoc(doc(db, 'reviews', id));
      await logAdminAction('Review Deleted', `Review ID: ${id}`);
      showToast('Review deleted.', 'info');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `reviews/${id}`);
    }
  };

  // Students Access Moderation & Manual Enrollment Control
  const toggleBlockStudent = async (uid: string) => {
    if (!db) return;
    const s = studentsList.find((u) => u.uid === uid);
    if (!s) return;
    try {
      await updateDoc(doc(db, 'users', uid), { blocked: !s.blocked });
      await logAdminAction(`${!s.blocked ? 'Blocked' : 'Unblocked'} Student`, s.name, s.email);
      showToast('Student access status updated.', 'info');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
    }
  };

  const adminApproveInstructor = async (uid: string, approved: boolean) => {
    if (!db || !isAdminVerified) return;
    const targetUser = studentsList.find((u) => u.uid === uid);
    if (!targetUser) return;

    const nowIso = new Date().toISOString();
    const instructorCoursesCount = courses.filter(
      (c) => c.status === 'published' && (c.instructorId === uid || c.instructorId === targetUser.uid)
    ).length;

    const publicPayload = sanitizePublicInstructorPayload({
      id: uid,
      uid,
      name: targetUser.name,
      title:
        targetUser.teachingSubjects && targetUser.teachingSubjects.length > 0
          ? `${targetUser.teachingSubjects[0]} Instructor`
          : 'Verified SkillSwap Instructor',
      avatar: targetUser.photoURL,
      bio:
        targetUser.instructorBio ||
        targetUser.bio ||
        'Verified industry instructor approved to mentor learners on SkillSwap.',
      skills: targetUser.skills || [],
      teachingSubjects: targetUser.teachingSubjects || [],
      experienceYears: targetUser.experienceYears || 1,
      approved,
      rating: 5.0,
      studentsCount: 0,
      coursesCount: instructorCoursesCount,
      createdAt: targetUser.createdAt || nowIso,
      updatedAt: nowIso,
    });

    try {
      const batch = writeBatch(db);
      batch.update(doc(db, 'users', uid), {
        approvedInstructor: approved,
        role: 'instructor',
        lastLogin: nowIso,
      });
      batch.set(doc(db, 'publicInstructors', uid), stripUndefined(publicPayload), { merge: true });
      await batch.commit();

      await logAdminAction(
        approved ? 'Instructor Approved for Public Directory' : 'Instructor Removed from Public Directory',
        targetUser.name,
        targetUser.email
      );
      showToast(
        approved
          ? `${targetUser.name} is now approved and visible in the public Instructor Directory!`
          : `${targetUser.name} has been removed from the public Instructor Directory.`,
        'success'
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `publicInstructors/${uid}`);
    }
  };

  // Direct Instructor Directory CRUD (Admin Panel: add, edit, approve/hide, delete seeded & custom instructors)
  const addInstructor = async (
    data: Omit<Instructor, 'id' | 'createdAt' | 'updatedAt'>
  ) => {
    const firestore = db;
    if (!firestore || !isAdminVerified) return;
    const id = `inst_${Date.now()}`;
    const nowIso = new Date().toISOString();
    const payload = sanitizePublicInstructorPayload({
      ...data,
      id,
      createdAt: nowIso,
      updatedAt: nowIso,
    });
    try {
      const batch = writeBatch(firestore);
      batch.set(doc(firestore, 'publicInstructors', id), stripUndefined(payload));
      if (!siteSettings.instructorsSeeded) {
        batch.set(doc(firestore, 'siteSettings', 'main'), { instructorsSeeded: true }, { merge: true });
      }
      await batch.commit();
      await logAdminAction('Instructor Added', payload.name, payload.title);
      showToast(`Instructor "${payload.name}" added to directory!`, 'success');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `publicInstructors/${id}`);
    }
  };

  const updateInstructor = async (id: string, updates: Partial<Instructor>) => {
    const firestore = db;
    if (!firestore || !isAdminVerified) return;
    const existing = adminInstructors.find((inst) => inst.id === id);
    if (!existing) return;
    const nowIso = new Date().toISOString();
    const payload = sanitizePublicInstructorPayload({
      ...existing,
      ...updates,
      id,
      updatedAt: nowIso,
    });
    try {
      const batch = writeBatch(firestore);
      batch.set(doc(firestore, 'publicInstructors', id), stripUndefined(payload));
      if (existing.uid && updates.approved !== undefined) {
        batch.set(
          doc(firestore, 'users', existing.uid),
          { approvedInstructor: Boolean(updates.approved), lastLogin: nowIso },
          { merge: true }
        );
      }
      if (!siteSettings.instructorsSeeded) {
        batch.set(doc(firestore, 'siteSettings', 'main'), { instructorsSeeded: true }, { merge: true });
      }
      await batch.commit();
      await logAdminAction('Instructor Updated', payload.name, payload.title);
      showToast(`Instructor "${payload.name}" updated!`, 'success');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `publicInstructors/${id}`);
    }
  };

  const deleteInstructor = async (id: string) => {
    const firestore = db;
    if (!firestore || !isAdminVerified) return;
    const existing = adminInstructors.find((inst) => inst.id === id);
    const nowIso = new Date().toISOString();
    try {
      const batch = writeBatch(firestore);
      batch.delete(doc(firestore, 'publicInstructors', id));
      if (existing?.uid) {
        batch.set(
          doc(firestore, 'users', existing.uid),
          { approvedInstructor: false, lastLogin: nowIso },
          { merge: true }
        );
      }
      if (!siteSettings.instructorsSeeded) {
        batch.set(doc(firestore, 'siteSettings', 'main'), { instructorsSeeded: true }, { merge: true });
      }
      await batch.commit();
      if (existing) {
        await logAdminAction('Instructor Deleted', existing.name, existing.title);
      }
      showToast('Instructor removed permanently.', 'info');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `publicInstructors/${id}`);
    }
  };

  // Fresh Handover Reset: clears bloated test/dummy records and seeds minimal starter data
  const resetToFreshHandoverState = async () => {
    const firestore = db;
    if (!firestore || !isAdminVerified) {
      showToast('Only authorized administrators can reset platform data.', 'error');
      return;
    }

    const collectionsToReset = [
      'courses',
      'skills',
      'workshops',
      'proposals',
      'team',
      'news',
      'coupons',
      'reviews',
      'orders',
      'enrollments',
      'auditLogs',
      'publicInstructors',
    ];

    try {
      const ops: Array<(batch: ReturnType<typeof writeBatch>) => void> = [];

      for (const colName of collectionsToReset) {
        const snap = await getDocs(collection(firestore, colName));
        snap.docs.forEach((docSnap) => {
          ops.push((batch) => batch.delete(docSnap.ref));
        });
      }

      const nowIso = new Date().toISOString();
      const freshSettings: SiteSettings = {
        ...INITIAL_SITE_SETTINGS,
        instructorsSeeded: true,
      };
      ops.push((batch) =>
        batch.set(doc(firestore, 'siteSettings', 'main'), stripUndefined(freshSettings))
      );

      ADMIN_TEAM.forEach((member) => {
        ops.push((batch) =>
          batch.set(
            doc(firestore, 'team', member.id),
            stripUndefined(sanitizeTeamMemberPayload(member))
          )
        );
      });

      INITIAL_INSTRUCTORS.forEach((inst) => {
        ops.push((batch) =>
          batch.set(
            doc(firestore, 'publicInstructors', inst.id),
            stripUndefined(sanitizePublicInstructorPayload(inst))
          )
        );
      });

      INITIAL_COURSES.forEach((course) => {
        ops.push((batch) =>
          batch.set(
            doc(firestore, 'courses', course.id),
            stripUndefined(sanitizeCoursePayload(course))
          )
        );
      });

      INITIAL_SKILLS.forEach((skill) => {
        ops.push((batch) =>
          batch.set(
            doc(firestore, 'skills', skill.id),
            stripUndefined(sanitizeSkillPayload(skill))
          )
        );
      });

      INITIAL_WORKSHOPS.forEach((ws) => {
        ops.push((batch) =>
          batch.set(
            doc(firestore, 'workshops', ws.id),
            stripUndefined(sanitizeWorkshopPayload(ws))
          )
        );
      });

      INITIAL_PROPOSALS.forEach((prop) => {
        ops.push((batch) =>
          batch.set(
            doc(firestore, 'proposals', prop.id),
            stripUndefined(sanitizeProposalPayload(prop))
          )
        );
      });

      INITIAL_COUPONS.forEach((coupon) => {
        ops.push((batch) =>
          batch.set(doc(firestore, 'coupons', coupon.id), stripUndefined(coupon))
        );
      });

      INITIAL_NEWS_UPDATES.forEach((news) => {
        ops.push((batch) =>
          batch.set(
            doc(firestore, 'news', news.id),
            stripUndefined(sanitizeNewsPayload(news))
          )
        );
      });

      const resetAuditId = `audit_reset_${Date.now()}`;
      const resetLog: AuditLog = {
        id: resetAuditId,
        adminEmail: clampString(currentUser?.email || PRIMARY_ADMIN_CREDENTIAL.email, 150),
        adminName: clampString(currentUser?.name || PRIMARY_ADMIN_CREDENTIAL.name, 100),
        action: 'Platform Reset to Fresh Handover State',
        target: 'All Catalog & Order Collections',
        details: 'Cleared old dummy/test records and restored minimal handover starter data.',
        createdAt: nowIso,
      };
      ops.push((batch) =>
        batch.set(doc(firestore, 'auditLogs', resetAuditId), stripUndefined(resetLog))
      );

      const CHUNK_SIZE = 400;
      for (let i = 0; i < ops.length; i += CHUNK_SIZE) {
        const batch = writeBatch(firestore);
        const chunk = ops.slice(i, i + CHUNK_SIZE);
        chunk.forEach((applyOp) => applyOp(batch));
        await batch.commit();
      }

      setOrders([]);
      setEnrollments([]);
      setReviews([]);
      clearCart();
      showToast(
        'Fresh Handover Reset complete! Database now holds minimal clean starter records.',
        'success'
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'siteSettings/main');
    }
  };

  const adminGrantCourseAccess = async (userId: string, courseId: string) => {
    const firestore = db;
    if (!firestore) return;
    const student = studentsList.find((u) => u.uid === userId);
    const course = courses.find((c) => c.id === courseId);
    if (!student || !course) return;

    const enrollmentId = `${userId}_${courseId}`;
    const alreadyExists = enrollments.some((e) => e.userId === userId && e.courseId === courseId);
    if (alreadyExists) {
      showToast(`${student.name} already has access to "${course.title}".`, 'info');
      return;
    }

    const nowIso = new Date().toISOString();
    const newEnrollment: Enrollment = {
      id: enrollmentId,
      userId,
      courseId,
      orderId: `ADMIN-GRANT-${Date.now().toString().slice(-5)}`,
      progress: 0,
      completedLessons: [],
      enrolledAt: nowIso,
      lastAccessedAt: nowIso,
      certificateIssued: false,
    };

    try {
      const batch = writeBatch(firestore);
      batch.set(doc(firestore, 'enrollments', enrollmentId), stripUndefined(newEnrollment));
      batch.update(doc(firestore, 'courses', course.id), {
        studentsCount: (course.studentsCount || 0) + 1,
        updatedAt: nowIso,
      });
      await batch.commit();
      await logAdminAction(
        'Course Access Granted',
        course.title,
        `Unlocked manually for ${student.name} (${student.email})`
      );
      showToast(`Unlocked "${course.title}" for ${student.name}!`, 'success');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `enrollments/${enrollmentId}`);
    }
  };

  const adminRevokeEnrollment = async (enrollmentId: string) => {
    if (!db) return;
    const enr = enrollments.find((e) => e.id === enrollmentId);
    const student = studentsList.find((u) => u.uid === enr?.userId);
    const course = courses.find((c) => c.id === enr?.courseId);
    try {
      await deleteDoc(doc(db, 'enrollments', enrollmentId));
      await logAdminAction(
        'Course Access Revoked',
        course?.title || enrollmentId,
        student ? `Revoked for ${student.email}` : undefined
      );
      showToast('Course access revoked immediately.', 'info');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `enrollments/${enrollmentId}`);
    }
  };

  // Skills Catalog CRUD
  const addSkill = async (skill: Omit<Skill, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (!db) return;
    const id = `skill_${Date.now()}`;
    const nowIso = new Date().toISOString();
    const payload = sanitizeSkillPayload({
      ...skill,
      id,
      createdAt: nowIso,
      updatedAt: nowIso,
    });
    try {
      await setDoc(doc(db, 'skills', id), stripUndefined(payload));
      await logAdminAction('Skill Added', payload.title, payload.category);
      showToast(`Skill "${payload.title}" added to catalog!`, 'success');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `skills/${id}`);
    }
  };

  const updateSkill = async (id: string, updates: Partial<Skill>) => {
    if (!db) return;
    const existing = skills.find((s) => s.id === id);
    if (!existing) return;
    const nowIso = new Date().toISOString();
    const payload = sanitizeSkillPayload({
      ...existing,
      ...updates,
      id,
      updatedAt: nowIso,
    });
    try {
      await setDoc(doc(db, 'skills', id), stripUndefined(payload));
      await logAdminAction('Skill Updated', payload.title);
      showToast(`Skill "${payload.title}" updated!`, 'success');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `skills/${id}`);
    }
  };

  const deleteSkill = async (id: string) => {
    if (!db) return;
    const existing = skills.find((s) => s.id === id);
    try {
      await deleteDoc(doc(db, 'skills', id));
      if (existing) await logAdminAction('Skill Deleted', existing.title);
      showToast('Skill deleted from catalog.', 'info');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `skills/${id}`);
    }
  };

  // Workshops CRUD
  const addWorkshop = async (
    workshop: Omit<Workshop, 'id' | 'createdAt' | 'updatedAt' | 'registeredCount'>
  ) => {
    if (!db) return;
    const id = `ws_${Date.now()}`;
    const nowIso = new Date().toISOString();
    const payload = sanitizeWorkshopPayload({
      ...workshop,
      id,
      registeredCount: 0,
      createdAt: nowIso,
      updatedAt: nowIso,
    });
    try {
      await setDoc(doc(db, 'workshops', id), stripUndefined(payload));
      await logAdminAction('Workshop Added', payload.title, payload.schedule);
      showToast(`Workshop "${payload.title}" scheduled!`, 'success');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `workshops/${id}`);
    }
  };

  const updateWorkshop = async (id: string, updates: Partial<Workshop>) => {
    if (!db) return;
    const existing = workshops.find((w) => w.id === id);
    if (!existing) return;
    const nowIso = new Date().toISOString();
    const payload = sanitizeWorkshopPayload({
      ...existing,
      ...updates,
      id,
      updatedAt: nowIso,
    });
    try {
      await setDoc(doc(db, 'workshops', id), stripUndefined(payload));
      await logAdminAction('Workshop Updated', payload.title);
      showToast(`Workshop "${payload.title}" updated!`, 'success');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `workshops/${id}`);
    }
  };

  const deleteWorkshop = async (id: string) => {
    if (!db) return;
    const existing = workshops.find((w) => w.id === id);
    try {
      await deleteDoc(doc(db, 'workshops', id));
      if (existing) await logAdminAction('Workshop Deleted', existing.title);
      showToast('Workshop deleted.', 'info');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `workshops/${id}`);
    }
  };

  const registerForWorkshop = async (
    workshop: Workshop
  ): Promise<{ success: boolean; message: string }> => {
    if (!currentUser) {
      showToast('Please log in as a student to register for this workshop.', 'error');
      return { success: false, message: 'Please log in to register.' };
    }
    if (!db) {
      showToast('Service is temporarily offline.', 'error');
      return { success: false, message: 'Service offline.' };
    }
    try {
      const curCount = workshop.registeredCount || 0;
      if (workshop.capacity && curCount >= workshop.capacity) {
        showToast('This workshop has reached maximum capacity.', 'info');
        return { success: false, message: 'Workshop at capacity.' };
      }
      await updateDoc(doc(db, 'workshops', workshop.id), {
        registeredCount: curCount + 1,
        updatedAt: new Date().toISOString(),
      });
      showToast(`Registered for "${workshop.title}"! We look forward to seeing you.`, 'success');
      return { success: true, message: 'Registration confirmed.' };
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : 'Registration failed.';
      showToast(errorMsg, 'error');
      return { success: false, message: errorMsg };
    }
  };

  // Instructor Proposals (requires admin approval before publishing)
  const submitProposal = async (
    proposal: Omit<
      InstructorProposal,
      'id' | 'status' | 'createdAt' | 'updatedAt' | 'instructorId' | 'instructorName' | 'instructorEmail'
    >
  ): Promise<{ success: boolean; message: string }> => {
    if (!currentUser || (currentRole !== 'instructor' && currentRole !== 'admin')) {
      showToast('You must be logged in as an instructor to submit a proposal.', 'error');
      return { success: false, message: 'Instructor login required.' };
    }
    if (!db) {
      showToast('Database connection offline.', 'error');
      return { success: false, message: 'Database offline.' };
    }

    try {
      const id = `prop_${Date.now()}`;
      const nowIso = new Date().toISOString();
      const payload = sanitizeProposalPayload({
        ...proposal,
        id,
        instructorId: currentUser.uid,
        instructorName: currentUser.name,
        instructorEmail: currentUser.email,
        status: 'pending_review',
        createdAt: nowIso,
        updatedAt: nowIso,
      });
      await setDoc(doc(db, 'proposals', id), stripUndefined(payload));
      showToast('Proposal submitted successfully! An admin will review it shortly.', 'success');
      return { success: true, message: 'Proposal submitted for review.' };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Proposal submission failed.';
      showToast(msg, 'error');
      return { success: false, message: msg };
    }
  };

  const adminReviewProposal = async (
    proposalId: string,
    status: 'approved' | 'rejected',
    adminNotes?: string
  ) => {
    if (!db || !isAdminVerified) return;
    const target = proposals.find((p) => p.id === proposalId);
    if (!target) return;
    const nowIso = new Date().toISOString();
    let approvedOfferingId: string | undefined = undefined;

    try {
      if (status === 'approved') {
        if (target.type === 'course') {
          approvedOfferingId = `course_inst_${Date.now()}`;
          const newCourse: Course = sanitizeCoursePayload({
            id: approvedOfferingId,
            title: target.title,
            slug: target.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 100),
            shortDescription: target.description.slice(0, 200),
            description: target.description,
            price: target.proposedPrice,
            categoryId: 'cat_web',
            instructorId: target.instructorId,
            level: 'All Levels',
            language: 'Urdu & English',
            thumbnail:
              'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&auto=format&fit=crop&q=80',
            status: 'published',
            rating: 5.0,
            ratingCount: 1,
            studentsCount: 0,
            durationHours: 15,
            modulesCount: 1,
            lessonsCount: 1,
            isFeatured: false,
            highlights: target.learningOutcomes || ['Practical project work', 'Direct mentor guidance'],
            requirements: ['Prerequisites outlined by instructor'],
            tags: ['Instructor Offering'],
            createdAt: nowIso,
            updatedAt: nowIso,
            modules: [],
          });
          await setDoc(doc(db, 'courses', approvedOfferingId), stripUndefined(newCourse));
        } else {
          approvedOfferingId = `ws_inst_${Date.now()}`;
          const newWorkshop: Workshop = sanitizeWorkshopPayload({
            id: approvedOfferingId,
            title: target.title,
            description: target.description,
            schedule: target.scheduleProposal || 'Upcoming Weekend • Schedule to be announced',
            duration: '3 Hours',
            instructorId: target.instructorId,
            instructorName: target.instructorName,
            price: target.proposedPrice,
            format: 'Live Online',
            capacity: 40,
            registeredCount: 0,
            status: 'upcoming',
            topics: target.learningOutcomes || ['Interactive masterclass'],
            prerequisites: ['Basic enthusiasm and willingness to practice'],
            isPlaceholder: false,
            createdAt: nowIso,
            updatedAt: nowIso,
          });
          await setDoc(doc(db, 'workshops', approvedOfferingId), stripUndefined(newWorkshop));
        }
      }

      const finalOfferingId = approvedOfferingId ?? target.approvedOfferingId;
      await updateDoc(doc(db, 'proposals', proposalId), stripUndefined({
        status,
        adminNotes: adminNotes ?? (status === 'approved' ? 'Approved and published.' : 'Needs revision.'),
        ...(finalOfferingId ? { approvedOfferingId: finalOfferingId } : {}),
        updatedAt: nowIso,
      }));

      await logAdminAction(
        `Proposal ${status === 'approved' ? 'Approved' : 'Rejected'}`,
        target.title,
        `Instructor: ${target.instructorName} (${target.instructorEmail})`
      );
      showToast(
        status === 'approved'
          ? `Proposal approved and published to Services!`
          : `Proposal marked as rejected.`,
        'success'
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `proposals/${proposalId}`);
    }
  };

  const deleteProposal = async (proposalId: string) => {
    if (!db) return;
    try {
      await deleteDoc(doc(db, 'proposals', proposalId));
      showToast('Proposal removed.', 'info');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `proposals/${proposalId}`);
    }
  };

  // Revenue Sharing Settings (Configurable 10% to 15%)
  const revenueSharePercent = Math.min(
    15,
    Math.max(10, Math.round(Number(siteSettings.revenueSharePercent) || 12))
  );

  const updateRevenueSharePercent = async (percent: number) => {
    if (!db || !isAdminVerified) return;
    const clamped = Math.min(15, Math.max(10, Math.round(percent)));
    try {
      await updateDoc(doc(db, 'siteSettings', 'main'), {
        revenueSharePercent: clamped,
      });
      setSiteSettings((prev) => ({ ...prev, revenueSharePercent: clamped }));
      await logAdminAction(
        'Platform Revenue Share Updated',
        `${clamped}%`,
        `Instructor receives ${100 - clamped}%`
      );
      showToast(
        `Revenue split updated: Platform ${clamped}% / Instructor ${100 - clamped}%`,
        'success'
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'siteSettings/main');
    }
  };

  const calculateSplit = useCallback(
    (price: number) => {
      return calculateRevenueSplit(price, revenueSharePercent);
    },
    [revenueSharePercent]
  );

  return (
    <AppContext.Provider
      value={{
        isDark,
        toggleDarkMode,
        currency,
        toggleCurrency,
        formatPrice,
        authReady,
        currentUser,
        currentRole,
        loginWithStudentCredentials,
        loginAsInstructor,
        loginWithGoogle,
        loginAdminWithCredentials,
        logout,
        updateUserProfile,
        primaryAdminCredential: PRIMARY_ADMIN_CREDENTIAL,
        adminTeam: teamMembers,
        addTeamMember,
        updateTeamMember,
        deleteTeamMember,
        skills,
        addSkill,
        updateSkill,
        deleteSkill,
        workshops,
        addWorkshop,
        updateWorkshop,
        deleteWorkshop,
        registerForWorkshop,
        proposals,
        submitProposal,
        adminReviewProposal,
        deleteProposal,
        revenueSharePercent,
        updateRevenueSharePercent,
        calculateSplit,
        courses,
        instructors,
        adminInstructors,
        addInstructor,
        updateInstructor,
        deleteInstructor,
        categories,
        addCourse,
        updateCourse,
        deleteCourse,
        toggleCourseStatus,
        addModule,
        updateModule,
        deleteModule,
        addLesson,
        updateLesson,
        deleteLesson,
        cart,
        addToCart,
        removeFromCart,
        clearCart,
        appliedCoupon,
        applyCoupon,
        removeCoupon,
        cartSubtotal,
        cartDiscount,
        cartTotal,
        orders,
        createOrder,
        submitPaymentProof,
        adminApproveOrder,
        adminRejectOrder,
        adminRefundOrder,
        enrollments,
        isEnrolled,
        getEnrollment,
        markLessonComplete,
        wishlist,
        toggleWishlist,
        siteSettings,
        updateSiteSettings,
        updateBankAccount,
        addBankAccount,
        deleteBankAccount,
        addCustomLink,
        updateCustomLink,
        deleteCustomLink,
        newsUpdates,
        addNewsUpdate,
        updateNewsUpdate,
        toggleNewsActive,
        deleteNewsUpdate,
        auditLogs,
        logAdminAction,
        coupons,
        addCoupon,
        toggleCouponActive,
        deleteCoupon,
        reviews,
        addReview,
        toggleApproveReview,
        deleteReview,
        studentsList,
        toggleBlockStudent,
        adminApproveInstructor,
        adminGrantCourseAccess,
        adminRevokeEnrollment,
        resetToFreshHandoverState,
        toast,
        showToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};
