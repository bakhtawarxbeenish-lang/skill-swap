export type UserRole = 'visitor' | 'student' | 'instructor' | 'admin';

export interface AdminProfile {
  id: string;
  name: string;
  email?: string;
  roleTitle: string;
  specialty?: string;
  bio?: string;
  avatar: string;
  order?: number;
  active?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface User {
  uid: string;
  name: string;
  email: string;
  phone: string;
  photoURL: string;
  role: UserRole;
  adminId?: string;
  city?: string;
  country?: string;
  blocked?: boolean;
  createdAt: string;
  lastLogin: string;
  bio?: string;
  // Instructor specific fields
  skills?: string[];
  experienceYears?: number;
  teachingSubjects?: string[];
  instructorBio?: string;
  approvedInstructor?: boolean;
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
  duration: string;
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
  uid?: string;
  name: string;
  title: string;
  avatar: string;
  bio: string;
  skills?: string[];
  teachingSubjects?: string[];
  experienceYears?: number;
  approved?: boolean;
  rating: number;
  studentsCount: number;
  coursesCount: number;
  createdAt?: string;
  updatedAt?: string;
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
  progress: number;
  completedLessons: string[];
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
  method: string;
  accountTitle: string;
  accountNumber: string;
  bankName?: string;
  branchCode?: string;
  iban?: string;
  instructions: string;
  enabled: boolean;
  badge?: string;
}

export interface NewsUpdate {
  id: string;
  title: string;
  message: string;
  badge: string;
  linkLabel?: string;
  linkUrl?: string;
  active: boolean;
  createdAt: string;
  createdBy?: string;
}

export interface CustomLink {
  id: string;
  label: string;
  url: string;
  placement: 'customer' | 'footer' | 'both';
  active: boolean;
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
  customLinks?: CustomLink[];
  revenueSharePercent?: number; // Admin share percentage (10% to 15%, default 12)
  instructorsSeeded?: boolean; // Marks whether starter instructors have been seeded into Firestore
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

export interface CartItem {
  courseId: string;
  title: string;
  slug: string;
  price: number;
  discountPrice?: number;
  thumbnail: string;
  instructorName: string;
  itemType?: 'course' | 'workshop';
}

export interface Skill {
  id: string;
  title: string;
  category: string;
  description?: string;
  level?: string;
  icon?: string;
  competencies: string[];
  status: 'active' | 'archived';
  popular?: boolean;
  order?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Workshop {
  id: string;
  title: string;
  description?: string;
  schedule?: string;
  duration?: string;
  instructorId?: string;
  instructorName?: string;
  price?: number;
  format?: 'Live Online' | 'In-Person' | 'Hybrid' | 'Recorded + Q&A';
  capacity?: number;
  registeredCount?: number;
  status: 'upcoming' | 'completed' | 'cancelled';
  topics?: string[];
  prerequisites?: string[];
  isPlaceholder?: boolean;
  createdAt: string;
  updatedAt: string;
}

export type ProposalStatus = 'pending_review' | 'approved' | 'rejected';

export interface InstructorProposal {
  id: string;
  instructorId: string;
  instructorName: string;
  instructorEmail: string;
  type: 'course' | 'workshop';
  title: string;
  description: string;
  targetAudience?: string;
  learningOutcomes?: string[];
  proposedPrice: number;
  scheduleProposal?: string;
  status: ProposalStatus;
  adminNotes?: string;
  approvedOfferingId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface RevenueSettings {
  platformSharePercent: number; // between 10 and 15
  instructorSharePercent: number;
  updatedAt: string;
  updatedBy: string;
}
