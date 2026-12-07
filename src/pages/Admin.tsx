import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { isAuthorizedAdminEmail } from '../utils/platformLogic';
import { parseVideoSource } from '../utils/videoUrlParser';
import { compressAvatarFile } from '../utils/imageCompressor';
import { SmartVideoPlayer } from '../components/video/SmartVideoPlayer';
import { AnimatedDotsMenuIcon } from '../components/ui/AnimatedDotsMenuIcon';
import { BrandLogo } from '../components/ui/BrandLogo';
import {
  LayoutDashboard,
  ShoppingBag,
  BookOpen,
  Users,
  Tag,
  MessageSquare,
  Settings,
  ShieldCheck,
  Check,
  X,
  Search,
  Plus,
  Eye,
  Trash2,
  Edit,
  DollarSign,
  TrendingUp,
  AlertTriangle,
  Layers,
  KeyRound,
  LogOut,
  Megaphone,
  Link2,
  ExternalLink,
  Star,
  PlayCircle,
  Unlock,
  Video,
  Home as HomeIcon,
  Upload,
  Image as ImageIcon,
  UserCheck,
  Sparkles,
  Calendar,
  Percent,
  CheckCircle2,
  FileCheck,
  GraduationCap,
  RotateCcw,
} from 'lucide-react';
import { Order, NewsUpdate, CustomLink, AdminProfile, Skill, Workshop } from '../types';

