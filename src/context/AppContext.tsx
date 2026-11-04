import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  User,
  AdminProfile,
  Course,
  Category,
  Instructor,
  Order,
  OrderItem,
  OrderStatus,
  Enrollment,
  Coupon,
  BankAccountSetting,
  SiteSettings,
  AuditLog,
  Review,
  ContactMessage,
  CartItem,
  Module,
  Lesson,
} from '../types';
import {
  PRIMARY_ADMIN_CREDENTIAL,
  ADMIN_TEAM,
  INITIAL_INSTRUCTORS,
  INITIAL_CATEGORIES,
  INITIAL_COURSES,
  INITIAL_BANK_SETTINGS,
  INITIAL_SITE_SETTINGS,
  INITIAL_COUPONS,
  DEFAULT_STUDENT_USER,
  INITIAL_ENROLLMENTS,
  INITIAL_ORDERS,
  INITIAL_AUDIT_LOGS,
  INITIAL_REVIEWS,
  INITIAL_MESSAGES,
  INITIAL_STUDENTS_LIST,
} from '../lib/mockData';

interface AppContextType {
  // Theme & Currency
  isDark: boolean;
  toggleDarkMode: () => void;
  currency: 'PKR' | 'USD';
  toggleCurrency: () => void;
  formatPrice: (pkrAmount: number) => string;

  // Auth & Roles
  currentUser: User | null;
  currentRole: 'visitor' | 'student' | 'admin';
  loginAsStudent: () => void;
  loginWithStudentCredentials: (email: string, pass: string, name?: string) => boolean;
  loginWithGoogle: () => Promise<void>;
  loginAdminWithCredentials: (email: string, pass: string) => { success: boolean; message: string };
  logout: () => void;
  updateUserProfile: (updates: Partial<User>) => void;
  primaryAdminCredential: typeof PRIMARY_ADMIN_CREDENTIAL;
  adminTeam: AdminProfile[];

  // Courses & Curriculum
  courses: Course[];
  instructors: Instructor[];
  categories: Category[];
  addCourse: (course: Omit<Course, 'id' | 'createdAt' | 'updatedAt' | 'studentsCount' | 'rating' | 'ratingCount'>) => void;
  updateCourse: (id: string, updates: Partial<Course>) => void;
  deleteCourse: (id: string) => void;
  toggleCourseStatus: (id: string) => void;
  addModule: (courseId: string, title: string) => void;
  updateModule: (courseId: string, moduleId: string, title: string) => void;
  deleteModule: (courseId: string, moduleId: string) => void;
  addLesson: (courseId: string, moduleId: string, lesson: Omit<Lesson, 'id' | 'order'>) => void;
  updateLesson: (courseId: string, moduleId: string, lessonId: string, updates: Partial<Lesson>) => void;
  deleteLesson: (courseId: string, moduleId: string, lessonId: string) => void;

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
  createOrder: (paymentMethod: string) => Order | null;
  submitPaymentProof: (orderId: string, proofUrl: string, transactionId: string) => void;
  adminApproveOrder: (orderId: string) => void;
  adminRejectOrder: (orderId: string, reason: string) => void;
  adminRefundOrder: (orderId: string) => void;

  // Enrollments & Learning
  enrollments: Enrollment[];
  isEnrolled: (courseId: string) => boolean;
  getEnrollment: (courseId: string) => Enrollment | undefined;
  markLessonComplete: (courseId: string, lessonId: string) => void;

  // Wishlist
  wishlist: string[];
  toggleWishlist: (courseId: string) => void;

  // Bank & Site Settings
  siteSettings: SiteSettings;
  updateSiteSettings: (settings: Partial<SiteSettings>) => void;
  updateBankAccount: (account: BankAccountSetting) => void;
  addBankAccount: (account: Omit<BankAccountSetting, 'id'>) => void;
  deleteBankAccount: (id: string) => void;

  // Audit Logs
  auditLogs: AuditLog[];
  logAdminAction: (action: string, target: string, details?: string) => void;

  // Coupons
  coupons: Coupon[];
  addCoupon: (coupon: Omit<Coupon, 'id' | 'usedCount'>) => void;
  toggleCouponActive: (id: string) => void;
  deleteCoupon: (id: string) => void;

