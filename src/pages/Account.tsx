import React, { useState, useEffect } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { filterCustomLinks } from '../utils/platformLogic';
import { compressReceiptFile } from '../utils/imageCompressor';
import {
  User as UserIcon,
  BookOpen,
  ShoppingBag,
  Heart,
  Award,
  Settings as SettingsIcon,
  LayoutDashboard,
  AlertCircle,
  UploadCloud,
  FileText,
  ExternalLink,
  LogOut,
  X,
  Lock,
  Mail,
  MessageCircle,
  Link2,
} from 'lucide-react';
import { InvoiceModal } from '../components/orders/InvoiceModal';
import { CertificateModal } from '../components/certificates/CertificateModal';
import { BrandLogo } from '../components/ui/BrandLogo';
import { Order, Course } from '../types';

export const Account: React.FC = () => {
  const {
    currentUser,
    loginWithStudentCredentials,
    loginWithGoogle,
    updateUserProfile,
    courses,
    enrollments,
    orders,
    wishlist,
    toggleWishlist,
    formatPrice,
    submitPaymentProof,
    siteSettings,
    showToast,
    logout,
  } = useApp();

  const [searchParams, setSearchParams] = useSearchParams();
  const currentTab = searchParams.get('tab') || 'dashboard';
  const navigate = useNavigate();

  const customerCustomLinks = filterCustomLinks(siteSettings.customLinks, 'customer');

  // Modals
  const [selectedInvoiceOrder, setSelectedInvoiceOrder] = useState<Order | null>(null);
  const [selectedCertificateCourse, setSelectedCertificateCourse] = useState<{
    course: Course;
    certId: string;
    issueDate?: string;
  } | null>(null);

  // Re-upload screenshot state for rejected orders
  const [reuploadingOrder, setReuploadingOrder] = useState<Order | null>(null);
  const [newProofImage, setNewProofImage] = useState<string | null>(null);
  const [newTransactionId, setNewTransactionId] = useState('');
  const [isReuploading, setIsReuploading] = useState(false);

  // Login form for visitor viewing account
  const [authEmail, setAuthEmail] = useState('');
  const [authPass, setAuthPass] = useState('');
  const [authName, setAuthName] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [isAuthBusy, setIsAuthBusy] = useState(false);

  // Profile edit state
  const [profileName, setProfileName] = useState(currentUser?.name || '');
  const [profilePhone, setProfilePhone] = useState(currentUser?.phone || '');
  const [profileCity, setProfileCity] = useState(currentUser?.city || '');
  const [profileCountry, setProfileCountry] = useState(currentUser?.country || '');
  const [profileBio, setProfileBio] = useState(currentUser?.bio || '');

  useEffect(() => {
    if (currentUser) {
      setProfileName(currentUser.name);
      setProfilePhone(currentUser.phone);
      setProfileCity(currentUser.city || '');
      setProfileCountry(currentUser.country || '');
      setProfileBio(currentUser.bio || '');
    }
  }, [currentUser]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authEmail.trim() || !authPass.trim()) return;
    setIsAuthBusy(true);
    try {
      await loginWithStudentCredentials(authEmail, authPass, authName, isRegistering);
    } finally {
      setIsAuthBusy(false);
    }
  };

  const handleGooglePortalLogin = async () => {
    setIsAuthBusy(true);
    try {
      await loginWithGoogle();
    } finally {
      setIsAuthBusy(false);
    }
  };

  // If visitor is not logged in, show real Firebase authentication gateway
  if (!currentUser) {
    return (
      <div className="max-w-md mx-auto px-4 py-14 space-y-6">
        <div className="rounded-3xl p-6 sm:p-8 glass-panel border border-slate-200/80 dark:border-white/10 shadow-2xl text-center space-y-5">
          <BrandLogo size="lg" className="mx-auto" />

          <div className="space-y-1">
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              SkillSwap Customer Portal
            </h1>
            <p className="text-xs text-slate-500">
              Sign in with Google or Email to access your enrolled masterclasses, bank receipts, and verified certificates.
            </p>
          </div>

          <button
            type="button"
            disabled={isAuthBusy}
            onClick={handleGooglePortalLogin}
            className="w-full py-2.5 rounded-full border border-slate-300 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/5 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center justify-center gap-2 transition-colors shadow-sm disabled:opacity-60"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
            </svg>
            <span>Continue with Google</span>
          </button>

          <div className="flex items-center gap-2 text-[10px] text-slate-400 uppercase tracking-widest my-2">
            <div className="flex-1 h-px bg-slate-200 dark:bg-white/10" />
            <span>Or with Email</span>
            <div className="flex-1 h-px bg-slate-200 dark:bg-white/10" />
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-3 text-xs text-left">
            {isRegistering && (
              <div>
                <label className="block text-slate-500 font-bold mb-1">Your Full Name</label>
                <input
                  type="text"
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  placeholder="Enter your full name"
                  required
                  className="w-full p-2.5 rounded-xl border bg-white dark:bg-black/50 border-slate-300 dark:border-white/10"
                />
              </div>
            )}
            <div>
              <label className="block text-slate-500 font-bold mb-1">Email Address</label>
              <input
                type="email"
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="w-full p-2.5 rounded-xl border bg-white dark:bg-black/50 border-slate-300 dark:border-white/10"
              />
            </div>
            <div>
              <label className="block text-slate-500 font-bold mb-1">Password</label>
              <input
                type="password"
                value={authPass}
                onChange={(e) => setAuthPass(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full p-2.5 rounded-xl border bg-white dark:bg-black/50 border-slate-300 dark:border-white/10"
              />
            </div>

            <button
              type="submit"
              disabled={isAuthBusy}
              className="w-full py-3 rounded-full text-xs font-bold bg-[#0F4C45] hover:bg-[#0A3732] disabled:opacity-60 text-white shadow-md transition-all mt-2"
            >
              {isAuthBusy
                ? 'Authenticating...'
                : isRegistering
                ? 'Create Free Account'
                : 'Sign In to Customer Portal'}
            </button>
          </form>

          <div className="pt-2 text-center text-xs">
            <button
              type="button"
              onClick={() => setIsRegistering(!isRegistering)}
              className="text-[#0F4C45] dark:text-[#2DD4BF] font-semibold hover:underline"
            >
              {isRegistering ? 'Already have an account? Sign In' : "Don't have an account? Create Account"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Student specific data
  const studentEnrollments = enrollments.filter((e) => e.userId === currentUser.uid);
  const studentOrders = orders.filter((o) => o.userId === currentUser.uid);
  const wishlistCourses = courses.filter((c) => wishlist.includes(c.id));

  const completedCoursesCount = studentEnrollments.filter((e) => e.progress === 100).length;
  const underReviewOrdersCount = studentOrders.filter((o) => o.status === 'under_review').length;

  const setTab = (tab: string) => {
    setSearchParams({ tab });
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateUserProfile({
      name: profileName,
      phone: profilePhone,
      city: profileCity,
      country: profileCountry,
      bio: profileBio,
    });
  };

  const handleReuploadFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressReceiptFile(file);
      setNewProofImage(compressed);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to process image.', 'error');
    }
  };

  const handleReuploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reuploadingOrder || !newProofImage || !newTransactionId.trim()) {
      showToast('Please provide both new receipt image and Transaction ID.', 'error');
      return;
    }
    setIsReuploading(true);
    try {
      await submitPaymentProof(reuploadingOrder.id, newProofImage, newTransactionId.trim());
      setReuploadingOrder(null);
      setNewProofImage(null);
      setNewTransactionId('');
    } finally {
      setIsReuploading(false);
    }
  };

  // Pure customer navigation items (ZERO ADMIN LINKS)
  const navItems = [
    { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
    { id: 'courses', label: 'My Courses', icon: BookOpen, badge: studentEnrollments.length },
    { id: 'orders', label: 'Orders & Receipts', icon: ShoppingBag, badge: studentOrders.length },
    { id: 'wishlist', label: 'Saved Wishlist', icon: Heart, badge: wishlistCourses.length },
    { id: 'certificates', label: 'Certificates', icon: Award, badge: completedCoursesCount },
    { id: 'profile', label: 'Customer Profile', icon: UserIcon },
    { id: 'settings', label: 'Settings', icon: SettingsIcon },
  ];

  const whatsappUrl = siteSettings.whatsappNumber
    ? `https://wa.me/${siteSettings.whatsappNumber.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
        siteSettings.whatsappMessage || 'Hello SkillSwap Support!'
      )}`
    : null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-8">
      {/* Top Welcome Card with Prominent Customer Name & Email Display */}
      <div className="rounded-3xl p-5 sm:p-8 glass-panel border border-slate-200/80 dark:border-white/10 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left min-w-0">
          <img
            src={currentUser.photoURL}
            alt={currentUser.name}
            className="w-16 h-16 sm:w-20 sm:h-20 rounded-full object-cover ring-4 ring-[#0F4C45]/20 shadow-md shrink-0"
          />
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#1E282A] dark:text-white truncate">
                {currentUser.name}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] uppercase font-bold bg-[#E7F3F0] text-[#0F4C45] dark:bg-[#14B8A6]/15 dark:text-[#2DD4BF]">
                Verified Customer
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-xs text-slate-600 dark:text-slate-300">
              <span className="inline-flex items-center gap-1.5 font-medium break-all">
                <Mail className="w-3.5 h-3.5 text-[#14B8A6] shrink-0" />
                {currentUser.email}
              </span>
              {(currentUser.city || currentUser.country) && (
                <span className="text-slate-400">
                  • {currentUser.city || 'Pakistan'}
                  {currentUser.city && currentUser.country ? `, ${currentUser.country}` : ''}
                </span>
              )}
            </div>
            {currentUser.bio && (
              <p className="text-xs text-slate-600 dark:text-slate-300 max-w-lg italic">
                "{currentUser.bio}"
              </p>
            )}
          </div>
        </div>

        {/* Quick progress summary */}
        <div className="flex items-center gap-6 text-center border-t md:border-t-0 md:border-l border-slate-200/80 dark:border-white/10 pt-4 md:pt-0 md:pl-8 shrink-0">
          <div>
            <div className="text-2xl font-extrabold text-[#0F4C45] dark:text-[#2DD4BF]">
              {studentEnrollments.length}
            </div>
            <div className="text-[11px] text-slate-500 font-medium">Enrolled</div>
          </div>
          <div>
            <div className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
              {completedCoursesCount}
            </div>
            <div className="text-[11px] text-slate-500 font-medium">Finished</div>
          </div>
          <div>
            <div className="text-2xl font-extrabold text-amber-500">
              {underReviewOrdersCount}
            </div>
            <div className="text-[11px] text-slate-500 font-medium">Under Review</div>
          </div>
        </div>
      </div>

      {/* Mobile & Tablet Horizontal Tab Bar */}
      <div className="lg:hidden flex items-center gap-2 p-2 rounded-2xl glass-panel border border-slate-200/80 dark:border-white/10 overflow-x-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold shrink-0 transition-all ${
                isActive
                  ? 'bg-[#0F4C45] text-white shadow-md shadow-[#0F4C45]/25'
                  : 'text-[#1E282A]/75 dark:text-slate-300 hover:bg-[#E7F3F0] dark:hover:bg-white/5'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
              {item.badge !== undefined && item.badge > 0 && (
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[9px] font-bold ${
                    isActive ? 'bg-white/20 text-white' : 'bg-slate-200 dark:bg-white/10'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Main Grid: Left Floating Sidebar + Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Customer Left Floating Sidebar (Desktop Only) */}
        <aside className="hidden lg:block lg:col-span-3">
          <div className="sticky top-24 rounded-3xl glass-panel p-3 border border-slate-200/80 dark:border-white/10 shadow-lg space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setTab(item.id)}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-[#0F4C45] text-white shadow-md shadow-[#0F4C45]/25'
                      : 'text-[#1E282A]/75 dark:text-slate-300 hover:bg-[#E7F3F0] dark:hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </div>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        isActive ? 'bg-white/20 text-white' : 'bg-slate-200/80 dark:bg-white/10 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}

            <div className="pt-3 mt-2 border-t border-slate-200/60 dark:border-white/10">
              <button
                type="button"
                onClick={async () => {
                  await logout();
                  navigate('/');
                }}
                className="w-full flex items-center gap-3 px-4 py-2.5 rounded-2xl text-xs font-semibold text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <div className="lg:col-span-9 space-y-6">
          {/* TAB 1: OVERVIEW */}
          {currentTab === 'dashboard' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-5 rounded-3xl bg-[#E7F3F0]/65 dark:bg-[#121B1A] border border-[#D0E5E0] dark:border-white/10 space-y-1">
                  <div className="text-xs text-[#1E282A]/70 dark:text-slate-400 font-medium">My Masterclasses</div>
                  <div className="text-2xl font-extrabold text-[#1E282A] dark:text-white">
                    {studentEnrollments.length}
                  </div>
                </div>
                <div className="p-5 rounded-3xl bg-[#E7F3F0]/65 dark:bg-[#121B1A] border border-[#D0E5E0] dark:border-white/10 space-y-1">
                  <div className="text-xs text-[#1E282A]/70 dark:text-slate-400 font-medium">Certificates Earned</div>
                  <div className="text-2xl font-extrabold text-[#0F4C45] dark:text-[#2DD4BF]">
                    {completedCoursesCount}
                  </div>
                </div>
                <div className="p-5 rounded-3xl bg-[#E7F3F0]/65 dark:bg-[#121B1A] border border-[#D0E5E0] dark:border-white/10 space-y-1">
                  <div className="text-xs text-[#1E282A]/70 dark:text-slate-400 font-medium">Orders in Verification</div>
                  <div className="text-2xl font-extrabold text-amber-600 dark:text-amber-400">
                    {underReviewOrdersCount}
                  </div>
                </div>
              </div>

              {studentEnrollments.length > 0 && (
                <div className="p-6 rounded-3xl glass-panel border border-[#0F4C45]/20 shadow-md space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#0F4C45] dark:text-[#2DD4BF]">
                      Continue Learning
                    </span>
                    <Link
                      to="/account?tab=courses"
                      className="text-xs text-[#0F4C45] dark:text-[#2DD4BF] hover:underline font-semibold"
                    >
                      All courses &rarr;
                    </Link>
                  </div>

                  {(() => {
                    const activeEnroll = studentEnrollments[0];
                    const activeCourse = courses.find((c) => c.id === activeEnroll.courseId);
                    if (!activeCourse) return null;
                    return (
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-4 min-w-0">
                          <img
                            src={activeCourse.thumbnail}
                            alt={activeCourse.title}
                            className="w-20 h-14 rounded-2xl object-cover shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="font-bold text-sm text-slate-900 dark:text-white line-clamp-1">
                              {activeCourse.title}
                            </div>
                            <div className="text-xs text-slate-500 mt-0.5">
                              {activeEnroll.completedLessons.length} of {activeCourse.lessonsCount} lessons ({activeEnroll.progress}%)
                            </div>
                            <div className="w-44 sm:w-64 h-2 rounded-full bg-slate-200 dark:bg-white/10 mt-2 overflow-hidden">
                              <div
                                className="h-full bg-[#0F4C45] rounded-full transition-all duration-500"
                                style={{ width: `${activeEnroll.progress}%` }}
                              />
                            </div>
                          </div>
                        </div>

                        <Link
                          to={`/learn/${activeCourse.id}`}
                          className="px-5 py-2.5 rounded-full text-xs font-bold bg-[#0F4C45] hover:bg-[#0A3732] text-white shadow-sm transition-all shrink-0"
                        >
                          Resume Lesson
                        </Link>
                      </div>
                    );
                  })()}
                </div>
              )}

              {/* Customer Account Details + Admin-Managed Links & WhatsApp Desk */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-5 rounded-3xl bg-[#E7F3F0]/65 dark:bg-[#121B1A] border border-[#D0E5E0] dark:border-white/10 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Customer Account Details
                    </span>
                    <button
                      type="button"
                      onClick={() => setTab('profile')}
                      className="text-xs font-bold text-[#0F4C45] dark:text-[#2DD4BF] hover:underline"
                    >
                      Edit Profile
                    </button>
                  </div>
                  <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">Full Name:</span>
                      <span className="font-bold text-slate-900 dark:text-white text-right">{currentUser.name}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">Email Address:</span>
                      <span className="font-semibold text-slate-800 dark:text-slate-200 text-right break-all">{currentUser.email}</span>
                    </div>
                    {currentUser.phone && (
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-500">Phone:</span>
                        <span className="font-medium text-slate-700 dark:text-slate-300">{currentUser.phone}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Admin-managed Links & WhatsApp Support */}
                <div className="p-5 rounded-3xl bg-[#E7F3F0]/65 dark:bg-[#121B1A] border border-[#D0E5E0] dark:border-white/10 space-y-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
                    Resources & Direct Support
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {whatsappUrl && (
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold bg-[#0F4C45] hover:bg-[#0A3732] text-white shadow-sm transition-all"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>WhatsApp Support</span>
                      </a>
                    )}
                    {customerCustomLinks.map((cl) => (
                      <a
                        key={cl.id}
                        href={cl.url}
                        target={cl.url.startsWith('http') ? '_blank' : undefined}
                        rel={cl.url.startsWith('http') ? 'noopener noreferrer' : undefined}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold bg-white dark:bg-white/10 border border-[#D0E5E0] dark:border-white/10 text-[#1E282A] dark:text-slate-200 hover:border-[#0F4C45] transition-colors"
                      >
                        <Link2 className="w-3.5 h-3.5 text-[#14B8A6]" />
                        <span>{cl.label}</span>
                        {cl.url.startsWith('http') && <ExternalLink className="w-3 h-3 opacity-60" />}
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: MY COURSES */}
          {currentTab === 'courses' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                My Enrolled Courses ({studentEnrollments.length})
              </h2>

              {studentEnrollments.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {studentEnrollments.map((enroll) => {
                    const course = courses.find((c) => c.id === enroll.courseId);
                    if (!course) return null;
                    return (
                      <div
                        key={enroll.id}
                        className="rounded-3xl bg-[#E7F3F0]/65 dark:bg-[#121B1A] border border-[#D0E5E0] dark:border-white/10 overflow-hidden flex flex-col justify-between shadow-sm hover:shadow-md transition-shadow"
                      >
                        <div className="relative aspect-video w-full overflow-hidden">
                          <img
                            src={course.thumbnail}
                            alt={course.title}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute bottom-2.5 right-3 px-2 py-0.5 rounded-full text-[11px] font-bold bg-black/60 text-white backdrop-blur-sm">
                            {enroll.progress}% Completed
                          </div>
                        </div>

                        <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                          <div>
                            <h3 className="font-bold text-base text-slate-900 dark:text-white line-clamp-1">
                              {course.title}
                            </h3>
                            <div className="text-xs text-slate-500 mt-1">
                              {enroll.completedLessons.length} of {course.lessonsCount} lessons finished
                            </div>

                            <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-white/10 mt-3 overflow-hidden">
                              <div
                                className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                                style={{ width: `${enroll.progress}%` }}
                              />
                            </div>
                          </div>

                          <div className="flex items-center justify-between pt-2">
                            {enroll.certificateIssued && enroll.certificateId && (
                              <button
                                onClick={() =>
                                  setSelectedCertificateCourse({
                                    course,
                                    certId: enroll.certificateId!,
                                    issueDate: enroll.certificateIssuedAt,
                                  })
                                }
                                className="text-xs font-bold text-amber-500 hover:underline flex items-center gap-1"
                              >
                                <Award className="w-4 h-4" /> View Certificate
                              </button>
                            )}

                            <Link
                              to={`/learn/${course.id}`}
                              className="ml-auto px-5 py-2 rounded-full text-xs font-bold bg-[#0F4C45] hover:bg-[#0A3732] text-white transition-all shadow-sm"
                            >
                              Continue &rarr;
                            </Link>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : underReviewOrdersCount > 0 ? (
                <div className="p-8 sm:p-10 text-center rounded-3xl bg-sky-500/10 border border-sky-500/20 space-y-3">
                  <Lock className="w-10 h-10 text-sky-500 mx-auto" />
                  <div className="font-bold text-slate-900 dark:text-white">
                    {underReviewOrdersCount} Course Purchase{underReviewOrdersCount > 1 ? 's' : ''} Awaiting Admin Approval
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 max-w-md mx-auto">
                    Your courses stay locked until an administrator verifies your bank receipt. Once approved, they unlock here automatically.
                  </p>
                  <button
                    type="button"
                    onClick={() => setTab('orders')}
                    className="px-5 py-2.5 rounded-full text-xs font-bold bg-sky-600 hover:bg-sky-500 text-white inline-block"
                  >
                    Track Order Status
                  </button>
                </div>
              ) : (
                <div className="p-12 text-center rounded-3xl bg-[#E7F3F0]/65 dark:bg-[#121B1A] border border-[#D0E5E0] dark:border-white/10 space-y-3">
                  <BookOpen className="w-12 h-12 text-[#0F4C45]/50 dark:text-[#2DD4BF]/50 mx-auto" />
                  <div className="font-bold text-[#1E282A] dark:text-white">No unlocked courses yet</div>
                  <Link to="/services" className="px-5 py-2.5 rounded-full text-xs font-bold bg-[#0F4C45] hover:bg-[#0A3732] text-white inline-block">
                    Explore Services &amp; Courses
                  </Link>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: ORDERS & RECEIPTS */}
          {currentTab === 'orders' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                  My Orders & Payment Verification
                </h2>
                <p className="text-xs text-slate-500">
                  Track bank payment approvals, download official receipts, or update rejected slips.
                </p>
              </div>

              <div className="space-y-4">
                {studentOrders.map((ord) => (
                  <div
                    key={ord.id}
                    className="p-6 rounded-3xl bg-[#E7F3F0]/65 dark:bg-[#121B1A] border border-[#D0E5E0] dark:border-white/10 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200/60 dark:border-white/5">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-sm text-slate-900 dark:text-white">
                            {ord.orderNumber}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              ord.status === 'approved'
                                ? 'bg-emerald-100 text-emerald-800'
                                : ord.status === 'under_review'
                                ? 'bg-sky-100 text-sky-800'
                                : ord.status === 'rejected'
                                ? 'bg-rose-100 text-rose-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {ord.status.replace('_', ' ')}
                          </span>
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          Method: {ord.paymentMethod} • Placed on {new Date(ord.createdAt).toLocaleDateString()}
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="text-base font-extrabold text-slate-900 dark:text-white">
                          {formatPrice(ord.total)}
                        </div>
                        {ord.transactionId && (
                          <div className="text-[10px] text-slate-400 font-mono">
                            TID: {ord.transactionId}
                          </div>
                        )}
                      </div>
                    </div>

                    {ord.status === 'under_review' && (
                      <div className="p-3.5 rounded-2xl bg-sky-500/10 border border-sky-500/20 text-xs text-sky-800 dark:text-sky-300 flex items-center gap-2">
                        <Lock className="w-4 h-4 text-sky-500 shrink-0" />
                        <span>
                          Receipt uploaded. Included courses remain locked until an admin approves this payment.
                        </span>
                      </div>
                    )}

                    {ord.status === 'rejected' && (
                      <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-800 dark:text-rose-300 space-y-2">
                        <div className="flex items-center gap-2 font-bold">
                          <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
                          <span>Rejection Notice from SkillSwap Verification Desk:</span>
                        </div>
                        <p className="italic">
                          "{ord.rejectReason || 'Screenshot unverified. Please upload a clear electronic bank slip.'}"
                        </p>
                        <button
                          onClick={() => {
                            setReuploadingOrder(ord);
                            setNewTransactionId(ord.transactionId || '');
                          }}
                          className="px-4 py-2 rounded-full text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white shadow-sm flex items-center gap-1.5 transition-all"
                        >
                          <UploadCloud className="w-3.5 h-3.5" />
                          <span>Re-upload Payment Proof</span>
                        </button>
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-2 border-t border-slate-200/60 dark:border-white/5 text-xs">
                      <div>
                        {ord.reviewedBy && (
                          <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
                            ✓ Verified by {ord.reviewedBy}
                          </span>
                        )}
                      </div>
                      <button
                        onClick={() => setSelectedInvoiceOrder(ord)}
                        className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white dark:bg-white/10 hover:bg-[#0F4C45] hover:text-white transition-colors flex items-center gap-1.5 border border-[#D0E5E0] dark:border-white/10"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>Download Invoice</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: WISHLIST */}
          {currentTab === 'wishlist' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                Saved Wishlist ({wishlistCourses.length})
              </h2>

              {wishlistCourses.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {wishlistCourses.map((c) => (
                    <div
                      key={c.id}
                      className="p-4 rounded-3xl bg-[#E7F3F0]/65 dark:bg-[#121B1A] border border-[#D0E5E0] dark:border-white/10 flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={c.thumbnail}
                          alt={c.title}
                          className="w-16 h-12 rounded-xl object-cover"
                        />
                        <div>
                          <Link to={`/courses/${c.slug}`} className="font-bold text-xs text-slate-900 dark:text-white hover:underline line-clamp-1">
                            {c.title}
                          </Link>
                          <div className="text-xs text-slate-500 mt-0.5">{formatPrice(c.discountPrice || c.price)}</div>
                        </div>
                      </div>

                      <button
                        onClick={() => toggleWishlist(c.id)}
                        className="text-xs text-rose-500 hover:underline font-semibold shrink-0"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-12 text-center text-xs text-slate-400">
                  No courses in wishlist.
                </div>
              )}
            </div>
          )}

          {/* TAB 5: CERTIFICATES */}
          {currentTab === 'certificates' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                SkillSwap Certificates
              </h2>

              {studentEnrollments.some((e) => e.certificateIssued) ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {studentEnrollments
                    .filter((e) => e.certificateIssued && e.certificateId)
                    .map((enroll) => {
                      const course = courses.find((c) => c.id === enroll.courseId);
                      if (!course) return null;
                      return (
                        <div
                          key={enroll.id}
                          className="p-6 rounded-3xl bg-gradient-to-tr from-[#E7F3F0] via-[#14B8A6]/10 to-transparent border border-[#0F4C45]/25 space-y-4"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-600 flex items-center justify-center">
                              <Award className="w-7 h-7" />
                            </div>
                            <div>
                              <div className="font-bold text-sm text-slate-900 dark:text-white">
                                {course.title}
                              </div>
                              <div className="text-xs text-slate-500 font-mono">
                                ID: {enroll.certificateId}
                              </div>
                            </div>
                          </div>

                          <button
                            onClick={() =>
                              setSelectedCertificateCourse({
                                course,
                                certId: enroll.certificateId!,
                                issueDate: enroll.certificateIssuedAt,
                              })
                            }
                            className="w-full py-2.5 rounded-full text-xs font-bold bg-amber-500 hover:bg-amber-600 text-slate-950 flex items-center justify-center gap-2 shadow-sm transition-all"
                          >
                            <Award className="w-4 h-4" /> View Certificate
                          </button>
                        </div>
                      );
                    })}
                </div>
              ) : (
                <div className="p-12 text-center rounded-3xl bg-[#E7F3F0]/65 dark:bg-[#121B1A] border border-[#D0E5E0] dark:border-white/10 text-xs text-slate-500">
                  Complete 100% of a course curriculum to unlock your verifiable certificate.
                </div>
              )}
            </div>
          )}

          {/* TAB 6: PROFILE */}
          {currentTab === 'profile' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-extrabold text-[#1E282A] dark:text-white">
                Student Profile Information
              </h2>

              <form onSubmit={handleProfileSave} className="p-6 rounded-3xl bg-[#E7F3F0]/65 dark:bg-[#121B1A] border border-[#D0E5E0] dark:border-white/10 space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-500 font-bold mb-1">Full Name</label>
                    <input
                      type="text"
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      className="w-full p-3 rounded-xl bg-white dark:bg-black/40 border border-slate-300 dark:border-white/10"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 font-bold mb-1">Email</label>
                    <input
                      type="email"
                      value={currentUser.email}
                      disabled
                      className="w-full p-3 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-slate-500 cursor-not-allowed"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 font-bold mb-1">Phone Number</label>
                    <input
                      type="text"
                      value={profilePhone}
                      onChange={(e) => setProfilePhone(e.target.value)}
                      className="w-full p-3 rounded-xl bg-white dark:bg-black/40 border border-slate-300 dark:border-white/10"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 font-bold mb-1">City</label>
                    <input
                      type="text"
                      value={profileCity}
                      onChange={(e) => setProfileCity(e.target.value)}
                      className="w-full p-3 rounded-xl bg-white dark:bg-black/40 border border-slate-300 dark:border-white/10"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-slate-500 font-bold mb-1">Bio</label>
                    <textarea
                      value={profileBio}
                      onChange={(e) => setProfileBio(e.target.value)}
                      rows={2}
                      className="w-full p-3 rounded-xl bg-white dark:bg-black/40 border border-slate-300 dark:border-white/10"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-full text-xs font-bold bg-[#0F4C45] hover:bg-[#0A3732] text-white shadow-sm transition-all"
                >
                  Save Profile Changes
                </button>
              </form>
            </div>
          )}

          {/* TAB 7: SETTINGS */}
          {currentTab === 'settings' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-extrabold text-[#1E282A] dark:text-white">
                Account Settings
              </h2>
              <div className="p-6 rounded-3xl bg-[#E7F3F0]/65 dark:bg-[#121B1A] border border-[#D0E5E0] dark:border-white/10 space-y-4 text-xs">
                <div className="flex items-center justify-between py-2 border-b border-slate-200/60 dark:border-white/5">
                  <div>
                    <div className="font-bold text-[#1E282A] dark:text-white">Email Notifications</div>
                    <div className="text-slate-500">Order approval notifications and announcements.</div>
                  </div>
                  <input type="checkbox" defaultChecked className="w-4 h-4 accent-[#0F4C45] rounded" />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Customer Panel Mini Footer */}
      <div className="pt-6 border-t border-slate-200/60 dark:border-white/10 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
        <div className="flex items-center gap-4">
          <Link to="/contact" className="hover:underline">Help & Support</Link>
          <span>•</span>
          <Link to="/privacy" className="hover:underline">Privacy</Link>
          <span>•</span>
          <Link to="/terms" className="hover:underline">Terms</Link>
          <span>•</span>
          <Link to="/refund" className="hover:underline">Refund Policy</Link>
        </div>
        <div className="text-[11px]">
          SkillSwap Student Portal • Secured with Firebase & Bank Transfer Verification
        </div>
      </div>

      {/* Re-upload Modal for Rejected Order */}
      {reuploadingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in">
          <div className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-2xl border border-slate-200 dark:border-white/10 space-y-4">
            <div className="flex items-center justify-between border-b pb-3 border-slate-200 dark:border-white/10">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                Re-upload Payment Proof for {reuploadingOrder.orderNumber}
              </h3>
              <button
                onClick={() => setReuploadingOrder(null)}
                className="w-7 h-7 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleReuploadSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-600 dark:text-slate-300 font-bold mb-1">
                  Updated 10-12 Digit Transaction ID (TID) *
                </label>
                <input
                  type="text"
                  value={newTransactionId}
                  onChange={(e) => setNewTransactionId(e.target.value)}
                  placeholder="e.g. TXN-129482104"
                  required
                  className="w-full p-2.5 rounded-xl bg-white dark:bg-black/40 border border-slate-300 dark:border-white/10 font-mono"
                />
              </div>

              <div>
                <label className="block text-slate-600 dark:text-slate-300 font-bold mb-1">
                  Upload Fresh Clear Slip / Screenshot *
                </label>
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  onChange={handleReuploadFileChange}
                  className="w-full text-slate-500 file:mr-2 file:py-1 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-[#0F4C45] file:text-white"
                />
                {newProofImage && (
                  <img
                    src={newProofImage}
                    alt="New Slip"
                    className="mt-2 max-h-36 rounded-xl object-contain border"
                  />
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setReuploadingOrder(null)}
                  className="px-4 py-2 rounded-full font-semibold text-slate-500 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isReuploading}
                  className="px-5 py-2 rounded-full font-bold bg-[#0F4C45] hover:bg-[#0A3732] disabled:opacity-60 text-white shadow-sm"
                >
                  {isReuploading ? 'Uploading...' : 'Submit Updated Proof'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedInvoiceOrder && (
        <InvoiceModal
          order={selectedInvoiceOrder}
          onClose={() => setSelectedInvoiceOrder(null)}
        />
      )}

      {selectedCertificateCourse && currentUser && (
        <CertificateModal
          course={selectedCertificateCourse.course}
          user={currentUser}
          certificateId={selectedCertificateCourse.certId}
          issueDate={selectedCertificateCourse.issueDate}
          onClose={() => setSelectedCertificateCourse(null)}
        />
      )}
    </div>
  );
};