export const Admin: React.FC = () => {
  const {
    currentUser,
    currentRole,
    loginAdminWithCredentials,
    logout,
    formatPrice,
    orders,
    courses,
    instructors,
    adminInstructors,
    addInstructor,
    updateInstructor,
    deleteInstructor,
    categories,
    studentsList,
    enrollments,
    coupons,
    reviews,
    newsUpdates,
    siteSettings,
    updateSiteSettings,
    auditLogs,
    adminApproveOrder,
    adminRejectOrder,
    adminRefundOrder,
    adminGrantCourseAccess,
    adminRevokeEnrollment,
    addCourse,
    updateCourse,
    deleteCourse,
    toggleCourseStatus,
    addModule,
    deleteModule,
    addLesson,
    updateLesson,
    deleteLesson,
    addCoupon,
    toggleCouponActive,
    deleteCoupon,
    toggleApproveReview,
    deleteReview,
    addNewsUpdate,
    updateNewsUpdate,
    toggleNewsActive,
    deleteNewsUpdate,
    addCustomLink,
    updateCustomLink,
    deleteCustomLink,
    toggleBlockStudent,
    adminApproveInstructor,
    updateBankAccount,
    addBankAccount,
    deleteBankAccount,
    adminTeam,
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
    proposals,
    adminReviewProposal,
    deleteProposal,
    revenueSharePercent,
    updateRevenueSharePercent,
    calculateSplit,
    resetToFreshHandoverState,
    showToast,
  } = useApp();

  // Admin authentication state
  const [adminEmailInput, setAdminEmailInput] = useState('');
  const [adminPasswordInput, setAdminPasswordInput] = useState('');
  const [adminAuthError, setAdminAuthError] = useState('');
  const [isAdminLoggingIn, setIsAdminLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState<
    | 'dashboard'
    | 'orders'
    | 'proposals'
    | 'courses'
    | 'curriculum'
    | 'instructors_manage'
    | 'services_manage'
    | 'customers'
    | 'coupons'
    | 'reviews'
    | 'news_links'
    | 'team'
    | 'settings'
    | 'audit'
  >('dashboard');

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Test inline online video player modal inside Admin
  const [adminPreviewVideo, setAdminPreviewVideo] = useState<{ title: string; url: string } | null>(null);

  // Filter orders
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('all');
  const [orderSearch, setOrderSearch] = useState('');
  const [selectedOrderForReview, setSelectedOrderForReview] = useState<Order | null>(null);
  const [rejectReasonInput, setRejectReasonInput] = useState('');
  const [showRejectModal, setShowRejectModal] = useState(false);

  // Manual student course grant selector per user
  const [grantCourseSelection, setGrantCourseSelection] = useState<Record<string, string>>({});
  const [studentSearch, setStudentSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState<
    'all' | 'instructors' | 'pending_instructors' | 'students'
  >('all');

  // Comprehensive Course Form State (Pictures, External Video Links, Details)
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [editingCourseId, setEditingCourseId] = useState<string | null>(null);
  const [courseFormTitle, setCourseFormTitle] = useState('');
  const [courseFormSlug, setCourseFormSlug] = useState('');
  const [courseFormPrice, setCourseFormPrice] = useState(6500);
  const [courseFormDiscountPrice, setCourseFormDiscountPrice] = useState(4900);
  const [courseFormCat, setCourseFormCat] = useState('cat_web');
  const [courseFormLevel, setCourseFormLevel] = useState<'Beginner' | 'Intermediate' | 'Advanced' | 'All Levels'>('All Levels');
  const [courseFormDuration, setCourseFormDuration] = useState(32);
  const [courseFormThumbnail, setCourseFormThumbnail] = useState(
    'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&auto=format&fit=crop&q=80'
  );
  const [courseFormVideoUrl, setCourseFormVideoUrl] = useState(
    'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'
  );
  const [courseFormShortDesc, setCourseFormShortDesc] = useState('');
  const [courseFormFullDesc, setCourseFormFullDesc] = useState('');
  const [courseFormHighlights, setCourseFormHighlights] = useState('Production-grade projects, Verifiable Certificate, Mentor Support');
  const [courseFormRequirements, setCourseFormRequirements] = useState('Basic computer and internet knowledge');
  const [courseFormStatus, setCourseFormStatus] = useState<'published' | 'draft'>('published');
  const [courseFormInstructor, setCourseFormInstructor] = useState('inst_1');

  // Curriculum builder active course + Add/Edit Lesson state
  const [selectedCourseForCurriculum, setSelectedCourseForCurriculum] = useState<string>(courses[0]?.id || '');
  const [newModuleTitle, setNewModuleTitle] = useState('');
  const [activeModuleForLesson, setActiveModuleForLesson] = useState<string | null>(null);
  const [newLessonTitle, setNewLessonTitle] = useState('');
  const [newLessonDuration, setNewLessonDuration] = useState('15:00');
  const [newLessonVideoUrl, setNewLessonVideoUrl] = useState('');
  const [newLessonIsFree, setNewLessonIsFree] = useState(false);

  const [editingLessonCtx, setEditingLessonCtx] = useState<{ moduleId: string; lessonId: string } | null>(null);
  const [editLessonTitle, setEditLessonTitle] = useState('');
  const [editLessonDuration, setEditLessonDuration] = useState('');
  const [editLessonVideoUrl, setEditLessonVideoUrl] = useState('');
  const [editLessonIsFree, setEditLessonIsFree] = useState(false);

  // New Coupon Modal
  const [showCouponModal, setShowCouponModal] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [couponType, setCouponType] = useState<'percent' | 'fixed'>('percent');
  const [couponValue, setCouponValue] = useState(25);
  const [couponLimit, setCouponLimit] = useState(100);

  // Bank & Payment Accounts Form State
  const [showBankModal, setShowBankModal] = useState(false);
  const [editingBankId, setEditingBankId] = useState<string | null>(null);
  const [bankMethod, setBankMethod] = useState('');
  const [bankBankName, setBankBankName] = useState('');
  const [bankTitle, setBankTitle] = useState('');
  const [bankNumber, setBankNumber] = useState('');
  const [bankIban, setBankIban] = useState('');
  const [bankBranch, setBankBranch] = useState('');
  const [bankInstructions, setBankInstructions] = useState('');
  const [bankBadge, setBankBadge] = useState('Direct IBFT');
  const [bankEnabled, setBankEnabled] = useState(true);

  // Latest News & Custom Links State
  const [editingNewsId, setEditingNewsId] = useState<string | null>(null);
  const [newsTitle, setNewsTitle] = useState('');
  const [newsBadge, setNewsBadge] = useState('Announcement');
  const [newsMessage, setNewsMessage] = useState('');
  const [newsLinkLabel, setNewsLinkLabel] = useState('');
  const [newsLinkUrl, setNewsLinkUrl] = useState('');
  const [newsActive, setNewsActive] = useState(true);

  const [editingLinkId, setEditingLinkId] = useState<string | null>(null);
  const [linkLabel, setLinkLabel] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [linkPlacement, setLinkPlacement] = useState<'customer' | 'footer' | 'both'>('both');
  const [linkActive, setLinkActive] = useState(true);

  // Core Team Behind SkillSwap State
  const [editingTeamId, setEditingTeamId] = useState<string | null>(null);
  const [teamName, setTeamName] = useState('');
  const [teamRoleTitle, setTeamRoleTitle] = useState('');
  const [teamSpecialty, setTeamSpecialty] = useState('');
  const [teamBio, setTeamBio] = useState('');
  const [teamEmail, setTeamEmail] = useState('');
  const [teamAvatar, setTeamAvatar] = useState('');
  const [teamOrder, setTeamOrder] = useState<number>(adminTeam.length + 1);
  const [teamActive, setTeamActive] = useState(true);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);

  // Storefront Hero, Footer & Social Links Form State
  const [heroHeadlineInput, setHeroHeadlineInput] = useState(siteSettings.heroHeadline || '');
  const [heroSubheadlineInput, setHeroSubheadlineInput] = useState(siteSettings.heroSubheadline || '');
  const [footerDescInput, setFooterDescInput] = useState(siteSettings.footerDescription || '');
  const [twitterInput, setTwitterInput] = useState(siteSettings.twitterUrl || '');
  const [linkedinInput, setLinkedinInput] = useState(siteSettings.linkedinUrl || '');
  const [githubInput, setGithubInput] = useState(siteSettings.githubUrl || '');
  const [youtubeInput, setYoutubeInput] = useState(siteSettings.youtubeUrl || '');
  const [instagramInput, setInstagramInput] = useState(siteSettings.instagramUrl || '');
  const [supportEmailInput, setSupportEmailInput] = useState(siteSettings.supportEmail || '');
  const [supportPhoneInput, setSupportPhoneInput] = useState(siteSettings.supportPhone || '');
  const [whatsappNumberInput, setWhatsappNumberInput] = useState(siteSettings.whatsappNumber || '');
  const [whatsappMessageInput, setWhatsappMessageInput] = useState(siteSettings.whatsappMessage || '');
  const [assurance1Input, setAssurance1Input] = useState(siteSettings.paymentAssurance1 || '');
  const [assurance2Input, setAssurance2Input] = useState(siteSettings.paymentAssurance2 || '');
  const [copyrightInput, setCopyrightInput] = useState(siteSettings.copyrightText || '');

  // Proposals Review & Revenue Share State
  const [proposalNotesMap, setProposalNotesMap] = useState<Record<string, string>>({});
  const [draftSharePercent, setDraftSharePercent] = useState<number>(revenueSharePercent);

  // Skills Management State
  const [editingSkillId, setEditingSkillId] = useState<string | null>(null);
  const [skillTitle, setSkillTitle] = useState('');
  const [skillCategory, setSkillCategory] = useState('Engineering');
  const [skillLevel, setSkillLevel] = useState('All Levels');
  const [skillDesc, setSkillDesc] = useState('');
  const [skillCompetencies, setSkillCompetencies] = useState('');
  const [skillStatus, setSkillStatus] = useState<'active' | 'archived'>('active');

  // Workshops Management State
  const [editingWorkshopId, setEditingWorkshopId] = useState<string | null>(null);
  const [wsTitle, setWsTitle] = useState('');
  const [wsDesc, setWsDesc] = useState('');
  const [wsSchedule, setWsSchedule] = useState('');
  const [wsDuration, setWsDuration] = useState('3 Hours');
  const [wsInstructorName, setWsInstructorName] = useState('Dr. Shahmeer Ahmed');
  const [wsPrice, setWsPrice] = useState<number>(2000);
  const [wsFormat, setWsFormat] = useState<'Live Online' | 'In-Person' | 'Hybrid' | 'Recorded + Q&A'>('Live Online');
  const [wsCapacity, setWsCapacity] = useState<number>(40);
  const [wsTopics, setWsTopics] = useState('');
  const [wsStatus, setWsStatus] = useState<'upcoming' | 'completed' | 'cancelled'>('upcoming');
  const [wsIsPlaceholder, setWsIsPlaceholder] = useState(false);

  // Admin Instructors Directory Management State (seeded + custom + registered)
  const [instructorSearch, setInstructorSearch] = useState('');
  const [showInstructorModal, setShowInstructorModal] = useState(false);
  const [editingInstructorId, setEditingInstructorId] = useState<string | null>(null);
  const [instName, setInstName] = useState('');
  const [instTitle, setInstTitle] = useState('');
  const [instBio, setInstBio] = useState('');
  const [instAvatar, setInstAvatar] = useState(
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80'
  );
  const [instSkillsInput, setInstSkillsInput] = useState('');
  const [instSubjectsInput, setInstSubjectsInput] = useState('');
  const [instExpYears, setInstExpYears] = useState<number>(3);
  const [instRating, setInstRating] = useState<number>(4.9);
  const [instStudentsCount, setInstStudentsCount] = useState<number>(0);
  const [instApproved, setInstApproved] = useState<boolean>(true);
  const [confirmDeleteInstructorId, setConfirmDeleteInstructorId] = useState<string | null>(null);

  // Fresh Handover Reset Confirmation Modal State
  const [showHandoverResetModal, setShowHandoverResetModal] = useState(false);
  const [isResettingHandover, setIsResettingHandover] = useState(false);

  useEffect(() => {
    setDraftSharePercent(revenueSharePercent);
  }, [revenueSharePercent]);

  // Keep local form values synchronized when Firestore siteSettings update in real time
  useEffect(() => {
    setHeroHeadlineInput(siteSettings.heroHeadline || '');
    setHeroSubheadlineInput(siteSettings.heroSubheadline || '');
    setFooterDescInput(siteSettings.footerDescription || '');
    setTwitterInput(siteSettings.twitterUrl || '');
    setLinkedinInput(siteSettings.linkedinUrl || '');
    setGithubInput(siteSettings.githubUrl || '');
    setYoutubeInput(siteSettings.youtubeUrl || '');
    setInstagramInput(siteSettings.instagramUrl || '');
    setSupportEmailInput(siteSettings.supportEmail || '');
    setSupportPhoneInput(siteSettings.supportPhone || '');
    setWhatsappNumberInput(siteSettings.whatsappNumber || '');
    setWhatsappMessageInput(siteSettings.whatsappMessage || '');
    setAssurance1Input(siteSettings.paymentAssurance1 || '');
    setAssurance2Input(siteSettings.paymentAssurance2 || '');
    setCopyrightInput(siteSettings.copyrightText || '');
  }, [siteSettings]);

  // Handle Admin Gateway Sign In
  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminAuthError('');
    setIsAdminLoggingIn(true);
    try {
      const res = await loginAdminWithCredentials(adminEmailInput, adminPasswordInput);
      if (!res.success) {
        setAdminAuthError(res.message);
      } else {
        setAdminEmailInput('');
        setAdminPasswordInput('');
      }
    } finally {
      setIsAdminLoggingIn(false);
    }
  };

  // CHECK: Strictly enforce verified authorized administrator allowlist
  const isAuthorizedAdmin =
    currentRole === 'admin' &&
    Boolean(currentUser) &&
    isAuthorizedAdminEmail(currentUser?.email);

  if (!isAuthorizedAdmin) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-3xl p-6 sm:p-8 bg-white dark:bg-[#121B1A] border border-[#0F4C45]/20 shadow-2xl space-y-6 text-center">
          <BrandLogo size="xl" className="mx-auto ring-8 ring-[#14B8A6]/15" />

          <div className="space-y-1">
            <h1 className="text-2xl font-black tracking-tight text-[#0F4C45] dark:text-[#FAF8F5]">
              SkillSwap Admin Gate
            </h1>
            <p className="text-xs text-[#1E282A]/70 dark:text-[#E7F3F0]/70">
              Access restricted strictly to authorized SkillSwap administrator accounts.
            </p>
          </div>

          {adminAuthError && (
            <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300 font-medium text-left">
              {adminAuthError}
            </div>
          )}

          <form onSubmit={handleAdminLogin} className="space-y-4 text-xs text-left">
            <div>
              <label className="block text-[#0F4C45] dark:text-[#E7F3F0] font-bold mb-1.5">
                Admin Email
              </label>
              <input
                type="email"
                value={adminEmailInput}
                onChange={(e) => setAdminEmailInput(e.target.value)}
                placeholder="name@example.com"
                required
                className="w-full p-3 rounded-xl bg-[#FAF8F5] dark:bg-black/50 border border-[#0F4C45]/20 dark:border-white/10 text-[#1E282A] dark:text-white font-mono focus:ring-2 focus:ring-[#0F4C45] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[#0F4C45] dark:text-[#E7F3F0] font-bold mb-1.5">
                Password
              </label>
              <input
                type="password"
                value={adminPasswordInput}
                onChange={(e) => setAdminPasswordInput(e.target.value)}
                placeholder="••••••••••••"
                required
                className="w-full p-3 rounded-xl bg-[#FAF8F5] dark:bg-black/50 border border-[#0F4C45]/20 dark:border-white/10 text-[#1E282A] dark:text-white focus:ring-2 focus:ring-[#0F4C45] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={isAdminLoggingIn}
              className="w-full py-3.5 rounded-full font-bold text-xs bg-[#0F4C45] hover:bg-[#0A3732] disabled:opacity-50 text-white shadow-lg shadow-[#0F4C45]/25 transition-all flex items-center justify-center gap-2 mt-2"
            >
              <KeyRound className="w-4 h-4" />
              <span>{isAdminLoggingIn ? 'Verifying Credentials...' : 'Sign In to Admin Panel'}</span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Calculate dashboard stats
  const totalSalesAmount = orders
    .filter((o) => o.status === 'approved')
    .reduce((sum, o) => sum + o.total, 0);

  const underReviewOrders = orders.filter((o) => o.status === 'under_review');

  const filteredOrders = orders.filter((o) => {
    if (orderStatusFilter !== 'all' && o.status !== orderStatusFilter) return false;
    if (orderSearch.trim()) {
      const q = orderSearch.toLowerCase();
      const matchNum = o.orderNumber.toLowerCase().includes(q);
      const matchUser = o.userName.toLowerCase().includes(q);
      const matchTid = o.transactionId?.toLowerCase().includes(q);
      if (!matchNum && !matchUser && !matchTid) return false;
    }
    return true;
  });

  const handleSaveCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseFormTitle.trim()) return;

    const highlightsArr = courseFormHighlights
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    const reqsArr = courseFormRequirements
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    if (editingCourseId) {
      updateCourse(editingCourseId, {
        title: courseFormTitle.trim(),
        slug: courseFormSlug.trim() || courseFormTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        price: Number(courseFormPrice),
        discountPrice: Number(courseFormDiscountPrice) || undefined,
        categoryId: courseFormCat,
        level: courseFormLevel,
        durationHours: Number(courseFormDuration) || 20,
        thumbnail: courseFormThumbnail.trim(),
        introVideoUrl: courseFormVideoUrl.trim() || undefined,
        shortDescription: courseFormShortDesc.trim(),
        description: courseFormFullDesc.trim() || courseFormShortDesc.trim(),
        highlights: highlightsArr.length > 0 ? highlightsArr : ['Hands-on Projects', 'Verifiable Certificate'],
        requirements: reqsArr.length > 0 ? reqsArr : ['Basic computer familiarity'],
        status: courseFormStatus,
        instructorId: courseFormInstructor,
      });
      showToast('Masterclass updated successfully with full media and details!', 'success');
    } else {
      addCourse({
        title: courseFormTitle.trim(),
        slug: courseFormSlug.trim() || courseFormTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        price: Number(courseFormPrice),
        discountPrice: Number(courseFormDiscountPrice) || undefined,
        categoryId: courseFormCat,
        level: courseFormLevel,
        durationHours: Number(courseFormDuration) || 25,
        thumbnail: courseFormThumbnail.trim() || 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&auto=format&fit=crop&q=80',
        introVideoUrl: courseFormVideoUrl.trim() || 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        shortDescription: courseFormShortDesc.trim(),
        description: courseFormFullDesc.trim() || courseFormShortDesc.trim(),
        highlights: highlightsArr.length > 0 ? highlightsArr : ['Hands-on Projects', 'Verifiable Certificate'],
        requirements: reqsArr.length > 0 ? reqsArr : ['Basic computer familiarity'],
        status: courseFormStatus,
        instructorId: courseFormInstructor,
        language: 'Urdu & English',
        modulesCount: 1,
        lessonsCount: 1,
        modules: [
          {
            id: `mod_${Date.now()}`,
            title: 'Module 1: Orientation & Foundations',
            order: 1,
            lessons: [
              {
                id: `les_${Date.now()}`,
                title: 'Introduction & Architecture Overview',
                order: 1,
                videoUrl: courseFormVideoUrl.trim() || 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
                duration: '12:00',
                durationSeconds: 720,
                isFreePreview: true,
              },
            ],
          },
        ],
        tags: ['New Masterclass', 'SkillSwap'],
      });
      showToast('New Masterclass created with full pictures and video details!', 'success');
    }

    setShowCourseModal(false);
    setEditingCourseId(null);
  };

  const handleCreateCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode.trim()) return;
    addCoupon({
      code: couponCode.trim().toUpperCase(),
      type: couponType,
      value: Number(couponValue),
      expiresAt: '2026-12-31T23:59:59Z',
      usageLimit: Number(couponLimit),
      active: true,
    });
    setShowCouponModal(false);
    setCouponCode('');
  };

  const handleSaveBank = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bankMethod.trim() || !bankTitle.trim() || !bankNumber.trim()) {
      showToast('Please fill all required bank fields.', 'error');
      return;
    }

    if (editingBankId) {
      updateBankAccount({
        id: editingBankId,
        method: bankMethod.trim(),
        accountTitle: bankTitle.trim(),
        accountNumber: bankNumber.trim(),
        bankName: bankBankName.trim() || undefined,
        iban: bankIban.trim() || undefined,
        branchCode: bankBranch.trim() || undefined,
        instructions: bankInstructions.trim() || 'Transfer fee via 1-Link IBFT or app and upload screenshot.',
        badge: bankBadge.trim() || 'Active',
        enabled: bankEnabled,
      });
      showToast('Payment account details updated successfully!', 'success');
    } else {
      addBankAccount({
        method: bankMethod.trim(),
        accountTitle: bankTitle.trim(),
        accountNumber: bankNumber.trim(),
        bankName: bankBankName.trim() || undefined,
        iban: bankIban.trim() || undefined,
        branchCode: bankBranch.trim() || undefined,
        instructions: bankInstructions.trim() || 'Transfer fee via 1-Link IBFT or app and upload screenshot.',
        badge: bankBadge.trim() || 'Active Option',
        enabled: true,
      });
      showToast('New bank account added!', 'success');
    }

    setShowBankModal(false);
    setEditingBankId(null);
    setBankMethod('');
    setBankBankName('');
    setBankTitle('');
    setBankNumber('');
    setBankIban('');
    setBankBranch('');
    setBankInstructions('');
  };

  const handleSaveFooterSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateSiteSettings({
      heroHeadline: heroHeadlineInput.trim() || siteSettings.heroHeadline,
      heroSubheadline: heroSubheadlineInput.trim() || siteSettings.heroSubheadline,
      footerDescription: footerDescInput.trim(),
      twitterUrl: twitterInput.trim() || undefined,
      linkedinUrl: linkedinInput.trim() || undefined,
      githubUrl: githubInput.trim() || undefined,
      youtubeUrl: youtubeInput.trim() || undefined,
      instagramUrl: instagramInput.trim() || undefined,
      supportEmail: supportEmailInput.trim(),
      supportPhone: supportPhoneInput.trim(),
      whatsappNumber: whatsappNumberInput.trim(),
      whatsappMessage: whatsappMessageInput.trim(),
      paymentAssurance1: assurance1Input.trim(),
      paymentAssurance2: assurance2Input.trim(),
      copyrightText: copyrightInput.trim(),
    });
    showToast('Storefront Hero, Bank & Footer settings updated successfully!', 'success');
  };

  const activeCurriculumCourse = courses.find((c) => c.id === selectedCourseForCurriculum) || courses[0];

  const pendingProposalsCount = proposals.filter((p) => p.status === 'pending_review').length;

  const navGroups = [
    {
      heading: 'Overview',
      items: [{ id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard }],
    },
    {
      heading: 'Orders, Proposals & Users',
      items: [
        { id: 'orders', label: 'Orders & Approvals', icon: ShoppingBag, badge: underReviewOrders.length },
        { id: 'proposals', label: 'Instructor Proposals', icon: FileCheck, badge: pendingProposalsCount },
        { id: 'customers', label: 'Users & Access', icon: Users, badge: studentsList.length },
      ],
    },
    {
      heading: 'Services & Courses',
      items: [
        { id: 'courses', label: 'Courses & Media', icon: BookOpen },
        { id: 'curriculum', label: 'Curriculum & Videos', icon: Layers },
        { id: 'instructors_manage', label: 'Instructors', icon: GraduationCap, badge: adminInstructors.length },
        { id: 'services_manage', label: 'Skills & Workshops', icon: Calendar, badge: skills.length + workshops.length },
      ],
    },
    {
      heading: 'Customer Storefront',
      items: [
        { id: 'coupons', label: 'Promo Coupons', icon: Tag },
        { id: 'reviews', label: 'Student Reviews', icon: MessageSquare, badge: reviews.filter((r) => !r.approved).length },
        { id: 'news_links', label: 'News & Custom Links', icon: Megaphone, badge: newsUpdates.filter((n) => n.active).length },
        { id: 'team', label: 'Core Team', icon: UserCheck, badge: adminTeam.filter((m) => m.active !== false).length },
        { id: 'settings', label: 'Revenue, Bank & Storefront', icon: Settings },
        { id: 'audit', label: 'Security Audit Log', icon: ShieldCheck },
      ],
    },
  ];

  const filteredStudents = studentsList.filter((stu) => {
    if (userRoleFilter === 'instructors' && stu.role !== 'instructor') return false;
    if (
      userRoleFilter === 'pending_instructors' &&
      (stu.role !== 'instructor' || stu.approvedInstructor === true)
    ) {
      return false;
    }
    if (userRoleFilter === 'students' && stu.role === 'instructor') return false;
    if (!studentSearch.trim()) return true;
    const q = studentSearch.toLowerCase();
    return (
      stu.name.toLowerCase().includes(q) ||
      stu.email.toLowerCase().includes(q) ||
      (stu.skills || []).some((sk) => sk.toLowerCase().includes(q))
    );
  });

  const handleSelectTab = (tabId: string) => {
    setActiveTab(tabId as typeof activeTab);
    setMobileSidebarOpen(false);
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-5 sm:py-6">
      {/* Mobile / Tablet Compact Top Bar */}
      <div className="lg:hidden mb-5 rounded-2xl p-3.5 bg-white dark:bg-[#121B1A] border border-[#0F4C45]/20 shadow-md flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
            className="group w-10 h-10 rounded-xl bg-[#0F4C45] hover:bg-[#0A3732] text-white flex items-center justify-center shadow-sm shrink-0 transition-colors"
            aria-label="Toggle Admin Sidebar"
            aria-expanded={mobileSidebarOpen}
          >
            <AnimatedDotsMenuIcon isOpen={mobileSidebarOpen} />
          </button>
          <BrandLogo size="sm" />
          <div className="min-w-0">
            <div className="text-sm font-black text-[#0F4C45] dark:text-[#FAF8F5] truncate">
              SkillSwap Admin Control
            </div>
            <div className="text-[11px] text-slate-500 font-mono truncate">{currentUser?.email}</div>
          </div>
        </div>
        <button
          onClick={logout}
          className="px-3 py-1.5 rounded-full text-xs font-bold text-rose-500 bg-rose-500/10 shrink-0"
        >
          Exit
        </button>
      </div>

      <div className="flex flex-col lg:flex-row lg:items-start gap-6 xl:gap-8">
        {/* LEFT SIDE NAVIGATION SIDEBAR */}
        <aside
          className={`${
            mobileSidebarOpen ? 'block' : 'hidden'
          } lg:block w-full lg:w-64 xl:w-72 shrink-0 lg:sticky lg:top-24`}
        >
          <div className="rounded-3xl bg-white dark:bg-[#121B1A] border border-[#0F4C45]/15 shadow-xl p-4 space-y-5">
            {/* Admin Identity Block */}
            <div className="flex items-center gap-3 pb-4 border-b border-slate-200/80 dark:border-white/10">
              <BrandLogo size="md" />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-black text-[#0F4C45] dark:text-[#FAF8F5] truncate">
                    SkillSwap Control
                  </span>
                </div>
                <span className="inline-block px-2 py-0.5 rounded-full text-[9px] uppercase font-bold bg-[#E7F3F0] text-[#0F4C45] border border-[#0F4C45]/20 mt-0.5">
                  Authorized Admin
                </span>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-mono truncate mt-1">
                  {currentUser?.email}
                </div>
              </div>
            </div>

            {/* Grouped Left-Side Navigation */}
            <nav className="space-y-4" aria-label="Admin sidebar navigation">
              {navGroups.map((group) => (
                <div key={group.heading} className="space-y-1">
                  <div className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    {group.heading}
                  </div>
                  {group.items.map((tab) => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => handleSelectTab(tab.id)}
                        className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all ${
                          isActive
                            ? 'bg-[#0F4C45] text-white shadow-md shadow-[#0F4C45]/25'
                            : 'text-[#1E282A] dark:text-[#E7F3F0] hover:bg-[#E7F3F0]/70 dark:hover:bg-white/5'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <Icon className="w-4 h-4 shrink-0" />
                          <span className="truncate">{tab.label}</span>
                        </span>
                        {tab.badge !== undefined && tab.badge > 0 && (
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold shrink-0 ${
                              isActive
                                ? 'bg-white/20 text-white'
                                : tab.id === 'orders' || tab.id === 'reviews' || tab.id === 'proposals'
                                ? 'bg-amber-500 text-white'
                                : 'bg-[#E7F3F0] dark:bg-white/10 text-[#0F4C45] dark:text-[#2DD4BF]'
                            }`}
                          >
                            {tab.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              ))}
            </nav>

            {/* Sidebar Bottom Quick Actions */}
            <div className="pt-3 border-t border-slate-200/80 dark:border-white/10 space-y-1.5">
              <Link
                to="/"
                className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl text-xs font-semibold text-[#0F4C45] dark:text-[#E7F3F0] hover:bg-[#E7F3F0]/70 dark:hover:bg-white/5 transition-colors"
              >
                <HomeIcon className="w-4 h-4 text-[#14B8A6]" />
                <span>View Customer Storefront</span>
              </Link>
              <button
                type="button"
                onClick={logout}
                className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl text-xs font-bold text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Exit Admin Session</span>
              </button>
            </div>
          </div>
        </aside>

        {/* MAIN RIGHT WORKSPACE */}
        <section className="flex-1 min-w-0 space-y-8" aria-label="Admin workspace">
      {/* TAB 1: DASHBOARD */}
      {activeTab === 'dashboard' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="p-6 rounded-3xl bg-[#E7F3F0]/65 dark:bg-[#121B1A] border border-[#D0E5E0] dark:border-white/10 space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Verified Revenue</span>
                <DollarSign className="w-4 h-4 text-emerald-500" />
              </div>
              <div className="text-2xl font-black text-slate-900 dark:text-white">
                {formatPrice(totalSalesAmount)}
              </div>
              <div className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
                <TrendingUp className="w-3 h-3" /> Reconciled via 1-Link &amp; Wallets
              </div>
            </div>

            <div className="p-6 rounded-3xl bg-[#E7F3F0]/65 dark:bg-[#121B1A] border border-[#D0E5E0] dark:border-white/10 space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Receipts Awaiting Approval</span>
                <AlertTriangle className="w-4 h-4 text-sky-500" />
              </div>
              <div className="text-2xl font-black text-sky-600 dark:text-sky-400">
                {underReviewOrders.length}
              </div>
              <div className="text-[11px] text-slate-400">Courses stay locked until approved</div>
            </div>

            <div className="p-6 rounded-3xl bg-[#E7F3F0]/65 dark:bg-[#121B1A] border border-[#D0E5E0] dark:border-white/10 space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Total Masterclasses</span>
                <BookOpen className="w-4 h-4 text-[#0F4C45] dark:text-[#2DD4BF]" />
              </div>
              <div className="text-2xl font-black text-slate-900 dark:text-white">
                {courses.length}
              </div>
              <div className="text-[11px] text-slate-400">Zero-load external video player</div>
            </div>

            <div className="p-6 rounded-3xl bg-[#E7F3F0]/65 dark:bg-[#121B1A] border border-[#D0E5E0] dark:border-white/10 space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Registered Users</span>
                <Users className="w-4 h-4 text-amber-500" />
              </div>
              <div className="text-2xl font-black text-slate-900 dark:text-white">
                {studentsList.length}
              </div>
              <div className="text-[11px] text-slate-400">{enrollments.length} unlocked enrollments</div>
            </div>
          </div>

          {/* Verification quick list */}
          <div className="p-6 rounded-3xl bg-[#E7F3F0]/65 dark:bg-[#121B1A] border border-[#D0E5E0] dark:border-white/10 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                Pending Bank Slips Awaiting Review ({underReviewOrders.length})
              </h3>
              <button
                type="button"
                onClick={() => handleSelectTab('orders')}
                className="text-xs font-bold text-[#0F4C45] dark:text-[#2DD4BF] hover:underline"
              >
                Open All Orders &rarr;
              </button>
            </div>

            {underReviewOrders.length === 0 ? (
              <div className="p-6 rounded-2xl bg-white/60 dark:bg-black/20 text-center text-xs text-slate-500">
                All uploaded payment receipts have been reviewed.
              </div>
            ) : (
              <div className="space-y-3">
                {underReviewOrders.map((ord) => (
                  <div
                    key={ord.id}
                    className="p-4 rounded-2xl bg-white dark:bg-black/30 border border-slate-200/60 dark:border-white/5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={ord.paymentProofUrl || 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=100'}
                        alt="Slip"
                        className="w-12 h-10 rounded-xl object-cover border shrink-0 cursor-pointer"
                        onClick={() => setSelectedOrderForReview(ord)}
                      />
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white">
                          {ord.orderNumber} • {ord.userName}
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono">
                          TID: {ord.transactionId || 'None'} • {ord.paymentMethod}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 dark:text-white mr-2">
                        {formatPrice(ord.total)}
                      </span>
                      <button
                        onClick={() => adminApproveOrder(ord.id)}
                        className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white flex items-center gap-1 shadow-sm"
                      >
                        <Check className="w-3.5 h-3.5" /> Approve
                      </button>
                      <button
                        onClick={() => {
                          setSelectedOrderForReview(ord);
                          setShowRejectModal(true);
                        }}
                        className="px-3 py-1.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-600 hover:bg-rose-100"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Handover Starter State Quick Action */}
          <div className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-[#121B1A] border border-[#0F4C45]/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#14B8A6]">
                Handover &amp; Data Hygiene
              </div>
              <h3 className="text-base font-extrabold text-[#0F4C45] dark:text-[#FAF8F5]">
                Prepare Fresh Handover Version
              </h3>
              <p className="text-xs text-[#1E282A]/75 dark:text-[#E7F3F0]/75">
                Clear old dummy or test entries across courses, workshops, orders, and instructors — leaving only a minimal starter dataset ready for handover.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowHandoverResetModal(true)}
              className="px-5 py-2.5 rounded-full text-xs font-bold bg-[#E7F3F0] hover:bg-[#0F4C45] text-[#0F4C45] hover:text-white border border-[#0F4C45]/20 flex items-center gap-2 shrink-0 transition-all"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset to Fresh Handover Data</span>
            </button>
          </div>
        </div>
      )}

      {/* TAB 2: ORDERS MANAGEMENT */}
      {activeTab === 'orders' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                Bank Orders Verification
              </h2>
              <p className="text-xs text-slate-500">
                Purchased courses stay locked until an admin approves the customer receipt or manually grants access.
              </p>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                placeholder="Search Order #, Student or TID..."
                className="w-full pl-9 pr-3 py-2 rounded-full text-xs bg-[#E7F3F0]/65 dark:bg-[#121B1A] border border-[#D0E5E0] dark:border-white/10"
              />
            </div>
          </div>

          {/* Order Status Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'all', label: 'All Orders' },
              { id: 'under_review', label: 'Awaiting Approval' },
              { id: 'approved', label: 'Approved' },
              { id: 'pending_payment', label: 'Pending Slip' },
              { id: 'rejected', label: 'Rejected' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setOrderStatusFilter(f.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors ${
                  orderStatusFilter === f.id
                    ? 'bg-[#0F4C45] text-white shadow-sm'
                    : 'bg-[#E7F3F0]/65 dark:bg-[#121B1A] text-[#1E282A] dark:text-slate-300 border border-[#D0E5E0] dark:border-white/10'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="rounded-3xl bg-[#E7F3F0]/65 dark:bg-[#121B1A] border border-[#D0E5E0] dark:border-white/10 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200/80 dark:border-white/10 text-slate-400 font-bold uppercase text-[10px]">
                  <th className="p-4">Order #</th>
                  <th className="p-4">Student</th>
                  <th className="p-4">Total</th>
                  <th className="p-4">Receipt</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-white/5">
                {filteredOrders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-slate-100/40 dark:hover:bg-white/5">
                    <td className="p-4 font-mono font-bold text-slate-900 dark:text-white">{ord.orderNumber}</td>
                    <td className="p-4">
                      <div className="font-semibold text-slate-900 dark:text-white">{ord.userName}</div>
                      <div className="text-[11px] text-slate-500 font-mono">TID: {ord.transactionId || 'None'}</div>
                    </td>
                    <td className="p-4 font-bold">{formatPrice(ord.total)}</td>
                    <td className="p-4">
                      {ord.paymentProofUrl ? (
                        <button
                          onClick={() => setSelectedOrderForReview(ord)}
                          className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#0F4C45]/10 text-[#0F4C45] dark:text-[#2DD4BF]"
                        >
                          <Eye className="w-3.5 h-3.5" /> View Slip
                        </button>
                      ) : (
                        <span className="text-slate-400 italic">No slip</span>
                      )}
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        ord.status === 'approved'
                          ? 'bg-emerald-100 text-emerald-800'
                          : ord.status === 'under_review'
                          ? 'bg-sky-100 text-sky-800'
                          : ord.status === 'rejected'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}>
                        {ord.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="p-4 text-right space-x-1.5">
                      {ord.status !== 'approved' && (
                        <button
                          onClick={() => adminApproveOrder(ord.id)}
                          className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-600 text-white"
                        >
                          Approve
                        </button>
                      )}
                      {ord.status !== 'rejected' && (
                        <button
                          onClick={() => {
                            setSelectedOrderForReview(ord);
                            setShowRejectModal(true);
                          }}
                          className="px-2.5 py-1 rounded-full text-[11px] text-rose-600 hover:bg-rose-50"
                        >
                          Reject
                        </button>
                      )}
                      {ord.status === 'approved' && (
                        <button
                          onClick={() => adminRefundOrder(ord.id)}
                          className="px-2.5 py-1 rounded-full text-[11px] text-slate-500 hover:bg-slate-200"
                        >
                          Refund
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: COURSES CRUD */}
      {activeTab === 'courses' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">Masterclasses Management</h2>
              <p className="text-xs text-slate-500">Create, edit pictures, promo video links, curriculum details, and publish status.</p>
            </div>
            <button
              onClick={() => {
                setEditingCourseId(null);
                setCourseFormTitle('');
                setCourseFormSlug('');
                setCourseFormShortDesc('');
                setCourseFormFullDesc('');
                setCourseFormPrice(6500);
                setCourseFormDiscountPrice(4900);
                setCourseFormCat('cat_web');
                setCourseFormLevel('All Levels');
                setCourseFormDuration(32);
                setCourseFormThumbnail('https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&auto=format&fit=crop&q=80');
                setCourseFormVideoUrl('https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4');
                setCourseFormHighlights('Production-grade projects, Verifiable Certificate, Mentor Support');
                setCourseFormRequirements('Basic computer familiarity');
                setCourseFormStatus('published');
                setCourseFormInstructor(adminInstructors[0]?.id || instructors[0]?.id || 'inst_1');
                setShowCourseModal(true);
              }}
              className="px-5 py-2.5 rounded-full text-xs font-bold bg-[#0F4C45] hover:bg-[#0A3732] text-white shadow-md shadow-[#0F4C45]/25 flex items-center gap-1.5 self-start sm:self-auto transition-all"
            >
              <Plus className="w-4 h-4" /> Add Masterclass
            </button>
          </div>

          <div className="rounded-3xl bg-[#E7F3F0]/65 dark:bg-[#121B1A] border border-[#D0E5E0] dark:border-white/10 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200/80 dark:border-white/10 text-slate-400 font-bold uppercase text-[10px]">
                    <th className="p-4">Masterclass & Media</th>
                    <th className="p-4">Category & Level</th>
                    <th className="p-4">Price</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/60 dark:divide-white/5">
                  {courses.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-100/50 dark:hover:bg-white/5">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={c.thumbnail}
                            alt={c.title}
                            className="w-14 h-10 rounded-xl object-cover ring-1 ring-slate-200 dark:ring-white/10 shrink-0"
                          />
                          <div>
                            <div className="font-bold text-slate-900 dark:text-white line-clamp-1">{c.title}</div>
                            <div className="text-[11px] text-slate-400 font-mono">
                              {c.durationHours} hrs • {c.modulesCount} modules • {c.lessonsCount} lessons
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="font-semibold text-slate-700 dark:text-slate-300">
                          {categories.find((cat) => cat.id === c.categoryId)?.name || c.categoryId}
                        </div>
                        <div className="text-[10px] text-slate-400">{c.level}</div>
                      </td>
                      <td className="p-4 font-bold text-slate-900 dark:text-white">
                        {formatPrice(c.discountPrice || c.price)}
                      </td>
                      <td className="p-4">
                        <button
                          onClick={() => toggleCourseStatus(c.id)}
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase transition-colors ${
                            c.status === 'published'
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                              : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                          }`}
                        >
                          {c.status}
                        </button>
                      </td>
                      <td className="p-4 text-right space-x-1">
                        <button
                          onClick={() => {
                            setEditingCourseId(c.id);
                            setCourseFormTitle(c.title);
                            setCourseFormSlug(c.slug);
                            setCourseFormPrice(c.price);
                            setCourseFormDiscountPrice(c.discountPrice || c.price);
                            setCourseFormCat(c.categoryId);
                            setCourseFormLevel(c.level);
                            setCourseFormDuration(c.durationHours || 20);
                            setCourseFormThumbnail(c.thumbnail);
                            setCourseFormVideoUrl(c.introVideoUrl || 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4');
                            setCourseFormShortDesc(c.shortDescription || '');
                            setCourseFormFullDesc(c.description || '');
                            setCourseFormHighlights(c.highlights?.join(', ') || '');
                            setCourseFormRequirements(c.requirements?.join(', ') || '');
                            setCourseFormStatus(c.status);
                            setCourseFormInstructor(c.instructorId || 'inst_1');
                            setShowCourseModal(true);
                          }}
                          className="p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10 rounded-lg transition-colors"
                          title="Edit Masterclass Details & Media"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => deleteCourse(c.id)}
                          className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg transition-colors"
                          title="Delete Masterclass"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: CURRICULUM BUILDER & ONLINE VIDEO LINKS */}
      {activeTab === 'curriculum' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                Curriculum &amp; Video Links Builder
              </h2>
              <p className="text-xs text-slate-500">
                Paste external video links (YouTube, Google Drive, Vimeo, Loom, or Direct MP4). Zero hosting load on server — SkillSwap plays links inline for unlocked students.
              </p>
            </div>
            <select
              value={selectedCourseForCurriculum}
              onChange={(e) => setSelectedCourseForCurriculum(e.target.value)}
              className="px-4 py-2 rounded-full text-xs font-bold bg-[#E7F3F0]/65 dark:bg-[#121B1A] border border-[#D0E5E0] dark:border-white/10"
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>

          {activeCurriculumCourse ? (
          <div className="p-5 sm:p-6 rounded-3xl bg-[#E7F3F0]/65 dark:bg-[#121B1A] border border-[#D0E5E0] dark:border-white/10 space-y-4">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">
              Modules for {activeCurriculumCourse.title}
            </h3>

            {activeCurriculumCourse.modules?.map((mod) => (
              <div key={mod.id} className="p-4 rounded-2xl bg-white dark:bg-black/40 border border-slate-200/80 dark:border-white/10 space-y-2.5 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2 font-bold text-slate-900 dark:text-white">
                  <span>{mod.title}</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveModuleForLesson(activeModuleForLesson === mod.id ? null : mod.id);
                        setEditingLessonCtx(null);
                      }}
                      className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#0F4C45]/10 text-[#0F4C45] dark:text-[#2DD4BF] hover:bg-[#0F4C45]/20"
                    >
                      + Add Lesson Video
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteModule(activeCurriculumCourse.id, mod.id)}
                      className="text-rose-500 p-1 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg"
                      title="Delete Module"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div className="divide-y divide-slate-100 dark:divide-white/5 pl-2">
                  {mod.lessons.map((les) => {
                    const sourceInfo = parseVideoSource(les.videoUrl);
                    const isEditingThis =
                      editingLessonCtx?.moduleId === mod.id && editingLessonCtx?.lessonId === les.id;
                    return (
                      <div key={les.id} className="py-2 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-slate-600 dark:text-slate-300">
                          <div className="flex flex-wrap items-center gap-2 min-w-0">
                            <span className="font-semibold text-slate-900 dark:text-white truncate">
                              • {les.title}
                            </span>
                            {les.isFreePreview && (
                              <span className="px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-emerald-500/10 text-emerald-600">
                                Free Preview
                              </span>
                            )}
                            <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-[#0F4C45]/10 text-[#0F4C45] dark:text-[#2DD4BF]">
                              {sourceInfo.providerLabel}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="font-mono text-[10px] text-slate-400">{les.duration}</span>
                            {les.videoUrl && (
                              <button
                                type="button"
                                onClick={() => setAdminPreviewVideo({ title: les.title, url: les.videoUrl })}
                                className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#E7F3F0] dark:bg-white/10 text-[#0F4C45] dark:text-[#2DD4BF] hover:bg-[#0F4C45] hover:text-white transition-colors flex items-center gap-1"
                              >
                                <PlayCircle className="w-3 h-3" /> Play
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                if (isEditingThis) {
                                  setEditingLessonCtx(null);
                                } else {
                                  setEditingLessonCtx({ moduleId: mod.id, lessonId: les.id });
                                  setEditLessonTitle(les.title);
                                  setEditLessonDuration(les.duration);
                                  setEditLessonVideoUrl(les.videoUrl || '');
                                  setEditLessonIsFree(les.isFreePreview);
                                  setActiveModuleForLesson(null);
                                }
                              }}
                              className="p-1 text-slate-500 hover:text-[#0F4C45] dark:hover:text-[#2DD4BF] rounded-lg"
                              title="Edit Lesson & Video Link"
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteLesson(activeCurriculumCourse.id, mod.id, les.id)}
                              className="p-1 text-rose-500 hover:text-rose-600"
                              title="Delete Lesson"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {isEditingThis && (
                          <div className="p-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-[#0F4C45]/20 grid grid-cols-1 sm:grid-cols-4 gap-2">
                            <input
                              type="text"
                              value={editLessonTitle}
                              onChange={(e) => setEditLessonTitle(e.target.value)}
                              placeholder="Lesson Title *"
                              className="sm:col-span-2 p-2 rounded-xl bg-white dark:bg-black/50 border border-slate-300 dark:border-white/10"
                            />
                            <input
                              type="text"
                              value={editLessonDuration}
                              onChange={(e) => setEditLessonDuration(e.target.value)}
                              placeholder="15:00"
                              className="p-2 rounded-xl bg-white dark:bg-black/50 border border-slate-300 dark:border-white/10 font-mono"
                            />
                            <label className="flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-300 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={editLessonIsFree}
                                onChange={(e) => setEditLessonIsFree(e.target.checked)}
                              />
                              <span>Free Preview</span>
                            </label>
                            <div className="sm:col-span-3 space-y-1">
                              <input
                                type="url"
                                value={editLessonVideoUrl}
                                onChange={(e) => setEditLessonVideoUrl(e.target.value)}
                                placeholder="Paste YouTube, Google Drive, Vimeo, Loom or MP4 URL"
                                className="w-full p-2 rounded-xl bg-white dark:bg-black/50 border border-slate-300 dark:border-white/10 font-mono text-[11px]"
                              />
                              <div className="text-[10px] text-slate-500">
                                Detected: <strong className="text-[#0F4C45] dark:text-[#2DD4BF]">{parseVideoSource(editLessonVideoUrl).providerLabel}</strong>
                              </div>
                            </div>
                            <div className="flex items-start gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  if (!editLessonTitle.trim()) return;
                                  updateLesson(activeCurriculumCourse.id, mod.id, les.id, {
                                    title: editLessonTitle.trim(),
                                    duration: editLessonDuration.trim() || '12:00',
                                    videoUrl: editLessonVideoUrl.trim(),
                                    isFreePreview: editLessonIsFree,
                                  });
                                  setEditingLessonCtx(null);
                                  showToast('Lesson video link updated!', 'success');
                                }}
                                className="flex-1 px-3 py-2 rounded-full bg-[#0F4C45] hover:bg-[#0A3732] text-white font-bold text-[11px]"
                              >
                                Save
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingLessonCtx(null)}
                                className="px-2.5 py-2 rounded-full text-slate-500 text-[11px]"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {activeModuleForLesson === mod.id && (
                  <div className="pt-3 mt-2 border-t border-slate-100 dark:border-white/5 grid grid-cols-1 sm:grid-cols-4 gap-2">
                    <input
                      type="text"
                      value={newLessonTitle}
                      onChange={(e) => setNewLessonTitle(e.target.value)}
                      placeholder="Lesson Title *"
                      className="sm:col-span-2 p-2 rounded-xl bg-slate-50 dark:bg-black/50 border border-slate-300 dark:border-white/10"
                    />
                    <input
                      type="text"
                      value={newLessonDuration}
                      onChange={(e) => setNewLessonDuration(e.target.value)}
                      placeholder="15:00"
                      className="p-2 rounded-xl bg-slate-50 dark:bg-black/50 border border-slate-300 dark:border-white/10 font-mono"
                    />
                    <div className="flex items-center gap-2">
                      <label className="flex items-center gap-1 text-[11px] text-slate-600 dark:text-slate-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={newLessonIsFree}
                          onChange={(e) => setNewLessonIsFree(e.target.checked)}
                        />
                        <span>Preview</span>
                      </label>
                    </div>
                    <div className="sm:col-span-3 space-y-1">
                      <input
                        type="url"
                        value={newLessonVideoUrl}
                        onChange={(e) => setNewLessonVideoUrl(e.target.value)}
                        placeholder="YouTube, Google Drive Share Link, Vimeo, Loom, or Direct MP4 URL"
                        className="w-full p-2 rounded-xl bg-slate-50 dark:bg-black/50 border border-slate-300 dark:border-white/10 font-mono text-[11px]"
                      />
                      <div className="text-[10px] text-slate-500">
                        Player Format: <strong className="text-[#0F4C45] dark:text-[#2DD4BF]">{parseVideoSource(newLessonVideoUrl).providerLabel}</strong> (Plays inside website, zero server load)
                      </div>
                    </div>
                    <div className="flex items-start gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          if (!newLessonTitle.trim()) return;
                          addLesson(activeCurriculumCourse.id, mod.id, {
                            title: newLessonTitle.trim(),
                            duration: newLessonDuration.trim() || '12:00',
                            durationSeconds: 720,
                            videoUrl: newLessonVideoUrl.trim(),
                            isFreePreview: newLessonIsFree,
                          });
                          setNewLessonTitle('');
                          setNewLessonVideoUrl('');
                          setActiveModuleForLesson(null);
                        }}
                        className="flex-1 px-4 py-2 rounded-full bg-[#0F4C45] hover:bg-[#0A3732] text-white font-bold text-[11px]"
                      >
                        Save Lesson
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-2">
              <input
                type="text"
                value={newModuleTitle}
                onChange={(e) => setNewModuleTitle(e.target.value)}
                placeholder="New Module Title..."
                className="flex-1 p-2.5 rounded-full text-xs bg-white dark:bg-black/40 border border-slate-300 dark:border-white/10"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newModuleTitle.trim()) return;
                  addModule(activeCurriculumCourse.id, newModuleTitle.trim());
                  setNewModuleTitle('');
                }}
                className="px-5 py-2.5 rounded-full text-xs font-bold bg-[#0F4C45] hover:bg-[#0A3732] text-white"
              >
                + Add Module
              </button>
            </div>
          </div>
          ) : (
            <div className="p-8 rounded-3xl bg-[#E7F3F0]/65 dark:bg-[#121B1A] border border-[#D0E5E0] dark:border-white/10 text-center text-xs text-slate-500">
              Create a masterclass first to manage its curriculum modules and lessons.
            </div>
          )}
        </div>
      )}

      {/* TAB 5: USERS & COURSE ACCESS MANIPULATION */}
      {activeTab === 'customers' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                Users, Instructors &amp; Course Access ({studentsList.length})
              </h2>
              <p className="text-xs text-slate-500">
                Approve registered instructors for the public Instructor Directory, unlock or revoke course enrollments, or block account access.
              </p>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
                placeholder="Search name, email, or skill..."
                className="w-full pl-9 pr-3 py-2 rounded-full text-xs bg-[#E7F3F0]/65 dark:bg-[#121B1A] border border-[#D0E5E0] dark:border-white/10"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { id: 'all', label: `All Users (${studentsList.length})` },
              {
                id: 'instructors',
                label: `Instructors (${studentsList.filter((u) => u.role === 'instructor').length})`,
              },
              {
                id: 'pending_instructors',
                label: `Pending Approval (${
                  studentsList.filter((u) => u.role === 'instructor' && !u.approvedInstructor).length
                })`,
              },
              {
                id: 'students',
                label: `Students (${studentsList.filter((u) => u.role !== 'instructor').length})`,
              },
            ].map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() => setUserRoleFilter(chip.id as typeof userRoleFilter)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all ${
                  userRoleFilter === chip.id
                    ? 'bg-[#0F4C45] text-white border-[#0F4C45] shadow-sm'
                    : 'bg-white dark:bg-[#121B1A] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/10 hover:border-[#0F4C45]/40'
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            {filteredStudents.length === 0 ? (
              <div className="p-10 rounded-3xl bg-[#E7F3F0]/65 dark:bg-[#121B1A] border border-[#D0E5E0] dark:border-white/10 text-center text-xs text-slate-500">
                No registered user accounts match your search or filter yet.
              </div>
            ) : (
              filteredStudents.map((stu) => {
                const userEnrollments = enrollments.filter((e) => e.userId === stu.uid);
                const selectedToGrant = grantCourseSelection[stu.uid] || courses[0]?.id || '';
                return (
                  <div
                    key={stu.uid}
                    className="p-5 rounded-3xl bg-[#E7F3F0]/65 dark:bg-[#121B1A] border border-[#D0E5E0] dark:border-white/10 space-y-4 text-xs"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0">
                        <img
                          src={stu.photoURL}
                          alt={stu.name}
                          className="w-10 h-10 rounded-full object-cover shrink-0 mt-0.5"
                        />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-sm text-slate-900 dark:text-white truncate">
                              {stu.name}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                stu.role === 'instructor'
                                  ? 'bg-[#E7F3F0] text-[#0F4C45] border border-[#0F4C45]/20'
                                  : 'bg-slate-200/70 text-slate-700 dark:bg-white/10 dark:text-slate-300'
                              }`}
                            >
                              {stu.role === 'instructor' ? 'Instructor' : 'Student'}
                            </span>
                            {stu.role === 'instructor' && (
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                  stu.approvedInstructor
                                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                    : 'bg-amber-100 text-amber-800 border border-amber-300'
                                }`}
                              >
                                {stu.approvedInstructor ? 'Approved Publicly' : 'Pending Approval'}
                              </span>
                            )}
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                stu.blocked ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'
                              }`}
                            >
                              {stu.blocked ? 'Blocked' : 'Active'}
                            </span>
                          </div>
                          <div className="font-mono text-[11px] text-slate-500 truncate">
                            {stu.email} • {stu.city || stu.phone || 'Pakistan'}
                          </div>
                          {stu.role === 'instructor' && (
                            <div className="text-[11px] text-[#0F4C45] dark:text-[#2DD4BF] mt-1.5 space-y-0.5 font-medium">
                              <div>
                                Experience: {stu.experienceYears || 1}+ yrs
                                {stu.skills && stu.skills.length > 0 ? ` • Skills: ${stu.skills.join(', ')}` : ''}
                              </div>
                              {stu.teachingSubjects && stu.teachingSubjects.length > 0 && (
                                <div className="text-slate-600 dark:text-slate-400">
                                  Subjects: {stu.teachingSubjects.join(', ')}
                                </div>
                              )}
                              {stu.instructorBio && (
                                <div className="text-slate-600 dark:text-slate-400 line-clamp-2">
                                  Bio: {stu.instructorBio}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {stu.role === 'instructor' && (
                          <button
                            type="button"
                            onClick={() => adminApproveInstructor(stu.uid, !stu.approvedInstructor)}
                            className={`px-3.5 py-1.5 rounded-full text-[11px] font-bold transition-colors ${
                              stu.approvedInstructor
                                ? 'border border-amber-500/40 text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/20'
                                : 'bg-[#0F4C45] hover:bg-[#0A3732] text-white shadow-sm'
                            }`}
                          >
                            {stu.approvedInstructor
                              ? 'Revoke Public Listing'
                              : 'Approve Instructor (Publish)'}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => toggleBlockStudent(stu.uid)}
                          className={`px-3.5 py-1.5 rounded-full text-[11px] font-bold border transition-colors ${
                            stu.blocked
                              ? 'border-emerald-500/30 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/20'
                              : 'border-rose-500/30 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20'
                          }`}
                        >
                          {stu.blocked ? 'Unblock Account' : 'Block Account'}
                        </button>
                      </div>
                    </div>

                    {/* Enrolled Courses + Revoke */}
                    <div className="pt-3 border-t border-slate-200/70 dark:border-white/10 space-y-2">
                      <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                        Unlocked Courses ({userEnrollments.length})
                      </div>
                      {userEnrollments.length === 0 ? (
                        <div className="text-[11px] text-slate-400 italic">
                          All courses locked for this user (no approved enrollment yet).
                        </div>
                      ) : (
                        <div className="flex flex-wrap gap-2">
                          {userEnrollments.map((enr) => {
                            const cTitle = courses.find((c) => c.id === enr.courseId)?.title || enr.courseId;
                            return (
                              <span
                                key={enr.id}
                                className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-semibold text-[11px]"
                              >
                                <span className="truncate max-w-[200px]">{cTitle}</span>
                                <button
                                  type="button"
                                  onClick={() => adminRevokeEnrollment(enr.id)}
                                  className="text-rose-500 hover:text-rose-700 font-bold"
                                  title="Revoke Course Access"
                                >
                                  ✕
                                </button>
                              </span>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Direct Grant Access Control */}
                    {courses.length > 0 && (
                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-2">
                        <select
                          value={selectedToGrant}
                          onChange={(e) =>
                            setGrantCourseSelection((prev) => ({ ...prev, [stu.uid]: e.target.value }))
                          }
                          className="flex-1 p-2 rounded-xl bg-white dark:bg-black/40 border border-slate-300 dark:border-white/10 text-xs"
                        >
                          {courses.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.title}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => selectedToGrant && adminGrantCourseAccess(stu.uid, selectedToGrant)}
                          className="px-4 py-2 rounded-full text-xs font-bold bg-[#0F4C45] hover:bg-[#0A3732] text-white flex items-center justify-center gap-1.5 shrink-0"
                        >
                          <Unlock className="w-3.5 h-3.5" />
                          <span>Grant Course Access</span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* TAB 6: COUPONS */}
      {activeTab === 'coupons' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">Promo Coupons</h2>
              <p className="text-xs text-slate-500">Create percentage or fixed PKR discount codes synced in real time.</p>
            </div>
            <button
              onClick={() => setShowCouponModal(true)}
              className="px-5 py-2.5 rounded-full text-xs font-bold bg-[#0F4C45] hover:bg-[#0A3732] text-white shadow-md flex items-center gap-1.5 self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" /> Create Coupon
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {coupons.map((c) => (
              <div
                key={c.id}
                className="p-5 rounded-3xl bg-[#E7F3F0]/65 dark:bg-[#121B1A] border border-[#D0E5E0] dark:border-white/10 flex flex-col justify-between gap-4 text-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-mono font-black text-lg text-[#0F4C45] dark:text-[#2DD4BF]">
                      {c.code}
                    </div>
                    <div className="text-slate-600 dark:text-slate-300 font-semibold mt-1">
                      {c.type === 'percent' ? `${c.value}% Off` : `Rs. ${c.value.toLocaleString()} Off`}
                    </div>
                  </div>
                  <button
                    onClick={() => toggleCouponActive(c.id)}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                      c.active
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {c.active ? 'Active' : 'Paused'}
                  </button>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-200/60 dark:border-white/10 text-[11px] text-slate-500">
                  <span>
                    Used {c.usedCount} / {c.usageLimit}
                  </span>
                  <button
                    onClick={() => deleteCoupon(c.id)}
                    className="text-rose-500 hover:underline font-semibold flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 7: REVIEWS MODERATION */}
      {activeTab === 'reviews' && (
        <div className="space-y-6">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              Student Reviews Moderation ({reviews.length})
            </h2>
            <p className="text-xs text-slate-500">
              Approve authentic student reviews to display them publicly on course pages.
            </p>
          </div>

          {reviews.length === 0 ? (
            <div className="p-10 rounded-3xl bg-[#E7F3F0]/65 dark:bg-[#121B1A] border border-[#D0E5E0] dark:border-white/10 text-center text-xs text-slate-500">
              No student reviews submitted yet.
            </div>
          ) : (
            <div className="space-y-3">
              {reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="p-5 rounded-3xl bg-[#E7F3F0]/65 dark:bg-[#121B1A] border border-[#D0E5E0] dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-slate-900 dark:text-white">{rev.userName}</span>
                      <span className="inline-flex items-center gap-0.5 text-amber-500 font-bold">
                        <Star className="w-3.5 h-3.5 fill-amber-400" /> {rev.rating}.0
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          rev.approved
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {rev.approved ? 'Published' : 'Pending Approval'}
                      </span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{rev.comment}</p>
                    <div className="text-[10px] text-slate-400">
                      Course ID: {rev.courseId} • {new Date(rev.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => toggleApproveReview(rev.id)}
                      className="px-4 py-2 rounded-full text-xs font-bold bg-[#0F4C45] hover:bg-[#0A3732] text-white"
                    >
                      {rev.approved ? 'Hide Review' : 'Approve & Publish'}
                    </button>
                    <button
                      onClick={() => deleteReview(rev.id)}
                      className="p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-full"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 8: LATEST NEWS UPDATES & CUSTOM LINKS */}
      {activeTab === 'news_links' && (
        <div className="space-y-10">
          {/* SECTION A: LATEST NEWS (TOP OF CUSTOMER PANEL) */}
          <div className="p-6 sm:p-8 rounded-3xl bg-[#E7F3F0]/65 dark:bg-[#121B1A] border border-[#D0E5E0] dark:border-white/10 space-y-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <Megaphone className="w-5 h-5 text-[#0F4C45] dark:text-[#2DD4BF]" />
                <span>Latest News &amp; Announcements (Top of Customer Panel)</span>
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Publish breaking updates, cohort dates, or discount announcements shown right at the top of the Customer Panel in real time.
              </p>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!newsTitle.trim() || !newsMessage.trim()) return;
                if (editingNewsId) {
                  await updateNewsUpdate(editingNewsId, {
                    title: newsTitle.trim(),
                    badge: newsBadge.trim() || 'Update',
                    message: newsMessage.trim(),
                    linkLabel: newsLinkLabel.trim() || undefined,
                    linkUrl: newsLinkUrl.trim() || undefined,
                    active: newsActive,
                  });
                } else {
                  await addNewsUpdate({
                    title: newsTitle.trim(),
                    badge: newsBadge.trim() || 'New',
                    message: newsMessage.trim(),
                    linkLabel: newsLinkLabel.trim() || undefined,
                    linkUrl: newsLinkUrl.trim() || undefined,
                    active: newsActive,
                  });
                }
                setEditingNewsId(null);
                setNewsTitle('');
                setNewsBadge('Announcement');
                setNewsMessage('');
                setNewsLinkLabel('');
                setNewsLinkUrl('');
                setNewsActive(true);
              }}
              className="p-5 rounded-2xl bg-white dark:bg-black/40 border border-slate-200/80 dark:border-white/10 space-y-4 text-xs"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    News Headline *
                  </label>
                  <input
                    type="text"
                    value={newsTitle}
                    onChange={(e) => setNewsTitle(e.target.value)}
                    placeholder="e.g. New Fullstack Next.js Cohort Opening Friday"
                    required
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-black/50 border border-slate-300 dark:border-white/10"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Badge Tag
                  </label>
                  <input
                    type="text"
                    value={newsBadge}
                    onChange={(e) => setNewsBadge(e.target.value)}
                    placeholder="New / Live / Promo"
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-black/50 border border-slate-300 dark:border-white/10"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  News Message *
                </label>
                <textarea
                  value={newsMessage}
                  onChange={(e) => setNewsMessage(e.target.value)}
                  rows={2}
                  placeholder="Write the announcement details shown at the top of Customer Panel..."
                  required
                  className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-black/50 border border-slate-300 dark:border-white/10"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Optional CTA Button Label
                  </label>
                  <input
                    type="text"
                    value={newsLinkLabel}
                    onChange={(e) => setNewsLinkLabel(e.target.value)}
                    placeholder="e.g. View Courses"
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-black/50 border border-slate-300 dark:border-white/10"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Optional Target URL (/courses or https://...)
                  </label>
                  <input
                    type="text"
                    value={newsLinkUrl}
                    onChange={(e) => setNewsLinkUrl(e.target.value)}
                    placeholder="/courses or https://skillswap.edu/..."
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-black/50 border border-slate-300 dark:border-white/10"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <label className="flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newsActive}
                    onChange={(e) => setNewsActive(e.target.checked)}
                    className="w-4 h-4 rounded accent-[#0F4C45]"
                  />
                  <span>Publish immediately at top of Customer Panel</span>
                </label>

                <div className="flex items-center gap-2">
                  {editingNewsId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingNewsId(null);
                        setNewsTitle('');
                        setNewsMessage('');
                        setNewsLinkLabel('');
                        setNewsLinkUrl('');
                      }}
                      className="px-4 py-2 rounded-full text-xs font-semibold text-slate-500"
                    >
                      Cancel Edit
                    </button>
                  )}
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-full text-xs font-bold bg-[#0F4C45] hover:bg-[#0A3732] text-white shadow-md"
                  >
                    {editingNewsId ? 'Save News Update' : 'Publish Latest News'}
                  </button>
                </div>
              </div>
            </form>

            {/* News List */}
            <div className="space-y-3">
              {newsUpdates.map((item: NewsUpdate) => (
                <div
                  key={item.id}
                  className="p-4 rounded-2xl bg-white dark:bg-black/40 border border-slate-200/80 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-[#0F4C45]/15 text-[#0F4C45] dark:text-[#2DD4BF]">
                        {item.badge}
                      </span>
                      <span className="font-bold text-slate-900 dark:text-white">{item.title}</span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-300">{item.message}</p>
                    {item.linkUrl && (
                      <div className="text-[11px] text-[#0F4C45] dark:text-[#2DD4BF] font-mono">
                        Link: {item.linkLabel || 'Open'} ({item.linkUrl})
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => toggleNewsActive(item.id)}
                      className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${
                        item.active
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {item.active ? 'Live' : 'Paused'}
                    </button>
                    <button
                      onClick={() => {
                        setEditingNewsId(item.id);
                        setNewsTitle(item.title);
                        setNewsBadge(item.badge);
                        setNewsMessage(item.message);
                        setNewsLinkLabel(item.linkLabel || '');
                        setNewsLinkUrl(item.linkUrl || '');
                        setNewsActive(item.active);
                      }}
                      className="p-1.5 text-slate-600 hover:bg-slate-100 dark:hover:bg-white/10 rounded-lg"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => deleteNewsUpdate(item.id)}
                      className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* SECTION B: CUSTOM LINKS (CUSTOMER PANEL & FOOTER) */}
          <div className="p-6 sm:p-8 rounded-3xl bg-[#E7F3F0]/65 dark:bg-[#121B1A] border border-[#D0E5E0] dark:border-white/10 space-y-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <Link2 className="w-5 h-5 text-emerald-600" />
                <span>Customer Panel &amp; Footer Quick Links</span>
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Add Discord communities, WhatsApp groups, resource portals, or external URLs to appear in the Customer Portal and/or Footer.
              </p>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!linkLabel.trim() || !linkUrl.trim()) return;
                if (editingLinkId) {
                  await updateCustomLink({
                    id: editingLinkId,
                    label: linkLabel.trim(),
                    url: linkUrl.trim(),
                    placement: linkPlacement,
                    active: linkActive,
                  });
                } else {
                  await addCustomLink({
                    label: linkLabel.trim(),
                    url: linkUrl.trim(),
                    placement: linkPlacement,
                    active: linkActive,
                  });
                }
                setEditingLinkId(null);
                setLinkLabel('');
                setLinkUrl('');
                setLinkPlacement('both');
                setLinkActive(true);
              }}
              className="p-5 rounded-2xl bg-white dark:bg-black/40 border border-slate-200/80 dark:border-white/10 space-y-4 text-xs"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Link Label *
                  </label>
                  <input
                    type="text"
                    value={linkLabel}
                    onChange={(e) => setLinkLabel(e.target.value)}
                    placeholder="e.g. Student Community Group"
                    required
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-black/50 border border-slate-300 dark:border-white/10"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Destination URL *
                  </label>
                  <input
                    type="text"
                    value={linkUrl}
                    onChange={(e) => setLinkUrl(e.target.value)}
                    placeholder="https://... or /courses"
                    required
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-black/50 border border-slate-300 dark:border-white/10 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Placement
                  </label>
                  <select
                    value={linkPlacement}
                    onChange={(e) => setLinkPlacement(e.target.value as 'customer' | 'footer' | 'both')}
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-white/10"
                  >
                    <option value="both">Both Customer Panel &amp; Footer</option>
                    <option value="customer">Customer Panel Only</option>
                    <option value="footer">Footer Only</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={linkActive}
                    onChange={(e) => setLinkActive(e.target.checked)}
                    className="w-4 h-4 rounded text-emerald-600"
                  />
                  <span>Link is Active &amp; Visible</span>
                </label>

                <div className="flex items-center gap-2">
                  {editingLinkId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingLinkId(null);
                        setLinkLabel('');
                        setLinkUrl('');
                      }}
                      className="px-4 py-2 rounded-full text-xs font-semibold text-slate-500"
                    >
                      Cancel
                    </button>
                  )}
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-full text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-md"
                  >
                    {editingLinkId ? 'Save Link Changes' : 'Add Custom Link'}
                  </button>
                </div>
              </div>
            </form>

            <div className="space-y-2.5">
              {(siteSettings.customLinks || []).map((lnk: CustomLink) => (
                <div
                  key={lnk.id}
                  className="p-4 rounded-2xl bg-white dark:bg-black/40 border border-slate-200/80 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-slate-900 dark:text-white">{lnk.label}</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-slate-200 dark:bg-white/10 text-slate-700 dark:text-slate-300">
                        {lnk.placement}
                      </span>
                    </div>
                    <div className="font-mono text-[11px] text-[#0F4C45] dark:text-[#2DD4BF] truncate flex items-center gap-1">
                      <ExternalLink className="w-3 h-3 shrink-0" />
                      <span className="truncate">{lnk.url}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => updateCustomLink({ ...lnk, active: !lnk.active })}
                      className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${
                        lnk.active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {lnk.active ? 'Active' : 'Hidden'}
                    </button>
                    <button
                      onClick={() => {
                        setEditingLinkId(lnk.id);
                        setLinkLabel(lnk.label);
                        setLinkUrl(lnk.url);
                        setLinkPlacement(lnk.placement);
                        setLinkActive(lnk.active);
                      }}
                      className="p-1.5 text-slate-600 hover:bg-slate-100 dark:hover:bg-white/10 rounded-lg"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => deleteCustomLink(lnk.id)}
                      className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB: CORE TEAM BEHIND SKILLSWAP */}
      {activeTab === 'team' && (
        <div className="space-y-8">
          <div className="p-6 sm:p-8 rounded-3xl bg-[#E7F3F0]/65 dark:bg-[#121B1A] border border-[#D0E5E0] dark:border-white/10 space-y-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-[#0F4C45] dark:text-[#2DD4BF]" />
                <span>Core Team Behind SkillSwap</span>
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Add or update team members displayed in the Customer Panel (&ldquo;Meet the Core Team Behind SkillSwap&rdquo; &amp; About page). Upload a photo directly from your device or paste an image link.
              </p>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!teamName.trim() || !teamRoleTitle.trim()) {
                  showToast('Please enter team member Name and Work / Role Title.', 'error');
                  return;
                }
                const resolvedAvatar =
                  teamAvatar.trim() ||
                  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=300&auto=format&fit=crop&q=80';
                if (editingTeamId) {
                  await updateTeamMember(editingTeamId, {
                    name: teamName.trim(),
                    roleTitle: teamRoleTitle.trim(),
                    specialty: teamSpecialty.trim() || undefined,
                    bio: teamBio.trim() || undefined,
                    email: teamEmail.trim() || undefined,
                    avatar: resolvedAvatar,
                    order: Number(teamOrder) || 1,
                    active: teamActive,
                  });
                } else {
                  await addTeamMember({
                    name: teamName.trim(),
                    roleTitle: teamRoleTitle.trim(),
                    specialty: teamSpecialty.trim() || undefined,
                    bio: teamBio.trim() || undefined,
                    email: teamEmail.trim() || undefined,
                    avatar: resolvedAvatar,
                    order: Number(teamOrder) || adminTeam.length + 1,
                    active: teamActive,
                  });
                }
                setEditingTeamId(null);
                setTeamName('');
                setTeamRoleTitle('');
                setTeamSpecialty('');
                setTeamBio('');
                setTeamEmail('');
                setTeamAvatar('');
                setTeamOrder(adminTeam.length + 1);
                setTeamActive(true);
              }}
              className="p-5 rounded-2xl bg-white dark:bg-black/40 border border-slate-200/80 dark:border-white/10 space-y-4 text-xs"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Member Full Name *
                  </label>
                  <input
                    type="text"
                    value={teamName}
                    onChange={(e) => setTeamName(e.target.value)}
                    placeholder="e.g. Ayesha Khan"
                    required
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-black/50 border border-slate-300 dark:border-white/10"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Work / Role Title *
                  </label>
                  <input
                    type="text"
                    value={teamRoleTitle}
                    onChange={(e) => setTeamRoleTitle(e.target.value)}
                    placeholder="e.g. Lead Curriculum Architect"
                    required
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-black/50 border border-slate-300 dark:border-white/10"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Specialty / Department Tag
                  </label>
                  <input
                    type="text"
                    value={teamSpecialty}
                    onChange={(e) => setTeamSpecialty(e.target.value)}
                    placeholder="e.g. Full-Stack & Cloud Mentorship"
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-black/50 border border-slate-300 dark:border-white/10"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Quick Detail / Bio (Shown on Customer Panel Cards)
                </label>
                <textarea
                  value={teamBio}
                  onChange={(e) => setTeamBio(e.target.value)}
                  rows={2}
                  maxLength={400}
                  placeholder="Short summary of their work, experience, or responsibilities at SkillSwap..."
                  className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-black/50 border border-slate-300 dark:border-white/10"
                />
              </div>

              {/* Dual Photo Input: Direct File Upload OR URL Link */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    <ImageIcon className="w-4 h-4 text-[#0F4C45] dark:text-[#2DD4BF]" />
                    <span>Member Photo (Upload Picture OR Paste Image URL)</span>
                  </span>
                  {teamAvatar && (
                    <button
                      type="button"
                      onClick={() => setTeamAvatar('')}
                      className="text-[11px] font-semibold text-rose-500 hover:underline"
                    >
                      Clear Photo
                    </button>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  {/* Live Avatar Preview */}
                  <div className="w-16 h-16 rounded-2xl overflow-hidden bg-slate-200 dark:bg-black/60 border border-slate-300 dark:border-white/15 flex items-center justify-center shrink-0">
                    {teamAvatar ? (
                      <img src={teamAvatar} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <Users className="w-6 h-6 text-slate-400" />
                    )}
                  </div>

                  <div className="flex-1 w-full grid grid-cols-1 md:grid-cols-2 gap-3">
                    {/* Option 1: Upload Photo File */}
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                        Option 1: Upload Photo from Device
                      </label>
                      <label className="flex items-center justify-center gap-2 w-full p-2.5 rounded-xl bg-white dark:bg-black/50 border border-dashed border-[#0F4C45]/40 hover:border-[#0F4C45] cursor-pointer text-[#0F4C45] dark:text-[#2DD4BF] font-semibold transition-colors">
                        <Upload className="w-4 h-4 shrink-0" />
                        <span>{isUploadingAvatar ? 'Optimizing Image...' : 'Choose Image File'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            setIsUploadingAvatar(true);
                            try {
                              const dataUrl = await compressAvatarFile(file);
                              setTeamAvatar(dataUrl);
                              showToast('Photo uploaded & optimized!', 'success');
                            } catch (err) {
                              showToast(
                                err instanceof Error ? err.message : 'Could not process image file.',
                                'error'
                              );
                            } finally {
                              setIsUploadingAvatar(false);
                              e.target.value = '';
                            }
                          }}
                        />
                      </label>
                    </div>

                    {/* Option 2: Paste Photo URL Link */}
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                        Option 2: Or Paste Image URL Link
                      </label>
                      <input
                        type="url"
                        value={teamAvatar.startsWith('data:') ? '' : teamAvatar}
                        onChange={(e) => setTeamAvatar(e.target.value)}
                        placeholder={
                          teamAvatar.startsWith('data:')
                            ? 'Uploaded file active (paste URL to replace)'
                            : 'https://images.unsplash.com/...'
                        }
                        className="w-full p-2.5 rounded-xl bg-white dark:bg-black/50 border border-slate-300 dark:border-white/10 font-mono"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Contact Email (Optional)
                  </label>
                  <input
                    type="email"
                    value={teamEmail}
                    onChange={(e) => setTeamEmail(e.target.value)}
                    placeholder="member@skillswap.edu"
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-black/50 border border-slate-300 dark:border-white/10 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Display Order
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={999}
                    value={teamOrder}
                    onChange={(e) => setTeamOrder(Number(e.target.value) || 1)}
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-black/50 border border-slate-300 dark:border-white/10"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <label className="flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={teamActive}
                    onChange={(e) => setTeamActive(e.target.checked)}
                    className="w-4 h-4 rounded accent-[#0F4C45]"
                  />
                  <span>Show on Customer Panel</span>
                </label>

                <div className="flex items-center gap-2">
                  {editingTeamId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingTeamId(null);
                        setTeamName('');
                        setTeamRoleTitle('');
                        setTeamSpecialty('');
                        setTeamBio('');
                        setTeamEmail('');
                        setTeamAvatar('');
                        setTeamOrder(adminTeam.length + 1);
                        setTeamActive(true);
                      }}
                      className="px-4 py-2 rounded-full text-xs font-semibold text-slate-500"
                    >
                      Cancel Edit
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={isUploadingAvatar}
                    className="px-5 py-2.5 rounded-full text-xs font-bold bg-[#0F4C45] hover:bg-[#0A3732] disabled:opacity-50 text-white shadow-md"
                  >
                    {editingTeamId ? 'Save Team Member' : 'Add Team Member'}
                  </button>
                </div>
              </div>
            </form>

            {/* Existing Core Team List */}
            <div className="space-y-3">
              {adminTeam.length === 0 ? (
                <div className="p-8 rounded-2xl bg-white dark:bg-black/40 border border-slate-200/80 dark:border-white/10 text-center text-xs text-slate-500">
                  No team members added yet. Add your first team member above.
                </div>
              ) : (
                adminTeam.map((member: AdminProfile) => (
                  <div
                    key={member.id}
                    className="p-4 rounded-2xl bg-white dark:bg-black/40 border border-slate-200/80 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs"
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      <img
                        src={member.avatar}
                        alt={member.name}
                        className="w-12 h-12 rounded-2xl object-cover ring-2 ring-[#0F4C45]/20 shrink-0"
                      />
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-sm text-slate-900 dark:text-white">
                            {member.name}
                          </span>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#E7F3F0] text-[#0F4C45] dark:bg-[#14B8A6]/15 dark:text-[#2DD4BF]">
                            {member.roleTitle}
                          </span>
                          {member.specialty && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-200/70 dark:bg-white/10 text-slate-600 dark:text-slate-300">
                              {member.specialty}
                            </span>
                          )}
                        </div>
                        {member.bio && (
                          <p className="text-slate-600 dark:text-slate-300 line-clamp-2">
                            {member.bio}
                          </p>
                        )}
                        <div className="text-[10px] text-slate-400 font-mono">
                          Order #{member.order ?? 1}
                          {member.email ? ` • ${member.email}` : ''}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => updateTeamMember(member.id, { active: member.active === false })}
                        className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${
                          member.active !== false
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        {member.active !== false ? 'Live' : 'Hidden'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingTeamId(member.id);
                          setTeamName(member.name);
                          setTeamRoleTitle(member.roleTitle);
                          setTeamSpecialty(member.specialty || '');
                          setTeamBio(member.bio || '');
                          setTeamEmail(member.email || '');
                          setTeamAvatar(member.avatar || '');
                          setTeamOrder(member.order ?? 1);
                          setTeamActive(member.active !== false);
                        }}
                        className="p-1.5 text-slate-600 hover:bg-slate-100 dark:hover:bg-white/10 rounded-lg"
                        title="Edit Team Member"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteTeamMember(member.id)}
                        className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg"
                        title="Remove Team Member"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB: PAYMENT ACCOUNTS, REVENUE SPLIT (10-15%) & FOOTER / SOCIAL SETTINGS */}
      {activeTab === 'settings' && (
        <div className="space-y-10">
          {/* SECTION 0: INSTRUCTOR REVENUE SHARING POLICY (10% to 15%) */}
          <div className="p-6 sm:p-8 rounded-3xl bg-[#E7F3F0]/60 dark:bg-[#121B1A] border border-[#0F4C45]/20 shadow-sm space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#0F4C45]/15 pb-4">
              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F4C45] dark:text-[#FAF8F5] flex items-center gap-2">
                  <Percent className="w-5 h-5 text-[#14B8A6]" />
                  <span>Instructor Revenue Split Settings (10% – 15%)</span>
                </h2>
                <p className="text-xs text-[#1E282A]/75 dark:text-[#E7F3F0]/75 mt-1">
                  Configure the platform share between 10% and 15%. Instructors automatically receive the remaining 85%–90% of course or workshop pricing.
                </p>
              </div>
              <div className="px-4 py-2 rounded-2xl bg-white dark:bg-black/40 border border-[#0F4C45]/20 text-xs font-extrabold text-[#0F4C45] dark:text-[#2DD4BF] shrink-0">
                Active: {revenueSharePercent}% Admin / {100 - revenueSharePercent}% Instructor
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-7 space-y-4">
                <div className="flex flex-wrap gap-2">
                  {[10, 11, 12, 13, 14, 15].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => setDraftSharePercent(pct)}
                      className={`px-4 py-2 rounded-full text-xs font-extrabold transition-all ${
                        draftSharePercent === pct
                          ? 'bg-[#0F4C45] text-white shadow-md'
                          : 'bg-white dark:bg-black/40 text-[#0F4C45] dark:text-[#E7F3F0] border border-[#0F4C45]/20'
                      }`}
                    >
                      {pct}% Admin ({100 - pct}% Instructor)
                    </button>
                  ))}
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-bold text-[#0F4C45] dark:text-[#2DD4BF]">
                    <span>Platform Fee Slider (Strict 10%–15% Bound)</span>
                    <span>{draftSharePercent}%</span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={15}
                    step={1}
                    value={draftSharePercent}
                    onChange={(e) => setDraftSharePercent(Number(e.target.value))}
                    className="w-full accent-[#0F4C45]"
                  />
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => updateRevenueSharePercent(draftSharePercent)}
                    className="px-5 py-2.5 rounded-full text-xs font-extrabold bg-[#0F4C45] hover:bg-[#0A3732] text-white shadow-md transition-all"
                  >
                    Save Revenue Split ({draftSharePercent}% / {100 - draftSharePercent}%)
                  </button>
                  <span className="text-[11px] text-[#1E282A]/70 dark:text-[#E7F3F0]/70">
                    Payouts settle manually via verified IBFT bank transfer (no automated card gateway configured).
                  </span>
                </div>
              </div>

              <div className="lg:col-span-5 p-5 rounded-2xl bg-white dark:bg-black/40 border border-[#0F4C45]/15 space-y-2.5 text-xs">
                <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                  Example Split on Rs. 10,000 Offering
                </div>
                {(() => {
                  const preview = calculateSplit(10000);
                  return (
                    <>
                      <div className="flex justify-between">
                        <span className="text-slate-600 dark:text-slate-300">Platform Share ({draftSharePercent}%):</span>
                        <span className="font-bold text-[#0F4C45] dark:text-[#2DD4BF]">
                          {formatPrice(Math.round((10000 * draftSharePercent) / 100))}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600 dark:text-slate-300">Instructor Payout ({100 - draftSharePercent}%):</span>
                        <span className="font-extrabold text-emerald-600 dark:text-emerald-400">
                          {formatPrice(10000 - Math.round((10000 * draftSharePercent) / 100))}
                        </span>
                      </div>
                      <div className="pt-2 border-t border-slate-100 dark:border-white/10 text-[11px] text-slate-500">
                        Currently saved live rule: {preview.platformSharePercent}% Admin / {preview.instructorSharePercent}% Instructor.
                      </div>
                    </>
                  );
                })()}
              </div>
            </div>
          </div>

          {/* SECTION 1: BANK & PAYMENT METHODS */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
                  Payment Accounts & Bank Details
                </h2>
                <p className="text-xs text-slate-500">
                  Configure Bank Alfalah, IBFT, JazzCash, and EasyPaisa account numbers, IBANs, and checkout instructions.
                </p>
              </div>
              <button
                onClick={() => {
                  setEditingBankId(null);
                  setBankMethod('Bank Transfer');
                  setBankBankName('');
                  setBankTitle('');
                  setBankNumber('');
                  setBankIban('');
                  setBankBranch('');
                  setBankInstructions('Send fee via 1-Link IBFT, write order number in remarks, and upload screenshot.');
                  setBankBadge('1-Link IBFT');
                  setBankEnabled(true);
                  setShowBankModal(true);
                }}
                className="px-4 py-2.5 rounded-full text-xs font-bold bg-[#0F4C45] hover:bg-[#0A3732] text-white shadow-md shadow-[#0F4C45]/25 flex items-center gap-1.5 self-start sm:self-auto transition-all"
              >
                <Plus className="w-3.5 h-3.5" /> Add New Payment Method
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {siteSettings.bankAccounts.map((acc) => (
                <div
                  key={acc.id}
                  className="p-5 rounded-3xl bg-white dark:bg-black/40 border border-[#D0E5E0] dark:border-white/10 shadow-sm flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-sm text-slate-900 dark:text-white">
                        {acc.method}
                      </span>
                      <button
                        onClick={() => updateBankAccount({ ...acc, enabled: !acc.enabled })}
                        className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase transition-colors ${
                          acc.enabled
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                            : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {acc.enabled ? 'Active' : 'Disabled'}
                      </button>
                    </div>

                    <div className="space-y-1.5 text-slate-600 dark:text-slate-300">
                      {acc.bankName && (
                        <div>
                          Bank: <strong className="text-slate-900 dark:text-white">{acc.bankName}</strong>
                        </div>
                      )}
                      <div>
                        Title: <strong className="text-slate-900 dark:text-white">{acc.accountTitle}</strong>
                      </div>
                      <div>
                        Account #: <strong className="font-mono text-[#0F4C45] dark:text-[#2DD4BF]">{acc.accountNumber}</strong>
                      </div>
                      {acc.iban && (
                        <div>
                          IBAN: <strong className="font-mono text-[11px]">{acc.iban}</strong>
                        </div>
                      )}
                      {acc.branchCode && (
                        <div className="text-[11px] text-slate-400">
                          Branch: {acc.branchCode}
                        </div>
                      )}
                      <p className="text-[11px] text-slate-500 italic pt-1 border-t border-slate-100 dark:border-white/5 line-clamp-2">
                        "{acc.instructions}"
                      </p>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 dark:border-white/5 flex items-center justify-between gap-2">
                    <button
                      onClick={() => {
                        setEditingBankId(acc.id);
                        setBankMethod(acc.method);
                        setBankBankName(acc.bankName || '');
                        setBankTitle(acc.accountTitle);
                        setBankNumber(acc.accountNumber);
                        setBankIban(acc.iban || '');
                        setBankBranch(acc.branchCode || '');
                        setBankInstructions(acc.instructions);
                        setBankBadge(acc.badge || 'Active');
                        setBankEnabled(acc.enabled);
                        setShowBankModal(true);
                      }}
                      className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-white/10 dark:hover:bg-white/15 text-slate-800 dark:text-slate-200 flex items-center gap-1.5 transition-colors"
                    >
                      <Edit className="w-3.5 h-3.5" />
                      <span>Edit Details</span>
                    </button>

                    <button
                      onClick={() => deleteBankAccount(acc.id)}
                      className="p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-full transition-colors"
                      title="Delete Payment Account"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* SECTION 2: CUSTOMER HERO, FOOTER DATA & SOCIAL LINKS */}
          <div className="p-6 sm:p-8 rounded-3xl bg-[#E7F3F0]/65 dark:bg-[#121B1A] border border-[#D0E5E0] dark:border-white/10 shadow-sm space-y-6">
            <div className="border-b border-slate-200/80 dark:border-white/10 pb-4">
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
                Customer Storefront Hero, Footer &amp; Social Links
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Customize the Customer Panel home headline, subheadline, footer bio, social links, WhatsApp support desk, and trust badges.
              </p>
            </div>

            <form onSubmit={handleSaveFooterSettings} className="space-y-6 text-xs">
              {/* Storefront Hero Editor */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-white dark:bg-black/40 border border-slate-200/80 dark:border-white/10">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">
                    Customer Home Hero Headline
                  </label>
                  <input
                    type="text"
                    value={heroHeadlineInput}
                    onChange={(e) => setHeroHeadlineInput(e.target.value)}
                    placeholder="Master High-Impact Tech & Design with Industry Leaders."
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-black/50 border border-slate-300 dark:border-white/10 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">
                    Customer Home Hero Subheadline
                  </label>
                  <input
                    type="text"
                    value={heroSubheadlineInput}
                    onChange={(e) => setHeroSubheadlineInput(e.target.value)}
                    placeholder="Enterprise engineering, UI/UX design & AI courses..."
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-black/50 border border-slate-300 dark:border-white/10 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              {/* Footer About Text */}
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">
                  Footer Brand &amp; About Description
                </label>
                <textarea
                  value={footerDescInput}
                  onChange={(e) => setFooterDescInput(e.target.value)}
                  rows={3}
                  className="w-full p-3 rounded-2xl bg-white dark:bg-black/50 border border-slate-300 dark:border-white/10 text-slate-900 dark:text-white focus:ring-2 focus:ring-[#14B8A6] focus:outline-none"
                  placeholder="Describe your academy mission and offerings..."
                />
              </div>

              {/* Social Media Links */}
              <div className="space-y-3">
                <h3 className="font-bold text-xs uppercase tracking-wider text-[#0F4C45] dark:text-[#2DD4BF]">
                  Social Media Profile Links
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-slate-500 font-semibold mb-1">Twitter / X URL</label>
                    <input
                      type="url"
                      value={twitterInput}
                      onChange={(e) => setTwitterInput(e.target.value)}
                      placeholder="https://twitter.com/skillswap_edu"
                      className="w-full p-2.5 rounded-xl bg-white dark:bg-black/50 border border-slate-300 dark:border-white/10"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 font-semibold mb-1">LinkedIn URL</label>
                    <input
                      type="url"
                      value={linkedinInput}
                      onChange={(e) => setLinkedinInput(e.target.value)}
                      placeholder="https://linkedin.com/company/skillswap-edu"
                      className="w-full p-2.5 rounded-xl bg-white dark:bg-black/50 border border-slate-300 dark:border-white/10"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 font-semibold mb-1">GitHub URL</label>
                    <input
                      type="url"
                      value={githubInput}
                      onChange={(e) => setGithubInput(e.target.value)}
                      placeholder="https://github.com/skillswap-edu"
                      className="w-full p-2.5 rounded-xl bg-white dark:bg-black/50 border border-slate-300 dark:border-white/10"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 font-semibold mb-1">YouTube URL</label>
                    <input
                      type="url"
                      value={youtubeInput}
                      onChange={(e) => setYoutubeInput(e.target.value)}
                      placeholder="https://youtube.com/@skillswap_academy"
                      className="w-full p-2.5 rounded-xl bg-white dark:bg-black/50 border border-slate-300 dark:border-white/10"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 font-semibold mb-1">Instagram URL</label>
                    <input
                      type="url"
                      value={instagramInput}
                      onChange={(e) => setInstagramInput(e.target.value)}
                      placeholder="https://instagram.com/skillswap_edu"
                      className="w-full p-2.5 rounded-xl bg-white dark:bg-black/50 border border-slate-300 dark:border-white/10"
                    />
                  </div>
                </div>
              </div>

              {/* Support & WhatsApp Settings */}
              <div className="space-y-3">
                <h3 className="font-bold text-xs uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  Student Support & WhatsApp Desk
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-slate-500 font-semibold mb-1">Support Email</label>
                    <input
                      type="email"
                      value={supportEmailInput}
                      onChange={(e) => setSupportEmailInput(e.target.value)}
                      placeholder="support@skillswap.edu"
                      className="w-full p-2.5 rounded-xl bg-white dark:bg-black/50 border border-slate-300 dark:border-white/10"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 font-semibold mb-1">Support Phone</label>
                    <input
                      type="text"
                      value={supportPhoneInput}
                      onChange={(e) => setSupportPhoneInput(e.target.value)}
                      placeholder="+92 300 8472910"
                      className="w-full p-2.5 rounded-xl bg-white dark:bg-black/50 border border-slate-300 dark:border-white/10"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 font-semibold mb-1">WhatsApp Number</label>
                    <input
                      type="text"
                      value={whatsappNumberInput}
                      onChange={(e) => setWhatsappNumberInput(e.target.value)}
                      placeholder="+923008472910"
                      className="w-full p-2.5 rounded-xl bg-white dark:bg-black/50 border border-slate-300 dark:border-white/10"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 font-semibold mb-1">WhatsApp Default Message</label>
                    <input
                      type="text"
                      value={whatsappMessageInput}
                      onChange={(e) => setWhatsappMessageInput(e.target.value)}
                      placeholder="Hi SkillSwap! I have an enrollment inquiry..."
                      className="w-full p-2.5 rounded-xl bg-white dark:bg-black/50 border border-slate-300 dark:border-white/10"
                    />
                  </div>
                </div>
              </div>

              {/* Payment Assurances & Copyright */}
              <div className="space-y-3">
                <h3 className="font-bold text-xs uppercase tracking-wider text-slate-400">
                  Payment Trust Badges & Legal Notice
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-slate-500 font-semibold mb-1">Payment Assurance 1</label>
                    <input
                      type="text"
                      value={assurance1Input}
                      onChange={(e) => setAssurance1Input(e.target.value)}
                      placeholder="Bank Alfalah 1-Link IBFT"
                      className="w-full p-2.5 rounded-xl bg-white dark:bg-black/50 border border-slate-300 dark:border-white/10"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 font-semibold mb-1">Payment Assurance 2</label>
                    <input
                      type="text"
                      value={assurance2Input}
                      onChange={(e) => setAssurance2Input(e.target.value)}
                      placeholder="JazzCash & EasyPaisa Wallets"
                      className="w-full p-2.5 rounded-xl bg-white dark:bg-black/50 border border-slate-300 dark:border-white/10"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 font-semibold mb-1">Copyright Line</label>
                    <input
                      type="text"
                      value={copyrightInput}
                      onChange={(e) => setCopyrightInput(e.target.value)}
                      placeholder="SkillSwap EdTech Ltd. All Rights Reserved."
                      className="w-full p-2.5 rounded-xl bg-white dark:bg-black/50 border border-slate-300 dark:border-white/10"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="px-6 py-3 rounded-full text-xs font-bold bg-[#0F4C45] hover:bg-[#0A3732] text-white shadow-lg shadow-[#0F4C45]/30 flex items-center gap-2 transition-all hover:scale-105"
                >
                  <Check className="w-4 h-4" />
                  <span>Save Footer & Social Links Settings</span>
                </button>
              </div>
            </form>
          </div>

          {/* SECTION 3: FRESH HANDOVER DATA RESET */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#121B1A] border border-amber-500/30 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <h2 className="text-lg sm:text-xl font-extrabold text-[#0F4C45] dark:text-[#FAF8F5] flex items-center gap-2">
                <RotateCcw className="w-5 h-5 text-amber-600" />
                <span>Fresh Handover Version Reset</span>
              </h2>
              <p className="text-xs text-[#1E282A]/75 dark:text-[#E7F3F0]/75 leading-relaxed">
                Removes bloated test/dummy records from courses, skills, workshops, orders, enrollments, reviews, news, and instructors, restoring only minimal starter items so you can cleanly demonstrate and hand over the platform. Authorized admin &amp; registered user logins stay untouched.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowHandoverResetModal(true)}
              className="px-5 py-3 rounded-full text-xs font-extrabold bg-amber-600 hover:bg-amber-700 text-white shadow-md flex items-center gap-2 shrink-0 self-start sm:self-auto transition-all"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset to Fresh Handover State</span>
            </button>
          </div>
        </div>
      )}

      {/* TAB: INSTRUCTOR PROPOSALS REVIEW QUEUE */}
      {activeTab === 'proposals' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-white/10 pb-4">
            <div>
              <h2 className="text-2xl font-extrabold text-[#0F4C45] dark:text-[#FAF8F5] flex items-center gap-2">
                <FileCheck className="w-6 h-6 text-[#14B8A6]" />
                <span>Instructor Submissions &amp; Approval Queue</span>
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Review course and workshop proposals before they publish to Services. Active revenue split: {revenueSharePercent}% Admin / {100 - revenueSharePercent}% Instructor.
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleSelectTab('settings')}
              className="px-4 py-2 rounded-full text-xs font-bold bg-[#E7F3F0] text-[#0F4C45] hover:bg-[#d6eae5] self-start sm:self-auto"
            >
              Adjust {revenueSharePercent}% Revenue Split &rarr;
            </button>
          </div>

          {proposals.length === 0 ? (
            <div className="p-12 text-center rounded-3xl bg-[#E7F3F0]/40 border border-dashed border-[#0F4C45]/20 text-xs text-slate-500">
              No instructor course or workshop proposals have been submitted yet.
            </div>
          ) : (
            <div className="space-y-4">
              {proposals.map((prop) => {
                const split = calculateSplit(prop.proposedPrice);
                const noteVal = proposalNotesMap[prop.id] ?? prop.adminNotes ?? '';
                return (
                  <div
                    key={prop.id}
                    className="p-6 rounded-3xl bg-white dark:bg-[#121B1A] border border-slate-200 dark:border-white/10 shadow-sm space-y-4 text-xs"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                      <div className="space-y-2 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-[#E7F3F0] text-[#0F4C45]">
                            {prop.type}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              prop.status === 'approved'
                                ? 'bg-emerald-100 text-emerald-800'
                                : prop.status === 'rejected'
                                ? 'bg-rose-100 text-rose-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {prop.status.replace('_', ' ')}
                          </span>
                          <span className="text-[11px] text-slate-400">
                            By <strong>{prop.instructorName}</strong> ({prop.instructorEmail})
                          </span>
                        </div>

                        <h3 className="text-lg font-extrabold text-[#0F4C45] dark:text-[#FAF8F5]">
                          {prop.title}
                        </h3>
                        <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                          {prop.description}
                        </p>

                        {prop.scheduleProposal && (
                          <div className="text-[11px] text-slate-500">
                            <strong>Proposed Schedule:</strong> {prop.scheduleProposal}
                          </div>
                        )}
                        {prop.learningOutcomes && prop.learningOutcomes.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {prop.learningOutcomes.map((out, i) => (
                              <span
                                key={i}
                                className="px-2.5 py-1 rounded-xl bg-[#FAF8F5] dark:bg-black/30 border border-slate-200 dark:border-white/5 text-[11px]"
                              >
                                • {out}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Price & 10-15% Split Box */}
                      <div className="lg:w-72 shrink-0 p-4 rounded-2xl bg-[#E7F3F0]/60 dark:bg-black/30 border border-[#0F4C45]/15 space-y-2">
                        <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                          Pricing &amp; Revenue Breakdown
                        </div>
                        <div className="flex justify-between">
                          <span>Proposed Tuition:</span>
                          <strong className="text-[#0F4C45] dark:text-[#FAF8F5]">
                            {formatPrice(prop.proposedPrice)}
                          </strong>
                        </div>
                        <div className="flex justify-between text-slate-600 dark:text-slate-300">
                          <span>Admin Share ({split.platformSharePercent}%):</span>
                          <strong>{formatPrice(split.platformFee)}</strong>
                        </div>
                        <div className="flex justify-between text-emerald-700 dark:text-emerald-400 font-bold border-t border-[#0F4C45]/10 pt-1.5">
                          <span>Instructor Share ({split.instructorSharePercent}%):</span>
                          <span>{formatPrice(split.instructorEarnings)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-100 dark:border-white/5 flex flex-col sm:flex-row sm:items-center gap-3">
                      <input
                        type="text"
                        value={noteVal}
                        onChange={(e) =>
                          setProposalNotesMap((prev) => ({ ...prev, [prop.id]: e.target.value }))
                        }
                        placeholder="Optional review feedback or schedule adjustment notes for instructor..."
                        className="flex-1 p-2.5 rounded-xl bg-[#FAF8F5] dark:bg-black/40 border border-slate-300 dark:border-white/10"
                      />
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => adminReviewProposal(prop.id, 'approved', noteVal)}
                          className="px-4 py-2 rounded-full font-bold bg-[#0F4C45] hover:bg-[#0A3732] text-white flex items-center gap-1.5 shadow-sm"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{prop.status === 'approved' ? 'Re-Publish' : 'Approve & Publish'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => adminReviewProposal(prop.id, 'rejected', noteVal)}
                          className="px-4 py-2 rounded-full font-semibold bg-rose-50 text-rose-600 hover:bg-rose-100"
                        >
                          Reject
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteProposal(prop.id)}
                          className="p-2 text-rose-500 hover:bg-rose-50 rounded-full"
                          title="Delete Proposal"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB: SKILLS & WORKSHOPS SERVICES MANAGEMENT */}
      {activeTab === 'services_manage' && (
        <div className="space-y-10">
          {/* PART A: SKILLS CATALOG */}
          <div className="p-6 sm:p-8 rounded-3xl bg-[#E7F3F0]/50 dark:bg-[#121B1A] border border-[#0F4C45]/15 space-y-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F4C45] dark:text-[#FAF8F5] flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#14B8A6]" />
                <span>Skills Catalog Manager ({skills.length})</span>
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Manage the skills and competencies shown in Section 2 of the public Services page.
              </p>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!skillTitle.trim()) return;
                const compArr = skillCompetencies
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean);
                if (editingSkillId) {
                  await updateSkill(editingSkillId, {
                    title: skillTitle.trim(),
                    category: skillCategory.trim() || 'Engineering',
                    level: skillLevel.trim() || 'All Levels',
                    description: skillDesc.trim(),
                    competencies: compArr,
                    status: skillStatus,
                  });
                } else {
                  await addSkill({
                    title: skillTitle.trim(),
                    category: skillCategory.trim() || 'Engineering',
                    level: skillLevel.trim() || 'All Levels',
                    description: skillDesc.trim(),
                    competencies: compArr.length > 0 ? compArr : ['Practical Application'],
                    status: skillStatus,
                    order: skills.length + 1,
                  });
                }
                setEditingSkillId(null);
                setSkillTitle('');
                setSkillCategory('Engineering');
                setSkillLevel('All Levels');
                setSkillDesc('');
                setSkillCompetencies('');
                setSkillStatus('active');
              }}
              className="p-5 rounded-2xl bg-white dark:bg-black/40 border border-slate-200/80 dark:border-white/10 space-y-3 text-xs"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold mb-1">Skill Title *</label>
                  <input
                    type="text"
                    value={skillTitle}
                    onChange={(e) => setSkillTitle(e.target.value)}
                    placeholder="e.g. Cloud DevOps & Kubernetes"
                    required
                    className="w-full p-2.5 rounded-xl bg-[#FAF8F5] dark:bg-black/50 border border-slate-300 dark:border-white/10"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Category</label>
                  <input
                    type="text"
                    value={skillCategory}
                    onChange={(e) => setSkillCategory(e.target.value)}
                    placeholder="Engineering"
                    className="w-full p-2.5 rounded-xl bg-[#FAF8F5] dark:bg-black/50 border border-slate-300 dark:border-white/10"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Skill Level</label>
                  <input
                    type="text"
                    value={skillLevel}
                    onChange={(e) => setSkillLevel(e.target.value)}
                    placeholder="Beginner to Advanced"
                    className="w-full p-2.5 rounded-xl bg-[#FAF8F5] dark:bg-black/50 border border-slate-300 dark:border-white/10"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold mb-1">Description</label>
                <textarea
                  rows={2}
                  value={skillDesc}
                  onChange={(e) => setSkillDesc(e.target.value)}
                  placeholder="Describe what learners achieve with this skill..."
                  className="w-full p-2.5 rounded-xl bg-[#FAF8F5] dark:bg-black/50 border border-slate-300 dark:border-white/10"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                <div className="sm:col-span-2">
                  <label className="block font-bold mb-1">Competencies (comma-separated)</label>
                  <input
                    type="text"
                    value={skillCompetencies}
                    onChange={(e) => setSkillCompetencies(e.target.value)}
                    placeholder="React 19, TypeScript, REST APIs, Testing"
                    className="w-full p-2.5 rounded-xl bg-[#FAF8F5] dark:bg-black/50 border border-slate-300 dark:border-white/10"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Status</label>
                  <select
                    value={skillStatus}
                    onChange={(e) => setSkillStatus(e.target.value as Skill['status'])}
                    className="w-full p-2.5 rounded-xl bg-[#FAF8F5] dark:bg-slate-800 border border-slate-300 dark:border-white/10"
                  >
                    <option value="active">Active (Visible)</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-1">
                {editingSkillId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingSkillId(null);
                      setSkillTitle('');
                      setSkillDesc('');
                      setSkillCompetencies('');
                    }}
                    className="px-4 py-2 rounded-full text-slate-500 font-semibold"
                  >
                    Cancel Edit
                  </button>
                )}
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-full font-bold bg-[#0F4C45] hover:bg-[#0A3732] text-white shadow-sm"
                >
                  {editingSkillId ? 'Update Skill' : 'Add Skill to Services'}
                </button>
              </div>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {skills.map((sk) => (
                <div
                  key={sk.id}
                  className="p-4 rounded-2xl bg-white dark:bg-black/40 border border-slate-200 dark:border-white/10 flex items-start justify-between gap-3 text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-[#0F4C45] dark:text-[#FAF8F5]">{sk.title}</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#E7F3F0] text-[#0F4C45]">
                        {sk.category}
                      </span>
                    </div>
                    <p className="text-slate-500 line-clamp-2">{sk.description}</p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingSkillId(sk.id);
                        setSkillTitle(sk.title);
                        setSkillCategory(sk.category);
                        setSkillLevel(sk.level || 'All Levels');
                        setSkillDesc(sk.description || '');
                        setSkillCompetencies((sk.competencies || []).join(', '));
                        setSkillStatus(sk.status);
                      }}
                      className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-lg"
                      title="Edit Skill"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteSkill(sk.id)}
                      className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"
                      title="Delete Skill"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* PART B: WORKSHOPS & PLACEHOLDERS */}
          <div className="p-6 sm:p-8 rounded-3xl bg-[#E7F3F0]/50 dark:bg-[#121B1A] border border-[#0F4C45]/15 space-y-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F4C45] dark:text-[#FAF8F5] flex items-center gap-2">
                <Calendar className="w-5 h-5 text-[#14B8A6]" />
                <span>Workshops &amp; Schedule Placeholders ({workshops.length})</span>
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Schedule live workshops or edit existing [Admin Placeholder] items before publishing real cohorts to Services.
              </p>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!wsTitle.trim()) return;
                const topicsArr = wsTopics
                  .split(',')
                  .map((t) => t.trim())
                  .filter(Boolean);
                if (editingWorkshopId) {
                  await updateWorkshop(editingWorkshopId, {
                    title: wsTitle.trim(),
                    description: wsDesc.trim(),
                    schedule: wsSchedule.trim() || '[Admin: Schedule TBD]',
                    duration: wsDuration.trim() || '3 Hours',
                    instructorName: wsInstructorName.trim() || 'SkillSwap Faculty',
                    price: Math.max(0, Number(wsPrice) || 0),
                    format: wsFormat,
                    capacity: Math.max(1, Number(wsCapacity) || 40),
                    topics: topicsArr,
                    status: wsStatus,
                    isPlaceholder: wsIsPlaceholder,
                  });
                } else {
                  await addWorkshop({
                    title: wsTitle.trim(),
                    description: wsDesc.trim(),
                    schedule: wsSchedule.trim() || '[Admin: Schedule TBD]',
                    duration: wsDuration.trim() || '3 Hours',
                    instructorName: wsInstructorName.trim() || 'SkillSwap Faculty',
                    price: Math.max(0, Number(wsPrice) || 0),
                    format: wsFormat,
                    capacity: Math.max(1, Number(wsCapacity) || 40),
                    topics: topicsArr,
                    status: wsStatus,
                    isPlaceholder: wsIsPlaceholder,
                  });
                }
                setEditingWorkshopId(null);
                setWsTitle('');
                setWsDesc('');
                setWsSchedule('');
                setWsDuration('3 Hours');
                setWsTopics('');
                setWsPrice(2000);
                setWsIsPlaceholder(false);
              }}
              className="p-5 rounded-2xl bg-white dark:bg-black/40 border border-slate-200/80 dark:border-white/10 space-y-3 text-xs"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <div className="lg:col-span-2">
                  <label className="block font-bold mb-1">Workshop Title *</label>
                  <input
                    type="text"
                    value={wsTitle}
                    onChange={(e) => setWsTitle(e.target.value)}
                    placeholder="e.g. Live AI Agents Workshop with Gemini API"
                    required
                    className="w-full p-2.5 rounded-xl bg-[#FAF8F5] dark:bg-black/50 border border-slate-300 dark:border-white/10"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Instructor Name</label>
                  <input
                    type="text"
                    value={wsInstructorName}
                    onChange={(e) => setWsInstructorName(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-[#FAF8F5] dark:bg-black/50 border border-slate-300 dark:border-white/10"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div className="sm:col-span-2">
                  <label className="block font-bold mb-1">Schedule (Date &amp; Time)</label>
                  <input
                    type="text"
                    value={wsSchedule}
                    onChange={(e) => setWsSchedule(e.target.value)}
                    placeholder="Saturday, Dec 20, 2026 • 3:00 PM PKT"
                    className="w-full p-2.5 rounded-xl bg-[#FAF8F5] dark:bg-black/50 border border-slate-300 dark:border-white/10"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Price (PKR)</label>
                  <input
                    type="number"
                    min="0"
                    value={wsPrice}
                    onChange={(e) => setWsPrice(Number(e.target.value) || 0)}
                    className="w-full p-2.5 rounded-xl bg-[#FAF8F5] dark:bg-black/50 border border-slate-300 dark:border-white/10 font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Format</label>
                  <select
                    value={wsFormat}
                    onChange={(e) => setWsFormat(e.target.value as Workshop['format'] & string)}
                    className="w-full p-2.5 rounded-xl bg-[#FAF8F5] dark:bg-slate-800 border border-slate-300 dark:border-white/10"
                  >
                    <option value="Live Online">Live Online</option>
                    <option value="In-Person">In-Person</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="Recorded + Q&A">Recorded + Q&amp;A</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold mb-1">Description</label>
                <textarea
                  rows={2}
                  value={wsDesc}
                  onChange={(e) => setWsDesc(e.target.value)}
                  placeholder="Describe the workshop syllabus and practical build..."
                  className="w-full p-2.5 rounded-xl bg-[#FAF8F5] dark:bg-black/50 border border-slate-300 dark:border-white/10"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block font-bold mb-1">Topics (comma-separated)</label>
                  <input
                    type="text"
                    value={wsTopics}
                    onChange={(e) => setWsTopics(e.target.value)}
                    placeholder="Topic 1, Topic 2, Live Q&A"
                    className="w-full p-2.5 rounded-xl bg-[#FAF8F5] dark:bg-black/50 border border-slate-300 dark:border-white/10"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Status</label>
                  <select
                    value={wsStatus}
                    onChange={(e) => setWsStatus(e.target.value as Workshop['status'])}
                    className="w-full p-2.5 rounded-xl bg-[#FAF8F5] dark:bg-slate-800 border border-slate-300 dark:border-white/10"
                  >
                    <option value="upcoming">Upcoming (Open)</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <label className="flex items-center gap-2 font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={wsIsPlaceholder}
                    onChange={(e) => setWsIsPlaceholder(e.target.checked)}
                    className="w-4 h-4 rounded"
                  />
                  <span>Mark as [Admin Placeholder] awaiting final dates/pricing</span>
                </label>

                <div className="flex items-center gap-2">
                  {editingWorkshopId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingWorkshopId(null);
                        setWsTitle('');
                        setWsDesc('');
                        setWsSchedule('');
                        setWsTopics('');
                      }}
                      className="px-4 py-2 rounded-full text-slate-500 font-semibold"
                    >
                      Cancel Edit
                    </button>
                  )}
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-full font-bold bg-[#0F4C45] hover:bg-[#0A3732] text-white shadow-sm"
                  >
                    {editingWorkshopId ? 'Update Workshop' : 'Add Workshop to Services'}
                  </button>
                </div>
              </div>
            </form>

            <div className="space-y-3">
              {workshops.map((ws) => (
                <div
                  key={ws.id}
                  className="p-4 rounded-2xl bg-white dark:bg-black/40 border border-slate-200 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-sm text-[#0F4C45] dark:text-[#FAF8F5]">{ws.title}</span>
                      {ws.isPlaceholder && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                          [Admin Placeholder]
                        </span>
                      )}
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#E7F3F0] text-[#0F4C45]">
                        {formatPrice(ws.price || 0)}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {ws.schedule} • {ws.instructorName} • Seats: {ws.registeredCount || 0}/{ws.capacity || 40}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingWorkshopId(ws.id);
                        setWsTitle(ws.title);
                        setWsDesc(ws.description || '');
                        setWsSchedule(ws.schedule || '');
                        setWsDuration(ws.duration || '3 Hours');
                        setWsInstructorName(ws.instructorName || 'SkillSwap Faculty');
                        setWsPrice(ws.price || 0);
                        setWsFormat(ws.format || 'Live Online');
                        setWsCapacity(ws.capacity || 40);
                        setWsTopics((ws.topics || []).join(', '));
                        setWsStatus(ws.status);
                        setWsIsPlaceholder(Boolean(ws.isPlaceholder));
                      }}
                      className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-lg"
                      title="Edit Workshop"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteWorkshop(ws.id)}
                      className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"
                      title="Delete Workshop"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB: INSTRUCTORS DIRECTORY CRUD (SEEDED + REGISTERED + CUSTOM) */}
      {activeTab === 'instructors_manage' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-white/10 pb-4">
            <div>
              <h2 className="text-2xl font-extrabold text-[#0F4C45] dark:text-[#FAF8F5] flex items-center gap-2">
                <GraduationCap className="w-6 h-6 text-[#14B8A6]" />
                <span>Instructors Directory ({adminInstructors.length})</span>
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                All starter/seeded and registered instructors appear here. Add, edit, approve/hide, or delete profiles — changes sync live with the public Instructor page and Course dropdowns.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setEditingInstructorId(null);
                setInstName('');
                setInstTitle('');
                setInstBio('');
                setInstAvatar(
                  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80'
                );
                setInstSkillsInput('React, TypeScript, Web Engineering');
                setInstSubjectsInput('Full-Stack Web Engineering');
                setInstExpYears(3);
                setInstRating(4.9);
                setInstStudentsCount(0);
                setInstApproved(true);
                setShowInstructorModal(true);
              }}
              className="px-5 py-2.5 rounded-full text-xs font-bold bg-[#0F4C45] hover:bg-[#0A3732] text-white shadow-md flex items-center gap-1.5 self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" /> Add Instructor
            </button>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={instructorSearch}
                onChange={(e) => setInstructorSearch(e.target.value)}
                placeholder="Search instructors by name, role, or skill..."
                className="w-full pl-10 pr-4 py-2.5 rounded-full bg-white dark:bg-[#121B1A] border border-slate-200 dark:border-white/10 text-xs"
              />
            </div>
          </div>

          {(() => {
            const q = instructorSearch.trim().toLowerCase();
            const filteredInst = adminInstructors.filter((inst) => {
              if (!q) return true;
              return (
                inst.name.toLowerCase().includes(q) ||
                inst.title.toLowerCase().includes(q) ||
                inst.bio.toLowerCase().includes(q) ||
                (inst.skills || []).some((s) => s.toLowerCase().includes(q)) ||
                (inst.teachingSubjects || []).some((s) => s.toLowerCase().includes(q))
              );
            });

            if (filteredInst.length === 0) {
              return (
                <div className="p-10 rounded-3xl bg-[#E7F3F0]/50 dark:bg-[#121B1A] border border-dashed border-[#0F4C45]/20 text-center text-xs text-slate-500">
                  No instructors found. Click &ldquo;+ Add Instructor&rdquo; to create a profile.
                </div>
              );
            }

            return (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredInst.map((inst) => {
                  const assignedCourses = courses.filter(
                    (c) => c.instructorId === inst.id || (inst.uid && c.instructorId === inst.uid)
                  ).length;
                  const assignedWorkshops = workshops.filter(
                    (w) =>
                      w.instructorId === inst.id ||
                      (inst.uid && w.instructorId === inst.uid) ||
                      (w.instructorName || '').toLowerCase().includes(inst.name.trim().toLowerCase())
                  ).length;

                  return (
                    <div
                      key={inst.id}
                      className="p-5 rounded-3xl bg-[#E7F3F0]/65 dark:bg-[#121B1A] border border-[#D0E5E0] dark:border-white/10 flex flex-col justify-between gap-4 text-xs"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <img
                              src={inst.avatar}
                              alt={inst.name}
                              className="w-12 h-12 rounded-2xl object-cover border border-[#0F4C45]/20 shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="font-extrabold text-sm text-[#0F4C45] dark:text-[#FAF8F5] truncate">
                                {inst.name}
                              </div>
                              <div className="text-[11px] text-slate-600 dark:text-slate-300 truncate">
                                {inst.title}
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-1.5 justify-end shrink-0">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                inst.approved !== false
                                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                  : 'bg-amber-100 text-amber-800 border border-amber-300'
                              }`}
                            >
                              {inst.approved !== false ? 'Approved Public' : 'Hidden'}
                            </span>
                          </div>
                        </div>

                        <p className="text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
                          {inst.bio}
                        </p>

                        {(inst.skills || []).length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {(inst.skills || []).slice(0, 5).map((sk) => (
                              <span
                                key={sk}
                                className="px-2 py-0.5 rounded-full bg-white dark:bg-black/40 border border-[#0F4C45]/15 text-[10px] font-semibold text-[#0F4C45] dark:text-[#2DD4BF]"
                              >
                                {sk}
                              </span>
                            ))}
                          </div>
                        )}

                        <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 pt-1">
                          <span>Rating: {inst.rating.toFixed(1)}</span>
                          <span>• {inst.experienceYears || 1}+ yrs exp</span>
                          <span>• {assignedCourses} courses, {assignedWorkshops} workshops</span>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-slate-200/70 dark:border-white/10 flex flex-wrap items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => updateInstructor(inst.id, { approved: inst.approved === false })}
                          className={`px-3.5 py-1.5 rounded-full text-[11px] font-bold transition-colors ${
                            inst.approved !== false
                              ? 'border border-amber-500/40 text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/20'
                              : 'bg-[#0F4C45] text-white hover:bg-[#0A3732]'
                          }`}
                        >
                          {inst.approved !== false ? 'Hide from Public' : 'Approve & Publish'}
                        </button>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingInstructorId(inst.id);
                              setInstName(inst.name);
                              setInstTitle(inst.title);
                              setInstBio(inst.bio);
                              setInstAvatar(inst.avatar);
                              setInstSkillsInput((inst.skills || []).join(', '));
                              setInstSubjectsInput((inst.teachingSubjects || []).join(', '));
                              setInstExpYears(inst.experienceYears || 1);
                              setInstRating(inst.rating || 4.9);
                              setInstStudentsCount(inst.studentsCount || 0);
                              setInstApproved(inst.approved !== false);
                              setShowInstructorModal(true);
                            }}
                            className="px-3 py-1.5 rounded-full text-[11px] font-semibold bg-white dark:bg-black/40 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:border-[#0F4C45]/40 flex items-center gap-1"
                          >
                            <Edit className="w-3.5 h-3.5" /> Edit
                          </button>

                          {confirmDeleteInstructorId === inst.id ? (
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={async () => {
                                  await deleteInstructor(inst.id);
                                  setConfirmDeleteInstructorId(null);
                                }}
                                className="px-3 py-1.5 rounded-full text-[11px] font-bold bg-rose-600 text-white"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteInstructorId(null)}
                                className="px-2 py-1.5 rounded-full text-[11px] text-slate-500"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteInstructorId(inst.id)}
                              className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg"
                              title={`Delete ${inst.name}`}
                              aria-label={`Delete ${inst.name}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })()}
        </div>
      )}

      {/* TAB 10: AUDIT LOG */}
      {activeTab === 'audit' && (
        <div className="space-y-6">
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">Security Audit Log</h2>
          <div className="rounded-3xl bg-[#E7F3F0]/65 dark:bg-[#121B1A] border border-[#D0E5E0] dark:border-white/10 overflow-hidden">
            <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200/80 dark:border-white/10 text-slate-400 font-bold uppercase text-[10px]">
                  <th className="p-4">Admin</th>
                  <th className="p-4">Action</th>
                  <th className="p-4">Target</th>
                  <th className="p-4 text-right">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-white/5 font-mono text-[11px]">
                {auditLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="p-4 font-bold">{log.adminName}</td>
                    <td className="p-4 text-[#0F4C45] dark:text-[#2DD4BF]">{log.action}</td>
                    <td className="p-4">{log.target}</td>
                    <td className="p-4 text-right text-slate-400">
                      {new Date(log.createdAt).toLocaleDateString()} {new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          </div>
        </div>
      )}
        </section>
      </div>

      {/* Slip Modal */}
      {selectedOrderForReview && !showRejectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-2xl border border-slate-200 dark:border-white/10 space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                Payment Slip: {selectedOrderForReview.orderNumber}
              </h3>
              <button
                onClick={() => setSelectedOrderForReview(null)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="text-xs space-y-2">
              <div>Student: <strong>{selectedOrderForReview.userName}</strong></div>
              <div>TID: <strong className="font-mono">{selectedOrderForReview.transactionId}</strong></div>
              <div>Fee: <strong>{formatPrice(selectedOrderForReview.total)}</strong></div>
            </div>
            <div className="rounded-2xl border overflow-hidden bg-black/40 p-2 text-center">
              <img
                src={selectedOrderForReview.paymentProofUrl || ''}
                alt="Receipt"
                className="max-h-80 mx-auto object-contain rounded-xl"
              />
            </div>
            <div className="flex justify-end gap-3 pt-3 border-t">
              <button
                onClick={() => setShowRejectModal(true)}
                className="px-5 py-2.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-600"
              >
                Reject Proof
              </button>
              <button
                onClick={() => {
                  adminApproveOrder(selectedOrderForReview.id);
                  setSelectedOrderForReview(null);
                }}
                className="px-6 py-2.5 rounded-full text-xs font-bold bg-emerald-600 text-white"
              >
                Approve & Unlock Course
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {showRejectModal && selectedOrderForReview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-2xl border space-y-4">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">
              Reason for Rejecting {selectedOrderForReview.orderNumber}
            </h3>
            <textarea
              value={rejectReasonInput}
              onChange={(e) => setRejectReasonInput(e.target.value)}
              placeholder="e.g. Unverified TID or amount mismatch..."
              rows={3}
              className="w-full p-3 rounded-xl text-xs bg-slate-50 dark:bg-black/50 border"
              required
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setShowRejectModal(false)}
                className="px-4 py-2 rounded-full text-xs font-semibold text-slate-500"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  adminRejectOrder(selectedOrderForReview.id, rejectReasonInput || 'Payment verification failed.');
                  setShowRejectModal(false);
                  setSelectedOrderForReview(null);
                  setRejectReasonInput('');
                }}
                className="px-5 py-2 rounded-full text-xs font-bold bg-rose-600 text-white"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Comprehensive Course Modal (Pictures, Videos, Details) */}
      {showCourseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-in fade-in overflow-y-auto">
          <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-200 dark:border-white/10 space-y-5 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/10 pb-4">
              <div>
                <h3 className="font-extrabold text-base sm:text-lg text-slate-900 dark:text-white">
                  {editingCourseId ? 'Edit Masterclass Details & Media' : 'Create New Masterclass'}
                </h3>
                <p className="text-[11px] text-slate-500">
                  Provide curriculum pictures, promotional video links, and course specifications.
                </p>
              </div>
              <button
                onClick={() => {
                  setShowCourseModal(false);
                  setEditingCourseId(null);
                }}
                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCourse} className="space-y-4 text-xs">
              {/* Row 1: Title & Slug */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">
                    Masterclass Title *
                  </label>
                  <input
                    type="text"
                    value={courseFormTitle}
                    onChange={(e) => {
                      setCourseFormTitle(e.target.value);
                      if (!editingCourseId) {
                        setCourseFormSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-'));
                      }
                    }}
                    placeholder="e.g. Next.js 15 & AI Agents Masterclass"
                    required
                    className="w-full p-2.5 rounded-xl border bg-white dark:bg-black/50 border-slate-300 dark:border-white/10"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">
                    URL Slug
                  </label>
                  <input
                    type="text"
                    value={courseFormSlug}
                    onChange={(e) => setCourseFormSlug(e.target.value)}
                    placeholder="e.g. nextjs-15-ai-agents"
                    className="w-full p-2.5 rounded-xl border bg-white dark:bg-black/50 border-slate-300 dark:border-white/10 font-mono"
                  />
                </div>
              </div>

              {/* Row 2: Category, Level & Duration */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">
                    Discipline / Category
                  </label>
                  <select
                    value={courseFormCat}
                    onChange={(e) => setCourseFormCat(e.target.value)}
                    className="w-full p-2.5 rounded-xl border bg-white dark:bg-slate-800 border-slate-300 dark:border-white/10"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">
                    Experience Level
                  </label>
                  <select
                    value={courseFormLevel}
                    onChange={(e) => setCourseFormLevel(e.target.value as any)}
                    className="w-full p-2.5 rounded-xl border bg-white dark:bg-slate-800 border-slate-300 dark:border-white/10"
                  >
                    <option value="All Levels">All Levels</option>
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">
                    Duration (Hours)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={courseFormDuration}
                    onChange={(e) => setCourseFormDuration(Number(e.target.value))}
                    required
                    className="w-full p-2.5 rounded-xl border bg-white dark:bg-black/50 border-slate-300 dark:border-white/10"
                  />
                </div>
              </div>

              {/* Row 3: Pricing */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">
                    Regular Price (PKR) *
                  </label>
                  <input
                    type="number"
                    value={courseFormPrice}
                    onChange={(e) => setCourseFormPrice(Number(e.target.value))}
                    required
                    className="w-full p-2.5 rounded-xl border bg-white dark:bg-black/50 border-slate-300 dark:border-white/10 font-bold"
                  />
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    Preview: {formatPrice(courseFormPrice)}
                  </div>
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">
                    Discounted Price (PKR)
                  </label>
                  <input
                    type="number"
                    value={courseFormDiscountPrice}
                    onChange={(e) => setCourseFormDiscountPrice(Number(e.target.value))}
                    className="w-full p-2.5 rounded-xl border bg-white dark:bg-black/50 border-slate-300 dark:border-white/10 font-bold text-emerald-600"
                  />
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    Student pays: {formatPrice(courseFormDiscountPrice || courseFormPrice)}
                  </div>
                </div>
              </div>

              {/* Row 4: Picture Link & External Video Link */}
              <div className="space-y-3 p-4 rounded-2xl bg-slate-50 dark:bg-black/30 border border-slate-200 dark:border-white/5">
                <h4 className="font-bold text-xs uppercase tracking-wider text-[#0F4C45] dark:text-[#2DD4BF] flex items-center gap-1.5">
                  <Video className="w-3.5 h-3.5" />
                  <span>Media Links (Thumbnail &amp; Zero-Load Online Video)</span>
                </h4>

                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">
                    Course Thumbnail Picture Link (URL) *
                  </label>
                  <input
                    type="url"
                    value={courseFormThumbnail}
                    onChange={(e) => setCourseFormThumbnail(e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                    required
                    className="w-full p-2.5 rounded-xl border bg-white dark:bg-black/50 border-slate-300 dark:border-white/10"
                  />
                  {courseFormThumbnail && (
                    <div className="mt-2 flex items-center gap-3">
                      <img
                        src={courseFormThumbnail}
                        alt="Preview"
                        className="w-20 h-12 rounded-lg object-cover border"
                      />
                      <span className="text-[10px] text-slate-400">Picture Preview</span>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">
                    Online Intro / Promo Video Link (YouTube, Google Drive, Vimeo, Loom, or MP4)
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="url"
                      value={courseFormVideoUrl}
                      onChange={(e) => setCourseFormVideoUrl(e.target.value)}
                      placeholder="https://youtube.com/watch?v=... or https://drive.google.com/file/d/.../view"
                      className="flex-1 p-2.5 rounded-xl border bg-white dark:bg-black/50 border-slate-300 dark:border-white/10 font-mono text-[11px]"
                    />
                    {courseFormVideoUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          setAdminPreviewVideo({
                            title: courseFormTitle || 'Intro Video Preview',
                            url: courseFormVideoUrl,
                          })
                        }
                        className="px-3.5 py-2 rounded-xl bg-[#0F4C45]/10 text-[#0F4C45] dark:text-[#2DD4BF] font-bold text-[11px] flex items-center justify-center gap-1 shrink-0"
                      >
                        <PlayCircle className="w-3.5 h-3.5" /> Test in Player
                      </button>
                    )}
                  </div>
                  <div className="text-[10px] text-slate-500 mt-1">
                    Detected Stream: <strong className="text-[#0F4C45] dark:text-[#2DD4BF]">{parseVideoSource(courseFormVideoUrl).providerLabel}</strong> — streamed inline inside website player (no server storage load).
                  </div>
                </div>
              </div>

              {/* Row 5: Short Description & Full Details */}
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">
                  Card Short Summary Description *
                </label>
                <input
                  type="text"
                  value={courseFormShortDesc}
                  onChange={(e) => setCourseFormShortDesc(e.target.value)}
                  placeholder="e.g. Master modern fullstack patterns with real enterprise deployments."
                  required
                  className="w-full p-2.5 rounded-xl border bg-white dark:bg-black/50 border-slate-300 dark:border-white/10"
                />
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">
                  Full Detailed Description / Overview
                </label>
                <textarea
                  value={courseFormFullDesc}
                  onChange={(e) => setCourseFormFullDesc(e.target.value)}
                  rows={3}
                  placeholder="Detailed breakdown of syllabus, architecture, real world apps built..."
                  className="w-full p-2.5 rounded-xl border bg-white dark:bg-black/50 border-slate-300 dark:border-white/10"
                />
              </div>

              {/* Row 6: Highlights & Prerequisites */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">
                    What You'll Learn (comma or newline separated)
                  </label>
                  <textarea
                    value={courseFormHighlights}
                    onChange={(e) => setCourseFormHighlights(e.target.value)}
                    rows={2}
                    placeholder="Next.js 15 App Router, Tailwind CSS, Stripe & 1-Link Payments..."
                    className="w-full p-2.5 rounded-xl border bg-white dark:bg-black/50 border-slate-300 dark:border-white/10"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">
                    Prerequisites / Requirements
                  </label>
                  <textarea
                    value={courseFormRequirements}
                    onChange={(e) => setCourseFormRequirements(e.target.value)}
                    rows={2}
                    placeholder="Basic HTML, CSS, and modern JavaScript syntax"
                    className="w-full p-2.5 rounded-xl border bg-white dark:bg-black/50 border-slate-300 dark:border-white/10"
                  />
                </div>
              </div>

              {/* Row 7: Instructor & Status */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">
                    Instructor
                  </label>
                  <select
                    value={courseFormInstructor}
                    onChange={(e) => setCourseFormInstructor(e.target.value)}
                    className="w-full p-2.5 rounded-xl border bg-white dark:bg-slate-800 border-slate-300 dark:border-white/10"
                  >
                    {adminInstructors.map((inst) => (
                      <option key={inst.id} value={inst.id}>
                        {inst.name} ({inst.title})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">
                    Publication Status
                  </label>
                  <select
                    value={courseFormStatus}
                    onChange={(e) => setCourseFormStatus(e.target.value as any)}
                    className="w-full p-2.5 rounded-xl border bg-white dark:bg-slate-800 border-slate-300 dark:border-white/10"
                  >
                    <option value="published">Published (Visible to Students)</option>
                    <option value="draft">Draft (Hidden)</option>
                  </select>
                </div>
              </div>

              {/* Form Actions */}
              <div className="flex justify-end gap-3 pt-3 border-t border-slate-200 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => setShowCourseModal(false)}
                  className="px-5 py-2.5 rounded-full text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-7 py-2.5 rounded-full text-xs font-bold bg-[#0F4C45] hover:bg-[#0A3732] text-white shadow-lg shadow-[#0F4C45]/30 transition-all hover:scale-105"
                >
                  {editingCourseId ? 'Save Masterclass Changes' : 'Create & Publish Masterclass'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Payment Account Modal (Add & Edit Details) */}
      {showBankModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-in fade-in overflow-y-auto">
          <div className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-200 dark:border-white/10 space-y-5 my-8">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/10 pb-4">
              <div>
                <h3 className="font-extrabold text-base sm:text-lg text-slate-900 dark:text-white">
                  {editingBankId ? 'Edit Payment Account Details' : 'Add Bank / Payment Method'}
                </h3>
                <p className="text-[11px] text-slate-500">
                  Update bank numbers, mobile wallets, and instructions shown on checkout.
                </p>
              </div>
              <button
                onClick={() => {
                  setShowBankModal(false);
                  setEditingBankId(null);
                }}
                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveBank} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">
                  Payment Method Name *
                </label>
                <input
                  type="text"
                  value={bankMethod}
                  onChange={(e) => setBankMethod(e.target.value)}
                  placeholder="e.g. Bank Transfer (Alfalah), JazzCash Wallet, EasyPaisa, Meezan Bank"
                  required
                  className="w-full p-2.5 rounded-xl border bg-white dark:bg-black/50 border-slate-300 dark:border-white/10"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">
                    Bank / Provider Name
                  </label>
                  <input
                    type="text"
                    value={bankBankName}
                    onChange={(e) => setBankBankName(e.target.value)}
                    placeholder="e.g. Bank Alfalah Ltd, Mobilink Bank"
                    className="w-full p-2.5 rounded-xl border bg-white dark:bg-black/50 border-slate-300 dark:border-white/10"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">
                    Badge Label
                  </label>
                  <input
                    type="text"
                    value={bankBadge}
                    onChange={(e) => setBankBadge(e.target.value)}
                    placeholder="e.g. 1-Link IBFT, Mobile Wallet"
                    className="w-full p-2.5 rounded-xl border bg-white dark:bg-black/50 border-slate-300 dark:border-white/10"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">
                    Account Title / Beneficiary *
                  </label>
                  <input
                    type="text"
                    value={bankTitle}
                    onChange={(e) => setBankTitle(e.target.value)}
                    placeholder="e.g. SkillSwap EdTech Pvt Ltd"
                    required
                    className="w-full p-2.5 rounded-xl border bg-white dark:bg-black/50 border-slate-300 dark:border-white/10 font-medium"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">
                    Account / Mobile Number *
                  </label>
                  <input
                    type="text"
                    value={bankNumber}
                    onChange={(e) => setBankNumber(e.target.value)}
                    placeholder="e.g. 0102 3456 7890 12 or 0300 8472910"
                    required
                    className="w-full p-2.5 rounded-xl border bg-white dark:bg-black/50 border-slate-300 dark:border-white/10 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">
                    IBAN (Optional)
                  </label>
                  <input
                    type="text"
                    value={bankIban}
                    onChange={(e) => setBankIban(e.target.value)}
                    placeholder="PK36ALFH0102345678901234"
                    className="w-full p-2.5 rounded-xl border bg-white dark:bg-black/50 border-slate-300 dark:border-white/10 font-mono uppercase"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">
                    Branch Code / City
                  </label>
                  <input
                    type="text"
                    value={bankBranch}
                    onChange={(e) => setBankBranch(e.target.value)}
                    placeholder="e.g. 0102 (Main Boulevard Lahore)"
                    className="w-full p-2.5 rounded-xl border bg-white dark:bg-black/50 border-slate-300 dark:border-white/10"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">
                  Payment Instructions for Student
                </label>
                <textarea
                  value={bankInstructions}
                  onChange={(e) => setBankInstructions(e.target.value)}
                  rows={2}
                  placeholder="Transfer via 1-Link IBFT, mention order number in remarks, and upload screenshot."
                  className="w-full p-2.5 rounded-xl border bg-white dark:bg-black/50 border-slate-300 dark:border-white/10"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="bankEnabledCheckbox"
                  checked={bankEnabled}
                  onChange={(e) => setBankEnabled(e.target.checked)}
                  className="w-4 h-4 rounded accent-[#0F4C45]"
                />
                <label htmlFor="bankEnabledCheckbox" className="font-semibold text-slate-700 dark:text-slate-300">
                  Enable this payment method on checkout
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-200 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => {
                    setShowBankModal(false);
                    setEditingBankId(null);
                  }}
                  className="px-5 py-2.5 rounded-full text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-full text-xs font-bold bg-[#0F4C45] hover:bg-[#0A3732] text-white shadow-lg shadow-[#0F4C45]/30 transition-all hover:scale-105"
                >
                  {editingBankId ? 'Save Account Details' : 'Add Payment Method'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Coupon Creation Modal */}
      {showCouponModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-2xl border border-slate-200 dark:border-white/10 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/10 pb-3">
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">
                Create Promo Coupon
              </h3>
              <button
                onClick={() => setShowCouponModal(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateCoupon} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Coupon Code *
                </label>
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="e.g. SKILL25"
                  required
                  className="w-full p-2.5 rounded-xl border bg-slate-50 dark:bg-black/50 border-slate-300 dark:border-white/10 font-mono uppercase"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Discount Type
                  </label>
                  <select
                    value={couponType}
                    onChange={(e) => setCouponType(e.target.value as 'percent' | 'fixed')}
                    className="w-full p-2.5 rounded-xl border bg-slate-50 dark:bg-slate-800 border-slate-300 dark:border-white/10"
                  >
                    <option value="percent">Percentage (%)</option>
                    <option value="fixed">Fixed PKR</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Value *
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={couponValue}
                    onChange={(e) => setCouponValue(Number(e.target.value))}
                    required
                    className="w-full p-2.5 rounded-xl border bg-slate-50 dark:bg-black/50 border-slate-300 dark:border-white/10"
                  />
                </div>
              </div>
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Usage Limit
                </label>
                <input
                  type="number"
                  min="1"
                  value={couponLimit}
                  onChange={(e) => setCouponLimit(Number(e.target.value))}
                  required
                  className="w-full p-2.5 rounded-xl border bg-slate-50 dark:bg-black/50 border-slate-300 dark:border-white/10"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCouponModal(false)}
                  className="px-4 py-2 rounded-full text-xs font-semibold text-slate-500"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full text-xs font-bold bg-[#0F4C45] hover:bg-[#0A3732] text-white"
                >
                  Save Coupon
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Admin SmartVideoPlayer Test Preview Modal */}
      {adminPreviewVideo && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="relative w-full max-w-3xl bg-black rounded-3xl overflow-hidden shadow-2xl border border-white/20">
            <div className="flex items-center justify-between px-5 py-3 bg-slate-900 border-b border-white/10">
              <div className="text-xs font-bold text-white truncate pr-4">
                {adminPreviewVideo.title} ({parseVideoSource(adminPreviewVideo.url).providerLabel})
              </div>
              <button
                type="button"
                onClick={() => setAdminPreviewVideo(null)}
                className="w-8 h-8 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20"
                aria-label="Close video test player"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <SmartVideoPlayer
              videoUrl={adminPreviewVideo.url}
              title={adminPreviewVideo.title}
              autoPlay
            />
          </div>
        </div>
      )}

      {/* Add / Edit Instructor Modal */}
      {showInstructorModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-in fade-in overflow-y-auto">
          <div className="relative w-full max-w-xl bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-200 dark:border-white/10 space-y-5 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/10 pb-4">
              <div>
                <h3 className="font-extrabold text-base sm:text-lg text-[#0F4C45] dark:text-[#FAF8F5]">
                  {editingInstructorId ? 'Edit Instructor Profile' : 'Add New Instructor'}
                </h3>
                <p className="text-[11px] text-slate-500">
                  Manage public instructor card details, expertise, and directory approval status.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowInstructorModal(false);
                  setEditingInstructorId(null);
                }}
                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!instName.trim() || !instTitle.trim()) return;
                const skillsArr = instSkillsInput
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean);
                const subjectsArr = instSubjectsInput
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean);
                const existingMatch = editingInstructorId
                  ? adminInstructors.find((i) => i.id === editingInstructorId)
                  : undefined;

                if (editingInstructorId) {
                  await updateInstructor(editingInstructorId, {
                    name: instName.trim(),
                    title: instTitle.trim(),
                    bio: instBio.trim() || 'Verified mentor on SkillSwap.',
                    avatar: instAvatar.trim(),
                    skills: skillsArr,
                    teachingSubjects: subjectsArr,
                    experienceYears: Math.max(0, Number(instExpYears) || 1),
                    rating: Math.min(5, Math.max(0, Number(instRating) || 4.9)),
                    studentsCount: Math.max(0, Number(instStudentsCount) || 0),
                    approved: instApproved,
                    coursesCount: existingMatch?.coursesCount || 0,
                  });
                } else {
                  await addInstructor({
                    name: instName.trim(),
                    title: instTitle.trim(),
                    bio: instBio.trim() || 'Verified mentor on SkillSwap.',
                    avatar: instAvatar.trim(),
                    skills: skillsArr,
                    teachingSubjects: subjectsArr,
                    experienceYears: Math.max(0, Number(instExpYears) || 1),
                    rating: Math.min(5, Math.max(0, Number(instRating) || 4.9)),
                    studentsCount: Math.max(0, Number(instStudentsCount) || 0),
                    coursesCount: 0,
                    approved: instApproved,
                  });
                }

                setShowInstructorModal(false);
                setEditingInstructorId(null);
              }}
              className="space-y-4 text-xs"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">Full Name *</label>
                  <input
                    type="text"
                    value={instName}
                    onChange={(e) => setInstName(e.target.value)}
                    placeholder="e.g. Dr. Shahmeer Ahmed"
                    required
                    className="w-full p-2.5 rounded-xl border bg-[#FAF8F5] dark:bg-black/50 border-slate-300 dark:border-white/10"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Role / Designation *</label>
                  <input
                    type="text"
                    value={instTitle}
                    onChange={(e) => setInstTitle(e.target.value)}
                    placeholder="e.g. Principal Software Engineer"
                    required
                    className="w-full p-2.5 rounded-xl border bg-[#FAF8F5] dark:bg-black/50 border-slate-300 dark:border-white/10"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold mb-1">Avatar Picture URL</label>
                <input
                  type="url"
                  value={instAvatar}
                  onChange={(e) => setInstAvatar(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full p-2.5 rounded-xl border bg-[#FAF8F5] dark:bg-black/50 border-slate-300 dark:border-white/10"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">Bio &amp; Teaching Background *</label>
                <textarea
                  rows={3}
                  value={instBio}
                  onChange={(e) => setInstBio(e.target.value)}
                  placeholder="Brief background, mentoring focus, and practical experience..."
                  required
                  className="w-full p-2.5 rounded-xl border bg-[#FAF8F5] dark:bg-black/50 border-slate-300 dark:border-white/10"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">Skills (comma-separated)</label>
                  <input
                    type="text"
                    value={instSkillsInput}
                    onChange={(e) => setInstSkillsInput(e.target.value)}
                    placeholder="React, TypeScript, Figma"
                    className="w-full p-2.5 rounded-xl border bg-[#FAF8F5] dark:bg-black/50 border-slate-300 dark:border-white/10"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Teaching Subjects (comma-separated)</label>
                  <input
                    type="text"
                    value={instSubjectsInput}
                    onChange={(e) => setInstSubjectsInput(e.target.value)}
                    placeholder="Full-Stack Web, UI/UX"
                    className="w-full p-2.5 rounded-xl border bg-[#FAF8F5] dark:bg-black/50 border-slate-300 dark:border-white/10"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold mb-1">Experience (Yrs)</label>
                  <input
                    type="number"
                    min="0"
                    value={instExpYears}
                    onChange={(e) => setInstExpYears(Number(e.target.value) || 0)}
                    className="w-full p-2.5 rounded-xl border bg-[#FAF8F5] dark:bg-black/50 border-slate-300 dark:border-white/10"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Rating (0–5)</label>
                  <input
                    type="number"
                    step="0.05"
                    min="0"
                    max="5"
                    value={instRating}
                    onChange={(e) => setInstRating(Number(e.target.value) || 5)}
                    className="w-full p-2.5 rounded-xl border bg-[#FAF8F5] dark:bg-black/50 border-slate-300 dark:border-white/10"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Students Taught</label>
                  <input
                    type="number"
                    min="0"
                    value={instStudentsCount}
                    onChange={(e) => setInstStudentsCount(Number(e.target.value) || 0)}
                    className="w-full p-2.5 rounded-xl border bg-[#FAF8F5] dark:bg-black/50 border-slate-300 dark:border-white/10"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 font-semibold cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={instApproved}
                  onChange={(e) => setInstApproved(e.target.checked)}
                  className="w-4 h-4 rounded accent-[#0F4C45]"
                />
                <span>Approved &amp; visible on public Instructor Directory</span>
              </label>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-200 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => {
                    setShowInstructorModal(false);
                    setEditingInstructorId(null);
                  }}
                  className="px-5 py-2.5 rounded-full text-xs font-semibold text-slate-500"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-full text-xs font-bold bg-[#0F4C45] hover:bg-[#0A3732] text-white shadow-md"
                >
                  {editingInstructorId ? 'Save Instructor Changes' : 'Add Instructor'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Fresh Handover Reset Confirmation Modal */}
      {showHandoverResetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 shadow-2xl border border-amber-500/30 space-y-5">
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 dark:border-white/10 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                  <RotateCcw className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-[#0F4C45] dark:text-[#FAF8F5]">
                    Reset to Fresh Handover Starter State?
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Clean slate for client handover and feature walkthroughs
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={isResettingHandover}
                onClick={() => setShowHandoverResetModal(false)}
                aria-label="Close handover reset dialog"
                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="text-xs text-slate-600 dark:text-slate-300 space-y-2.5 leading-relaxed">
              <p>
                This will remove all old test/dummy records across catalog &amp; transaction collections and seed a clean minimal starter version:
              </p>
              <ul className="list-disc pl-5 space-y-1">
                <li><strong>2 starter Courses</strong>, <strong>2 Skills</strong>, <strong>2 Workshops</strong>, <strong>1 Proposal</strong></li>
                <li><strong>2 approved Starter Instructors</strong> visible on both Customer &amp; Admin panels</li>
                <li><strong>5 Core Team profiles</strong>, <strong>2 Payment Accounts</strong>, <strong>1 Coupon (SWAP20)</strong>, <strong>1 Welcome Update</strong></li>
                <li>Clears old sample orders, enrollments, reviews, and previous audit logs</li>
              </ul>
              <p className="text-[11px] text-[#0F4C45] dark:text-[#2DD4BF] font-semibold">
                Your 5 authorized admin accounts and registered user logins will remain intact.
              </p>
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-slate-200 dark:border-white/10">
              <button
                type="button"
                disabled={isResettingHandover}
                onClick={() => setShowHandoverResetModal(false)}
                className="px-5 py-2.5 rounded-full text-xs font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isResettingHandover}
                onClick={async () => {
                  setIsResettingHandover(true);
                  try {
                    await resetToFreshHandoverState();
                    setShowHandoverResetModal(false);
                  } finally {
                    setIsResettingHandover(false);
                  }
                }}
                className="px-6 py-2.5 rounded-full text-xs font-extrabold bg-[#0F4C45] hover:bg-[#0A3732] disabled:opacity-60 text-white shadow-md flex items-center gap-2"
              >
                <RotateCcw className={`w-3.5 h-3.5 ${isResettingHandover ? 'animate-spin' : ''}`} />
                <span>{isResettingHandover ? 'Resetting Database...' : 'Confirm Fresh Handover Reset'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