  // Reviews
  reviews: Review[];
  addReview: (courseId: string, rating: number, comment: string) => void;
  toggleApproveReview: (id: string) => void;
  deleteReview: (id: string) => void;

  // Contact Messages
  messages: ContactMessage[];
  sendMessage: (name: string, email: string, subject: string, message: string) => void;
  updateMessageStatus: (id: string, status: 'new' | 'replied' | 'archived') => void;

  // Customers
  studentsList: User[];
  toggleBlockStudent: (uid: string) => void;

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
    console.error('Failed to store state:', err);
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
  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((curr) => (curr?.message === message ? null : curr));
    }, 4000);
  };

  // Auth & Roles
  const [currentUser, setCurrentUser] = useState<User | null>(() => getStored('current_user', DEFAULT_STUDENT_USER));

  const currentRole: 'visitor' | 'student' | 'admin' = currentUser
    ? currentUser.role === 'admin'
      ? 'admin'
      : 'student'
    : 'visitor';

  const loginAsStudent = () => {
    setCurrentUser(DEFAULT_STUDENT_USER);
    setStored('current_user', DEFAULT_STUDENT_USER);
    showToast(`Logged in as student (${DEFAULT_STUDENT_USER.name})`, 'success');
  };

  const loginWithStudentCredentials = (email: string, pass: string, name?: string) => {
    const studentUser: User = {
      uid: `usr_${Date.now()}`,
      name: name || email.split('@')[0],
      email: email.trim().toLowerCase(),
      phone: '+92 300 0000000',
      photoURL: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      role: 'student',
      city: 'Islamabad',
      country: 'Pakistan',
      createdAt: new Date().toISOString(),
      lastLogin: new Date().toISOString(),
      bio: 'Enthusiastic SkillSwap student.',
    };
    setCurrentUser(studentUser);
    setStored('current_user', studentUser);
    showToast(`Welcome to SkillSwap, ${studentUser.name}!`, 'success');
    return true;
  };

  const loginWithGoogle = async () => {
    try {
      // Mock / fallback google auth if offline or unconfigured
      const googleUser: User = {
        uid: `usr_google_${Date.now()}`,
        name: 'Google Verified Student',
        email: 'student.google@skillswap.edu',
        phone: '+92 321 0000000',
        photoURL: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
        role: 'student',
        city: 'Lahore',
        country: 'Pakistan',
        createdAt: new Date().toISOString(),
        lastLogin: new Date().toISOString(),
      };
      setCurrentUser(googleUser);
      setStored('current_user', googleUser);
      showToast('Signed in successfully with Google!', 'success');
    } catch (err) {
      showToast('Google sign in error', 'error');
    }
  };

  // Specific single admin credential enforcement per user request:
  // email: adminakillawap@gmail.com (also supporting fallback adminakillswap@gmail.com)
  // password: Asminakillswap499
  const loginAdminWithCredentials = (email: string, pass: string): { success: boolean; message: string } => {
    const cleanEmail = email.trim().toLowerCase();
    const isEmailValid =
      cleanEmail === PRIMARY_ADMIN_CREDENTIAL.email.toLowerCase() ||
      cleanEmail === PRIMARY_ADMIN_CREDENTIAL.fallbackEmail.toLowerCase();
    const isPassValid = pass.trim() === PRIMARY_ADMIN_CREDENTIAL.password;

    if (!isEmailValid) {
      return {
        success: false,
        message: 'Invalid Admin Email. Access is strictly restricted to authorized admin account.',
      };
    }

    if (!isPassValid) {
      return {
        success: false,
        message: 'Incorrect Admin Password. Access denied.',
      };
    }

    const adminUser: User = {
      uid: 'admin_master_1',
      name: PRIMARY_ADMIN_CREDENTIAL.name,
      email: PRIMARY_ADMIN_CREDENTIAL.email,
      phone: '+92 300 8472910',
      photoURL: PRIMARY_ADMIN_CREDENTIAL.avatar,
      role: 'admin',
      adminId: 'admin_master',
      city: 'Lahore',
      country: 'Pakistan',
      createdAt: '2026-01-01T00:00:00Z',
      lastLogin: new Date().toISOString(),
      bio: 'SkillSwap Master Administrator',
    };

    setCurrentUser(adminUser);
    setStored('current_user', adminUser);
    showToast(`Authenticated as SkillSwap Administrator (${PRIMARY_ADMIN_CREDENTIAL.email})`, 'success');
    return { success: true, message: 'Authentication successful' };
  };

  const logout = () => {
    setCurrentUser(null);
    setStored('current_user', null);
    showToast('Signed Out of SkillSwap', 'info');
  };

  const updateUserProfile = (updates: Partial<User>) => {
    if (!currentUser) return;
    const updated = { ...currentUser, ...updates };
    setCurrentUser(updated);
    setStored('current_user', updated);
    showToast('Profile updated successfully!', 'success');
  };

  // Data Collections
  const [courses, setCourses] = useState<Course[]>(() => getStored('courses', INITIAL_COURSES));
  const [instructors] = useState<Instructor[]>(INITIAL_INSTRUCTORS);
  const [categories, setCategories] = useState<Category[]>(() => getStored('categories', INITIAL_CATEGORIES));
  const [orders, setOrders] = useState<Order[]>(() => getStored('orders', INITIAL_ORDERS));
  const [enrollments, setEnrollments] = useState<Enrollment[]>(() => getStored('enrollments', INITIAL_ENROLLMENTS));
  const [coupons, setCoupons] = useState<Coupon[]>(() => getStored('coupons', INITIAL_COUPONS));
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(() => getStored('site_settings', INITIAL_SITE_SETTINGS));
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(() => getStored('audit_logs', INITIAL_AUDIT_LOGS));
  const [reviews, setReviews] = useState<Review[]>(() => getStored('reviews', INITIAL_REVIEWS));
  const [messages, setMessages] = useState<ContactMessage[]>(() => getStored('messages', INITIAL_MESSAGES));
  const [studentsList, setStudentsList] = useState<User[]>(() => getStored('students_list', INITIAL_STUDENTS_LIST));
  const [wishlist, setWishlist] = useState<string[]>(() => getStored('wishlist', ['course_ai_gemini']));
  const [cart, setCart] = useState<CartItem[]>(() => getStored('cart', []));
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);

  // Sync to LocalStorage
  useEffect(() => setStored('courses', courses), [courses]);
  useEffect(() => setStored('categories', categories), [categories]);
  useEffect(() => setStored('orders', orders), [orders]);
  useEffect(() => setStored('enrollments', enrollments), [enrollments]);
  useEffect(() => setStored('coupons', coupons), [coupons]);
  useEffect(() => setStored('site_settings', siteSettings), [siteSettings]);
  useEffect(() => setStored('audit_logs', auditLogs), [auditLogs]);
  useEffect(() => setStored('reviews', reviews), [reviews]);
  useEffect(() => setStored('messages', messages), [messages]);
  useEffect(() => setStored('students_list', studentsList), [studentsList]);
  useEffect(() => setStored('wishlist', wishlist), [wishlist]);
  useEffect(() => setStored('cart', cart), [cart]);

  // Audit Log helper
  const logAdminAction = (action: string, target: string, details?: string) => {
    const adminName = currentUser?.name || PRIMARY_ADMIN_CREDENTIAL.name;
    const adminEmail = currentUser?.email || PRIMARY_ADMIN_CREDENTIAL.email;
    const newLog: AuditLog = {
      id: `audit_${Date.now()}`,
      adminName,
      adminEmail,
      action,
      target,
      details,
      createdAt: new Date().toISOString(),
    };
    setAuditLogs((prev) => [newLog, ...prev]);
  };

  // Course actions
  const addCourse = (data: Omit<Course, 'id' | 'createdAt' | 'updatedAt' | 'studentsCount' | 'rating' | 'ratingCount'>) => {
    const newCourse: Course = {
      ...data,
      id: `course_${Date.now()}`,
      studentsCount: 0,
      rating: 5.0,
      ratingCount: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setCourses((prev) => [newCourse, ...prev]);
    logAdminAction('Course Created', newCourse.title, `Price: Rs. ${newCourse.price}`);
    showToast(`Masterclass "${newCourse.title}" created successfully!`, 'success');
  };

  const updateCourse = (id: string, updates: Partial<Course>) => {
    setCourses((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...updates, updatedAt: new Date().toISOString() } : c))
    );
    const existing = courses.find((c) => c.id === id);
    if (existing) {
      logAdminAction('Course Updated', existing.title, `Modified fields: ${Object.keys(updates).join(', ')}`);
    }
    showToast('Course updated successfully!', 'success');
  };

  const deleteCourse = (id: string) => {
    const course = courses.find((c) => c.id === id);
    setCourses((prev) => prev.filter((c) => c.id !== id));
    if (course) {
      logAdminAction('Course Deleted', course.title);
    }
    showToast('Course removed.', 'info');
  };

  const toggleCourseStatus = (id: string) => {
    setCourses((prev) =>
      prev.map((c) => {
        if (c.id === id) {
          const newStatus = c.status === 'published' ? 'draft' : 'published';
          logAdminAction(`Course status changed to ${newStatus}`, c.title);
          return { ...c, status: newStatus, updatedAt: new Date().toISOString() };
        }
        return c;
      })
    );
    showToast('Course status toggled.', 'info');
  };

  // Curriculum
  const addModule = (courseId: string, title: string) => {
    setCourses((prev) =>
      prev.map((c) => {
        if (c.id === courseId) {
          const newModule: Module = {
            id: `mod_${Date.now()}`,
            title,
            order: (c.modules?.length || 0) + 1,
            lessons: [],
          };
          const updatedModules = [...(c.modules || []), newModule];
          return { ...c, modules: updatedModules, modulesCount: updatedModules.length };
        }
        return c;
      })
    );
    showToast('Module added to curriculum.', 'success');
  };

  const updateModule = (courseId: string, moduleId: string, title: string) => {
    setCourses((prev) =>
      prev.map((c) => {
        if (c.id === courseId) {
          const updatedModules = c.modules.map((m) => (m.id === moduleId ? { ...m, title } : m));
          return { ...c, modules: updatedModules };
        }
        return c;
      })
    );
  };

  const deleteModule = (courseId: string, moduleId: string) => {
    setCourses((prev) =>
      prev.map((c) => {
        if (c.id === courseId) {
          const updatedModules = c.modules.filter((m) => m.id !== moduleId);
          const totalLessons = updatedModules.reduce((acc, m) => acc + (m.lessons?.length || 0), 0);
          return { ...c, modules: updatedModules, modulesCount: updatedModules.length, lessonsCount: totalLessons };
        }
        return c;
      })
    );
    showToast('Module deleted.', 'info');
  };

  const addLesson = (courseId: string, moduleId: string, lessonData: Omit<Lesson, 'id' | 'order'>) => {
    setCourses((prev) =>
      prev.map((c) => {
        if (c.id === courseId) {
          const updatedModules = c.modules.map((m) => {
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
          return { ...c, modules: updatedModules, lessonsCount: totalLessons };
        }
        return c;
      })
    );
    showToast('Lesson added.', 'success');
  };

  const updateLesson = (courseId: string, moduleId: string, lessonId: string, updates: Partial<Lesson>) => {
    setCourses((prev) =>
      prev.map((c) => {
        if (c.id === courseId) {
          const updatedModules = c.modules.map((m) => {
            if (m.id === moduleId) {
              return {
                ...m,
                lessons: m.lessons.map((l) => (l.id === lessonId ? { ...l, ...updates } : l)),
              };
            }
            return m;
          });
          return { ...c, modules: updatedModules };
        }
        return c;
      })
    );
    showToast('Lesson updated.', 'success');
  };

  const deleteLesson = (courseId: string, moduleId: string, lessonId: string) => {
    setCourses((prev) =>
      prev.map((c) => {
        if (c.id === courseId) {
          const updatedModules = c.modules.map((m) => {
            if (m.id === moduleId) {
              return { ...m, lessons: m.lessons.filter((l) => l.id !== lessonId) };
            }
            return m;
          });
          const totalLessons = updatedModules.reduce((acc, m) => acc + (m.lessons?.length || 0), 0);
          return { ...c, modules: updatedModules, lessonsCount: totalLessons };
        }
        return c;
      })
    );
    showToast('Lesson removed.', 'info');
  };

  // Cart operations
  const addToCart = (course: Course) => {
    if (cart.some((item) => item.courseId === course.id)) {
      showToast('Course is already in your cart!', 'info');
      return;
    }
    const instructor = instructors.find((i) => i.id === course.instructorId);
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

  const cartSubtotal = cart.reduce((sum, item) => sum + item.price, 0);

  const cartDiscount = appliedCoupon
    ? appliedCoupon.type === 'percent'
      ? Math.round((cartSubtotal * appliedCoupon.value) / 100)
      : Math.min(appliedCoupon.value, cartSubtotal)
    : 0;

  const cartTotal = Math.max(0, cartSubtotal - cartDiscount);

  const applyCoupon = (code: string) => {
    const found = coupons.find((c) => c.code.toUpperCase() === code.trim().toUpperCase() && c.active);
    if (!found) {
      return { success: false, message: 'Invalid or expired promo voucher.' };
    }
    if (found.usedCount >= found.usageLimit) {
      return { success: false, message: 'This coupon has reached maximum redemptions.' };
    }
    setAppliedCoupon(found);
    return {
      success: true,
      message: `Voucher applied: ${found.type === 'percent' ? `${found.value}% Off` : `Rs. ${found.value} Off`}!`,
    };
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
  };

  // Orders & Payment Workflow
  const createOrder = (paymentMethod: string): Order | null => {
    if (!currentUser) {
      loginAsStudent();
    }
    const userToCharge = currentUser || DEFAULT_STUDENT_USER;

    if (cart.length === 0) {
      showToast('Your cart is empty.', 'error');
      return null;
    }

    const orderNumber = `SWAP-${Math.floor(10000 + Math.random() * 90000)}`;
    const items: OrderItem[] = cart.map((c) => ({
      courseId: c.courseId,
      title: c.title,
      price: c.price,
      thumbnail: c.thumbnail,
    }));

    const newOrder: Order = {
      id: `ord_${Date.now()}`,
      orderNumber,
      userId: userToCharge.uid,
      userName: userToCharge.name,
      userEmail: userToCharge.email,
      userPhone: userToCharge.phone,
      items,
      subtotal: cartSubtotal,
      discount: cartDiscount,
      couponCode: appliedCoupon?.code,
      total: cartTotal,
      currency: 'PKR',
      status: 'pending_payment',
      paymentMethod,
      createdAt: new Date().toISOString(),
    };

    setOrders((prev) => [newOrder, ...prev]);
    clearCart();
    return newOrder;
  };

  const submitPaymentProof = (orderId: string, proofUrl: string, transactionId: string) => {
    setOrders((prev) =>
      prev.map((ord) => {
        if (ord.id === orderId) {
          return {
            ...ord,
            paymentProofUrl: proofUrl,
            transactionId: transactionId.trim(),
            status: 'under_review',
            submittedAt: new Date().toISOString(),
          };
        }
        return ord;
      })
    );
    showToast('Payment receipt uploaded! Your order is now Under Review.', 'success');
  };

  const adminApproveOrder = (orderId: string) => {
    const order = orders.find((o) => o.id === orderId);
    if (!order) return;

    const reviewerTag = `${PRIMARY_ADMIN_CREDENTIAL.email} (${PRIMARY_ADMIN_CREDENTIAL.name})`;

    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: 'approved',
              reviewedBy: reviewerTag,
              reviewedAt: new Date().toISOString(),
              rejectReason: undefined,
            }
          : o
      )
    );

    // Auto-create enrollments for each item in the order for this user
    order.items.forEach((item) => {
      const enrollmentId = `${order.userId}_${item.courseId}`;
      setEnrollments((prev) => {
        const exists = prev.some((e) => e.userId === order.userId && e.courseId === item.courseId);
        if (exists) return prev;
        const newEnrollment: Enrollment = {
          id: enrollmentId,
          userId: order.userId,
          courseId: item.courseId,
          orderId: order.orderNumber,
          progress: 0,
          completedLessons: [],
          enrolledAt: new Date().toISOString(),
          lastAccessedAt: new Date().toISOString(),
          certificateIssued: false,
        };
        return [...prev, newEnrollment];
      });

      // Increment course student count
      setCourses((prev) =>
        prev.map((c) => (c.id === item.courseId ? { ...c, studentsCount: c.studentsCount + 1 } : c))
      );
    });

    logAdminAction('Order Approved', `Order #${order.orderNumber} (Rs. ${order.total.toLocaleString()})`, `Unlocked courses for ${order.userName}`);
    showToast(`Order #${order.orderNumber} Approved! Course access unlocked for student.`, 'success');
  };

  const adminRejectOrder = (orderId: string, reason: string) => {
    const order = orders.find((o) => o.id === orderId);
    if (!order) return;

    const reviewerTag = `${PRIMARY_ADMIN_CREDENTIAL.email} (${PRIMARY_ADMIN_CREDENTIAL.name})`;

    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: 'rejected',
              reviewedBy: reviewerTag,
              reviewedAt: new Date().toISOString(),
              rejectReason: reason,
            }
          : o
      )
    );

    logAdminAction('Order Rejected', `Order #${order.orderNumber}`, `Reason: ${reason}`);
    showToast(`Order #${order.orderNumber} rejected with feedback.`, 'info');
  };

  const adminRefundOrder = (orderId: string) => {
    const order = orders.find((o) => o.id === orderId);
    if (!order) return;

    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: 'cancelled' } : o))
    );

    setEnrollments((prev) => prev.filter((e) => e.orderId !== order.orderNumber));
    logAdminAction('Order Refunded / Cancelled', `Order #${order.orderNumber}`);
    showToast(`Order #${order.orderNumber} marked as cancelled/refunded.`, 'info');
  };

  // Learning Progress & Completion
  const isEnrolled = (courseId: string): boolean => {
    if (!currentUser) return false;
    return enrollments.some((e) => e.userId === currentUser.uid && e.courseId === courseId);
  };

  const getEnrollment = (courseId: string): Enrollment | undefined => {
    if (!currentUser) return undefined;
    return enrollments.find((e) => e.userId === currentUser.uid && e.courseId === courseId);
  };

  const markLessonComplete = (courseId: string, lessonId: string) => {
    if (!currentUser) return;
    const course = courses.find((c) => c.id === courseId);
    if (!course) return;

    const totalLessons = course.modules?.reduce((acc, m) => acc + (m.lessons?.length || 0), 0) || 1;

    setEnrollments((prev) =>
      prev.map((e) => {
        if (e.userId === currentUser.uid && e.courseId === courseId) {
          const completed = e.completedLessons.includes(lessonId)
            ? e.completedLessons
            : [...e.completedLessons, lessonId];
          const progress = Math.min(100, Math.round((completed.length / totalLessons) * 100));

          const issued = progress === 100 || e.certificateIssued;
          const certId = issued ? e.certificateId || `SS-CERT-${Date.now().toString().slice(-6)}` : undefined;

          return {
            ...e,
            completedLessons: completed,
            progress,
            lastAccessedAt: new Date().toISOString(),
            certificateIssued: issued,
            certificateId: certId,
            certificateIssuedAt: issued ? e.certificateIssuedAt || new Date().toISOString() : undefined,
          };
        }
        return e;
      })
    );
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

  // Bank & Site settings
  const updateSiteSettings = (settings: Partial<SiteSettings>) => {
    setSiteSettings((prev) => ({ ...prev, ...settings }));
    logAdminAction('Site Settings Updated', 'General Configuration');
    showToast('Site settings updated.', 'success');
  };

  const updateBankAccount = (account: BankAccountSetting) => {
    setSiteSettings((prev) => ({
      ...prev,
      bankAccounts: prev.bankAccounts.map((b) => (b.id === account.id ? account : b)),
    }));
    logAdminAction('Bank Account Updated', `${account.method} (${account.accountTitle})`);
    showToast('Bank details updated.', 'success');
  };

  const addBankAccount = (account: Omit<BankAccountSetting, 'id'>) => {
    const newAcc: BankAccountSetting = {
      ...account,
      id: `bank_${Date.now()}`,
    };
    setSiteSettings((prev) => ({
      ...prev,
      bankAccounts: [...prev.bankAccounts, newAcc],
    }));
    logAdminAction('New Bank Account Added', newAcc.method);
    showToast('New bank payment method added.', 'success');
  };

  const deleteBankAccount = (id: string) => {
    const found = siteSettings.bankAccounts.find((b) => b.id === id);
    setSiteSettings((prev) => ({
      ...prev,
      bankAccounts: prev.bankAccounts.filter((b) => b.id !== id),
    }));
    if (found) logAdminAction('Bank Account Removed', found.method);
    showToast('Bank account removed.', 'info');
  };

  // Coupons
  const addCoupon = (data: Omit<Coupon, 'id' | 'usedCount'>) => {
    const newCoupon: Coupon = {
      ...data,
      id: `coup_${Date.now()}`,
      usedCount: 0,
    };
    setCoupons((prev) => [newCoupon, ...prev]);
    logAdminAction('Coupon Created', newCoupon.code, `${newCoupon.value}${newCoupon.type === 'percent' ? '%' : ' PKR'} off`);
    showToast(`Coupon ${newCoupon.code} created!`, 'success');
  };

  const toggleCouponActive = (id: string) => {
    setCoupons((prev) =>
      prev.map((c) => {
        if (c.id === id) {
          const next = !c.active;
          logAdminAction(`Coupon ${c.code} ${next ? 'Activated' : 'Deactivated'}`, c.code);
          return { ...c, active: next };
        }
        return c;
      })
    );
  };

  const deleteCoupon = (id: string) => {
    const c = coupons.find((item) => item.id === id);
    setCoupons((prev) => prev.filter((item) => item.id !== id));
    if (c) logAdminAction('Coupon Deleted', c.code);
    showToast('Coupon removed.', 'info');
  };

  // Reviews
  const addReview = (courseId: string, rating: number, comment: string) => {
    if (!currentUser) return;
    const newReview: Review = {
      id: `rev_${Date.now()}`,
      courseId,
      userId: currentUser.uid,
      userName: currentUser.name,
      userAvatar: currentUser.photoURL,
      rating,
      comment,
      approved: false,
      createdAt: new Date().toISOString(),
    };
    setReviews((prev) => [newReview, ...prev]);
    showToast('Review submitted! It will appear after admin review.', 'info');
  };

  const toggleApproveReview = (id: string) => {
    setReviews((prev) =>
      prev.map((r) => {
        if (r.id === id) {
          const next = !r.approved;
          logAdminAction(`Review ${next ? 'Approved' : 'Unapproved'}`, `Review by ${r.userName}`);
          return { ...r, approved: next };
        }
        return r;
      })
    );
    showToast('Review status updated.', 'success');
  };

  const deleteReview = (id: string) => {
    setReviews((prev) => prev.filter((r) => r.id !== id));
    logAdminAction('Review Deleted', `Review ID: ${id}`);
    showToast('Review deleted.', 'info');
  };

  // Messages
  const sendMessage = (name: string, email: string, subject: string, message: string) => {
    const newMsg: ContactMessage = {
      id: `msg_${Date.now()}`,
      name,
      email,
      subject,
      message,
      status: 'new',
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [newMsg, ...prev]);
    showToast('Thank you! Your message has been received by SkillSwap support.', 'success');
  };

  const updateMessageStatus = (id: string, status: 'new' | 'replied' | 'archived') => {
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, status } : m))
    );
    showToast(`Message marked as ${status}.`, 'info');
  };

  // Students
  const toggleBlockStudent = (uid: string) => {
    setStudentsList((prev) =>
      prev.map((s) => {
        if (s.uid === uid) {
          const nextBlocked = !s.blocked;
          logAdminAction(`${nextBlocked ? 'Blocked' : 'Unblocked'} Student`, s.name, s.email);
          return { ...s, blocked: nextBlocked };
        }
        return s;
      })
    );
    showToast('Student access status updated.', 'info');
  };

  return (
    <AppContext.Provider
      value={{
        isDark,
        toggleDarkMode,
        currency,
        toggleCurrency,
        formatPrice,
        currentUser,
        currentRole,
        loginAsStudent,
        loginWithStudentCredentials,
        loginWithGoogle,
        loginAdminWithCredentials,
        logout,
        updateUserProfile,
        primaryAdminCredential: PRIMARY_ADMIN_CREDENTIAL,
        adminTeam: ADMIN_TEAM,
        courses,
        instructors,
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
        messages,
        sendMessage,
        updateMessageStatus,
        studentsList,
        toggleBlockStudent,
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
