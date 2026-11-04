export type UserRole = 'visitor' | 'student' | 'admin';

export interface AdminProfile {
  id: string;
  name: string;
  email: string;
  roleTitle: string;
  avatar: string;
}

export interface User {
  uid: string;
  name: string;
  email: string;
  phone: string;
  photoURL: string;
  role: UserRole;
  adminId?: string; // which admin profile if admin
  city?: string;
  country?: string;
  blocked?: boolean;
  createdAt: string;
  lastLogin: string;
  bio?: string;
}

export interface LessonResource {
  id: string;
  title: string;
  type: 'pdf' | 'code' | 'link';
  url: string;
  size?: string;
}

export interface Lesson {
  id: string;
  title: string;
  order: number;
  videoUrl: string;
  duration: string; // e.g. "12:45"
  durationSeconds: number;
  isFreePreview: boolean;
  notes?: string;
  resources?: LessonResource[];
}

export interface Module {
  id: string;
  title: string;
  order: number;
  lessons: Lesson[];
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string;
  description: string;
  courseCount: number;
}

export interface Instructor {
  id: string;
  name: string;
  title: string;
  avatar: string;
  bio: string;
  rating: number;
  studentsCount: number;
  coursesCount: number;
}

export interface Review {
  id: string;
  courseId: string;
  userId: string;
  userName: string;
  userAvatar: string;
  rating: number;
  comment: string;
  approved: boolean;
  createdAt: string;
}

export interface Course {
  id: string;
  title: string;
  slug: string;
  description: string;
  shortDescription: string;
  price: number;
  discountPrice?: number;
  categoryId: string;
  instructorId: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced' | 'All Levels';
  language: string;
  thumbnail: string;
  introVideoUrl?: string;
  status: 'draft' | 'published';
  rating: number;
  ratingCount: number;
  studentsCount: number;
  durationHours: number;
  modulesCount: number;
  lessonsCount: number;
  modules: Module[];
  highlights: string[];
  requirements: string[];
  tags: string[];
  isFeatured?: boolean;
  createdAt: string;
  updatedAt: string;
}

export type OrderStatus = 'pending_payment' | 'under_review' | 'approved' | 'rejected' | 'cancelled';

export interface OrderItem {
  courseId: string;
  title: string;
  price: number;
  thumbnail: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  userName: string;
  userEmail: string;
  userPhone: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  couponCode?: string;
  total: number;
  currency: 'PKR' | 'USD';
  status: OrderStatus;
  paymentMethod: string;
  paymentProofUrl?: string;
  transactionId?: string;
  submittedAt?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  rejectReason?: string;
  createdAt: string;
}

export interface Enrollment {
  id: string; // `${userId}_${courseId}`
  userId: string;
  courseId: string;
  orderId: string;
  progress: number; // 0 to 100
  completedLessons: string[]; // lesson ids
  enrolledAt: string;
  lastAccessedAt: string;
  certificateIssued?: boolean;
  certificateId?: string;
  certificateIssuedAt?: string;
}

export interface Coupon {
  id: string;
  code: string;
  type: 'percent' | 'fixed';
  value: number;
  expiresAt: string;
  usageLimit: number;
  usedCount: number;
  active: boolean;
}

export interface BankAccountSetting {
  id: string;
  method: string; // 'Bank Transfer', 'JazzCash', 'EasyPaisa'
  accountTitle: string;
  accountNumber: string;
  bankName?: string;
  branchCode?: string;
  iban?: string;
  instructions: string;
  enabled: boolean;
  badge?: string;
}

export interface SiteSettings {
  siteName: string;
  supportEmail: string;
  supportPhone: string;
  whatsappNumber: string;
  whatsappMessage: string;
  bankAccounts: BankAccountSetting[];
  heroHeadline: string;
  heroSubheadline: string;
  footerDescription?: string;
  twitterUrl?: string;
  linkedinUrl?: string;
  githubUrl?: string;
  youtubeUrl?: string;
  instagramUrl?: string;
  copyrightText?: string;
  paymentAssurance1?: string;
  paymentAssurance2?: string;
}

export interface AuditLog {
  id: string;
  adminEmail: string;
  adminName: string;
  action: string;
  target: string;
  createdAt: string;
  details?: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'new' | 'replied' | 'archived';
  createdAt: string;
}

export interface CartItem {
  courseId: string;
  title: string;
  slug: string;
  price: number;
  discountPrice?: number;
  thumbnail: string;
  instructorName: string;
}
