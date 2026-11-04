import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  LayoutDashboard,
  ShoppingBag,
  BookOpen,
  Users,
  Tag,
  MessageSquare,
  Mail,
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
  Lock,
  KeyRound,
  LogOut,
  Sparkles,
} from 'lucide-react';
import { Order, Course, Module, Lesson, BankAccountSetting } from '../types';

export const Admin: React.FC = () => {
  const {
    currentUser,
    currentRole,
    loginAdminWithCredentials,
    logout,
    primaryAdminCredential,
    formatPrice,
    orders,
    courses,
    instructors,
    categories,
    studentsList,
    coupons,
    reviews,
    messages,
    siteSettings,
    updateSiteSettings,
    auditLogs,
    adminApproveOrder,
    adminRejectOrder,
    adminRefundOrder,
    addCourse,
    updateCourse,
    deleteCourse,
    toggleCourseStatus,
    addModule,
    deleteModule,
    addLesson,
    deleteLesson,
    addCoupon,
    toggleCouponActive,
    deleteCoupon,
    toggleApproveReview,
    deleteReview,
    updateMessageStatus,
    toggleBlockStudent,
    updateBankAccount,
    addBankAccount,
    deleteBankAccount,
    showToast,
  } = useApp();

  // Admin authentication state
  const [adminEmailInput, setAdminEmailInput] = useState('');
  const [adminPasswordInput, setAdminPasswordInput] = useState('');
  const [adminAuthError, setAdminAuthError] = useState('');

  const [activeTab, setActiveTab] = useState<
    | 'dashboard'
    | 'orders'
    | 'courses'
    | 'curriculum'
    | 'customers'
    | 'coupons'
    | 'reviews'
    | 'messages'
    | 'settings'
    | 'audit'
  >('dashboard');

  // Filter orders
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('all');
  const [orderSearch, setOrderSearch] = useState('');
  const [selectedOrderForReview, setSelectedOrderForReview] = useState<Order | null>(null);
  const [rejectReasonInput, setRejectReasonInput] = useState('');
  const [showRejectModal, setShowRejectModal] = useState(false);

  // Comprehensive Course Form State (Pictures, Videos, Details)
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

  // Curriculum builder active course
  const [selectedCourseForCurriculum, setSelectedCourseForCurriculum] = useState<string>(courses[0]?.id || '');
  const [newModuleTitle, setNewModuleTitle] = useState('');
  const [activeModuleForLesson, setActiveModuleForLesson] = useState<string | null>(null);
  const [newLessonTitle, setNewLessonTitle] = useState('');
  const [newLessonDuration, setNewLessonDuration] = useState('15:00');
  const [newLessonVideoUrl, setNewLessonVideoUrl] = useState('https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4');
  const [newLessonIsFree, setNewLessonIsFree] = useState(false);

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

  // Footer & Social Links Form State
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

  // Handle Admin Gateway Sign In
  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setAdminAuthError('');
    const res = loginAdminWithCredentials(adminEmailInput, adminPasswordInput);
    if (!res.success) {
      setAdminAuthError(res.message);
    } else {
      setAdminEmailInput('');
      setAdminPasswordInput('');
    }
  };

  const handlePrefillAuthorizedCredentials = () => {
    setAdminEmailInput(primaryAdminCredential.email);
    setAdminPasswordInput(primaryAdminCredential.password);
  };

  // CHECK: If not authenticated with the authorized admin credential
  const isAuthorizedAdmin =
    currentRole === 'admin' &&
    currentUser &&
    (currentUser.email.toLowerCase() === primaryAdminCredential.email.toLowerCase() ||
      currentUser.email.toLowerCase() === primaryAdminCredential.fallbackEmail.toLowerCase());

  if (!isAuthorizedAdmin) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-3xl p-8 glass-panel border border-violet-500/30 shadow-2xl space-y-6 text-center">
          <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-violet-600 to-indigo-600 text-white flex items-center justify-center mx-auto shadow-lg shadow-violet-600/30 ring-8 ring-violet-500/10">
            <Lock className="w-8 h-8" />
          </div>

          <div className="space-y-1">
            <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
              SkillSwap Admin Gate
            </h1>
            <p className="text-xs text-slate-500">
              Access restricted strictly to authorized administrative account.
            </p>
          </div>

          {adminAuthError && (
            <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300 font-medium text-left">
              {adminAuthError}
            </div>
          )}

          <form onSubmit={handleAdminLogin} className="space-y-3.5 text-xs text-left">
            <div>
              <label className="block text-slate-600 dark:text-slate-300 font-bold mb-1">
                Authorized Admin Email
              </label>
              <input
                type="email"
                value={adminEmailInput}
                onChange={(e) => setAdminEmailInput(e.target.value)}
                placeholder="adminakillawap@gmail.com"
                required
                className="w-full p-3 rounded-xl bg-white dark:bg-black/50 border border-slate-300 dark:border-white/10 text-slate-900 dark:text-white font-mono focus:ring-2 focus:ring-violet-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-slate-600 dark:text-slate-300 font-bold mb-1">
                Security Password
              </label>
              <input
                type="password"
                value={adminPasswordInput}
                onChange={(e) => setAdminPasswordInput(e.target.value)}
                placeholder="••••••••••••"
                required
                className="w-full p-3 rounded-xl bg-white dark:bg-black/50 border border-slate-300 dark:border-white/10 text-slate-900 dark:text-white focus:ring-2 focus:ring-violet-500 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-full font-bold text-xs bg-violet-600 hover:bg-violet-700 text-white shadow-lg shadow-violet-600/30 transition-all flex items-center justify-center gap-2 mt-2"
            >
              <KeyRound className="w-4 h-4" />
              <span>Authenticate & Enter Admin Panel</span>
            </button>
          </form>

          {/* Quick Credential Pre-filler */}
          <div className="pt-3 border-t border-slate-200/80 dark:border-white/10 space-y-2">
            <button
              type="button"
              onClick={handlePrefillAuthorizedCredentials}
              className="text-[11px] font-bold text-violet-600 dark:text-violet-400 hover:underline flex items-center justify-center gap-1 mx-auto"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>One-Click Autofill Assigned Admin Credentials</span>
            </button>
            <div className="text-[10px] text-slate-400 font-mono">
              Email: adminakillawap@gmail.com | Password: Asminakillswap499
            </div>
          </div>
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
    showToast('Footer data and social icons links updated successfully!', 'success');
  };

  const activeCurriculumCourse = courses.find((c) => c.id === selectedCourseForCurriculum) || courses[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-8">
      {/* Admin Panel Header */}
      <div className="rounded-3xl p-6 sm:p-8 glass-panel border border-violet-500/20 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4 text-center md:text-left">
          <img
            src={currentUser.photoURL}
            alt={currentUser.name}
            className="w-16 h-16 rounded-full object-cover ring-4 ring-amber-400 shadow-md"
          />
          <div>
            <div className="flex items-center justify-center md:justify-start gap-2">
              <span className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                SkillSwap Control Center
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] uppercase font-bold bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                Master Admin
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-mono">
              Authorized Account: <strong className="text-slate-900 dark:text-white">{currentUser.email}</strong>
            </p>
          </div>
        </div>

        <button
          onClick={logout}
          className="px-4 py-2 rounded-full text-xs font-bold text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 flex items-center gap-1.5 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Exit Admin Session</span>
        </button>
      </div>

      {/* Admin Navigation Pills */}
      <div className="flex flex-wrap items-center gap-2 p-2 rounded-3xl bg-[#F6F6F8] dark:bg-[#151517] border border-slate-200/80 dark:border-white/10 overflow-x-auto">
        {[
          { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { id: 'orders', label: 'Bank Order Approvals', icon: ShoppingBag, badge: underReviewOrders.length },
          { id: 'courses', label: 'Courses CRUD', icon: BookOpen },
          { id: 'curriculum', label: 'Curriculum Builder', icon: Layers },
          { id: 'customers', label: 'Students', icon: Users },
          { id: 'coupons', label: 'Coupons', icon: Tag },
          { id: 'reviews', label: 'Reviews', icon: MessageSquare, badge: reviews.filter((r) => !r.approved).length },
          { id: 'messages', label: 'Inquiries', icon: Mail, badge: messages.filter((m) => m.status === 'new').length },
          { id: 'settings', label: 'Bank Accounts', icon: Settings },
          { id: 'audit', label: 'Audit Log', icon: ShieldCheck },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-bold transition-all shrink-0 ${
                isActive
                  ? 'bg-violet-600 text-white shadow-md shadow-violet-600/25'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-white/5'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
              {tab.badge !== undefined && tab.badge > 0 && (
                <span className="w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] flex items-center justify-center font-extrabold">
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* TAB 1: DASHBOARD */}
      {activeTab === 'dashboard' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-6 rounded-3xl bg-[#F6F6F8] dark:bg-[#151517] border border-slate-200/80 dark:border-white/10 space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Verified Revenue</span>
                <DollarSign className="w-4 h-4 text-emerald-500" />
              </div>
              <div className="text-2xl font-black text-slate-900 dark:text-white">
                {formatPrice(totalSalesAmount)}
              </div>
              <div className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
                <TrendingUp className="w-3 h-3" /> Reconciled via 1-Link & Wallets
              </div>
            </div>

            <div className="p-6 rounded-3xl bg-[#F6F6F8] dark:bg-[#151517] border border-slate-200/80 dark:border-white/10 space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Receipts Awaiting Approval</span>
                <AlertTriangle className="w-4 h-4 text-sky-500" />
              </div>
              <div className="text-2xl font-black text-sky-600 dark:text-sky-400">
                {underReviewOrders.length}
              </div>
              <div className="text-[11px] text-slate-400">Needs manual verification</div>
            </div>

            <div className="p-6 rounded-3xl bg-[#F6F6F8] dark:bg-[#151517] border border-slate-200/80 dark:border-white/10 space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Total Masterclasses</span>
                <BookOpen className="w-4 h-4 text-violet-500" />
              </div>
              <div className="text-2xl font-black text-slate-900 dark:text-white">
                {courses.length}
              </div>
            </div>

            <div className="p-6 rounded-3xl bg-[#F6F6F8] dark:bg-[#151517] border border-slate-200/80 dark:border-white/10 space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Active Learners</span>
                <Users className="w-4 h-4 text-amber-500" />
              </div>
              <div className="text-2xl font-black text-slate-900 dark:text-white">
                {studentsList.length + 18450}
              </div>
            </div>
          </div>

          {/* Verification quick list */}
          <div className="p-6 rounded-3xl bg-[#F6F6F8] dark:bg-[#151517] border border-slate-200/80 dark:border-white/10 space-y-4">
            <h3 className="font-bold text-base text-slate-900 dark:text-white">
              Pending Bank Slips Awaiting Review ({underReviewOrders.length})
            </h3>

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
                Inspect uploaded payment receipts, verify Transaction IDs, and grant instant course access.
              </p>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                placeholder="Search Order # or TID..."
                className="w-full pl-9 pr-3 py-2 rounded-full text-xs bg-[#F6F6F8] dark:bg-[#151517] border border-slate-200/80 dark:border-white/10"
              />
            </div>
          </div>

          <div className="rounded-3xl bg-[#F6F6F8] dark:bg-[#151517] border border-slate-200/80 dark:border-white/10 overflow-hidden shadow-sm">
            <table className="w-full text-left text-xs border-collapse">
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
                          className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-violet-600/10 text-violet-700 dark:text-violet-300"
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
                setCourseFormInstructor('inst_1');
                setShowCourseModal(true);
              }}
              className="px-5 py-2.5 rounded-full text-xs font-bold bg-violet-600 hover:bg-violet-700 text-white shadow-md shadow-violet-600/25 flex items-center gap-1.5 self-start sm:self-auto transition-all"
            >
              <Plus className="w-4 h-4" /> Add Masterclass
            </button>
          </div>

          <div className="rounded-3xl bg-[#F6F6F8] dark:bg-[#151517] border border-slate-200/80 dark:border-white/10 overflow-hidden shadow-sm">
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

      {/* TAB 4: CURRICULUM BUILDER */}
      {activeTab === 'curriculum' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">Curriculum Builder</h2>
            <select
              value={selectedCourseForCurriculum}
              onChange={(e) => setSelectedCourseForCurriculum(e.target.value)}
              className="px-4 py-2 rounded-full text-xs font-bold bg-[#F6F6F8] dark:bg-[#151517] border border-slate-300 dark:border-white/10"
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>

          <div className="p-6 rounded-3xl bg-[#F6F6F8] dark:bg-[#151517] border border-slate-200/80 dark:border-white/10 space-y-4">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">
              Modules for {activeCurriculumCourse.title}
            </h3>

            {activeCurriculumCourse.modules?.map((mod, modIdx) => (
              <div key={mod.id} className="p-4 rounded-2xl bg-white dark:bg-black/40 border space-y-2 text-xs">
                <div className="flex justify-between font-bold text-slate-900 dark:text-white">
                  <span>{mod.title}</span>
                  <button
                    onClick={() => deleteModule(activeCurriculumCourse.id, mod.id)}
                    className="text-rose-500"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="divide-y divide-slate-100 dark:divide-white/5 pl-2">
                  {mod.lessons.map((les) => (
                    <div key={les.id} className="py-1.5 flex justify-between text-slate-600 dark:text-slate-300">
                      <span>• {les.title}</span>
                      <span className="font-mono text-[10px] text-slate-400">{les.duration}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}

            <div className="flex items-center gap-2 pt-2">
              <input
                type="text"
                value={newModuleTitle}
                onChange={(e) => setNewModuleTitle(e.target.value)}
                placeholder="New Module Title..."
                className="flex-1 p-2.5 rounded-full text-xs bg-white dark:bg-black/40 border border-slate-300 dark:border-white/10"
              />
              <button
                onClick={() => {
                  if (!newModuleTitle.trim()) return;
                  addModule(activeCurriculumCourse.id, newModuleTitle.trim());
                  setNewModuleTitle('');
                }}
                className="px-5 py-2.5 rounded-full text-xs font-bold bg-violet-600 text-white"
              >
                + Add Module
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: STUDENTS */}
      {activeTab === 'customers' && (
        <div className="space-y-6">
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">Students</h2>
          <div className="rounded-3xl bg-[#F6F6F8] dark:bg-[#151517] border border-slate-200/80 dark:border-white/10 overflow-hidden">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200/80 dark:border-white/10 text-slate-400 font-bold uppercase text-[10px]">
                  <th className="p-4">Student</th>
                  <th className="p-4">City</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-white/5">
                {studentsList.map((stu) => (
                  <tr key={stu.uid}>
                    <td className="p-4 font-bold">{stu.name} ({stu.email})</td>
                    <td className="p-4">{stu.city || 'Lahore'}</td>
                    <td className="p-4">{stu.blocked ? 'Blocked' : 'Active'}</td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => toggleBlockStudent(stu.uid)}
                        className="px-3 py-1 rounded-full text-[11px] font-semibold border"
                      >
                        {stu.blocked ? 'Unblock' : 'Block'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 6: PAYMENT ACCOUNTS & FOOTER / SOCIAL SETTINGS */}
      {activeTab === 'settings' && (
        <div className="space-y-10">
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
                className="px-4 py-2.5 rounded-full text-xs font-bold bg-violet-600 hover:bg-violet-700 text-white shadow-md shadow-violet-600/25 flex items-center gap-1.5 self-start sm:self-auto transition-all"
              >
                <Plus className="w-3.5 h-3.5" /> Add New Payment Method
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {siteSettings.bankAccounts.map((acc) => (
                <div
                  key={acc.id}
                  className="p-5 rounded-3xl bg-white dark:bg-black/40 border border-slate-200/80 dark:border-white/10 shadow-sm flex flex-col justify-between space-y-4"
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
                        Account #: <strong className="font-mono text-violet-600 dark:text-violet-400">{acc.accountNumber}</strong>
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

          {/* SECTION 2: FOOTER DATA & ALL SOCIAL ICONS LINKS */}
          <div className="p-6 sm:p-8 rounded-3xl bg-[#F6F6F8] dark:bg-[#151517] border border-slate-200/80 dark:border-white/10 shadow-sm space-y-6">
            <div className="border-b border-slate-200/80 dark:border-white/10 pb-4">
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
                Footer Content & Social Media Links
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Customize the footer text description, all social icons links (Twitter/X, LinkedIn, GitHub, YouTube, Instagram), WhatsApp numbers, and payment trust badges.
              </p>
            </div>

            <form onSubmit={handleSaveFooterSettings} className="space-y-6 text-xs">
              {/* Footer About Text */}
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">
                  Footer Brand & About Description
                </label>
                <textarea
                  value={footerDescInput}
                  onChange={(e) => setFooterDescInput(e.target.value)}
                  rows={3}
                  className="w-full p-3 rounded-2xl bg-white dark:bg-black/50 border border-slate-300 dark:border-white/10 text-slate-900 dark:text-white focus:ring-2 focus:ring-violet-500 focus:outline-none"
                  placeholder="Describe your academy mission and offerings..."
                />
              </div>

              {/* Social Media Links */}
              <div className="space-y-3">
                <h3 className="font-bold text-xs uppercase tracking-wider text-violet-600 dark:text-violet-400">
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
                  className="px-6 py-3 rounded-full text-xs font-bold bg-violet-600 hover:bg-violet-700 text-white shadow-lg shadow-violet-600/30 flex items-center gap-2 transition-all hover:scale-105"
                >
                  <Check className="w-4 h-4" />
                  <span>Save Footer & Social Links Settings</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TAB 7: AUDIT LOG */}
      {activeTab === 'audit' && (
        <div className="space-y-6">
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">Security Audit Log</h2>
          <div className="rounded-3xl bg-[#F6F6F8] dark:bg-[#151517] border border-slate-200/80 dark:border-white/10 overflow-hidden">
            <table className="w-full text-left text-xs border-collapse">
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
                    <td className="p-4 text-violet-600">{log.action}</td>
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
      )}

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
                    className="w-full p-2.5 rounded-xl border bg-white dark:slate-800 border-slate-300 dark:border-white/10"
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

              {/* Row 4: Picture Link & Promo Video Link */}
              <div className="space-y-3 p-4 rounded-2xl bg-slate-50 dark:bg-black/30 border border-slate-200 dark:border-white/5">
                <h4 className="font-bold text-xs uppercase tracking-wider text-violet-600 dark:text-violet-400">
                  Media Links (Picture & Video)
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
                    Course Intro / Promo Video Link (URL)
                  </label>
                  <input
                    type="url"
                    value={courseFormVideoUrl}
                    onChange={(e) => setCourseFormVideoUrl(e.target.value)}
                    placeholder="https://commondatastorage.googleapis.com/... or YouTube MP4"
                    className="w-full p-2.5 rounded-xl border bg-white dark:bg-black/50 border-slate-300 dark:border-white/10 font-mono text-[11px]"
                  />
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    Shown as free preview trailer on Course Detail and Lesson Player.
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
                    {instructors.map((inst) => (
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
                  className="px-7 py-2.5 rounded-full text-xs font-bold bg-violet-600 hover:bg-violet-700 text-white shadow-lg shadow-violet-600/30 transition-all hover:scale-105"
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
                  className="w-4 h-4 rounded text-violet-600 focus:ring-violet-500"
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
                  className="px-6 py-2.5 rounded-full text-xs font-bold bg-violet-600 hover:bg-violet-700 text-white shadow-lg shadow-violet-600/30 transition-all hover:scale-105"
                >
                  {editingBankId ? 'Save Account Details' : 'Add Payment Method'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
