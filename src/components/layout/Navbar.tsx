import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { isAuthorizedAdminEmail } from '../../utils/platformLogic';
import { AnimatedDotsMenuIcon } from '../ui/AnimatedDotsMenuIcon';
import { BrandLogo } from '../ui/BrandLogo';
import {
  ShoppingCart,
  Moon,
  Sun,
  X,
  ChevronDown,
  User as UserIcon,
  BookOpen,
  ShoppingBag,
  Heart,
  LogOut,
  ArrowRight,
  ShieldCheck,
  Briefcase,
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const {
    isDark,
    toggleDarkMode,
    currency,
    toggleCurrency,
    currentUser,
    currentRole,
    cart,
    logout,
    loginWithStudentCredentials,
    loginAsInstructor,
    loginWithGoogle,
    loginAdminWithCredentials,
    showToast,
  } = useApp();

  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [roleTarget, setRoleTarget] = useState<'student' | 'instructor'>('student');
  const [emailInput, setEmailInput] = useState('');
  const [passInput, setPassInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [skillsInput, setSkillsInput] = useState('');
  const [bioInput, setBioInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setUserDropdownOpen(false);
  }, [location.pathname]);

  // Main navigation order strictly matching requirement:
  // 1. Home, 2. Services, 3. Instructor, 4. About Us
  const navLinks = [
    { label: 'Home', href: '/' },
    { label: 'Services', href: '/services' },
    { label: 'Instructor', href: '/instructor' },
    { label: 'About Us', href: '/about' },
  ];

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = emailInput.trim().toLowerCase();
    const cleanPass = passInput.trim();

    if (!cleanEmail || !cleanPass) {
      showToast('Please fill all required fields.', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      if (isAuthorizedAdminEmail(cleanEmail)) {
        const res = await loginAdminWithCredentials(cleanEmail, cleanPass);
        if (res.success) {
          setAuthModalOpen(false);
          setEmailInput('');
          setPassInput('');
          setNameInput('');
          navigate('/admin');
        } else {
          showToast(res.message, 'error');
        }
        return;
      }

      if (roleTarget === 'instructor') {
        const parsedSkills = skillsInput
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
        const res = await loginAsInstructor(
          cleanEmail,
          cleanPass,
          nameInput,
          {
            skills: parsedSkills,
            teachingSubjects: parsedSkills,
            instructorBio: bioInput.trim(),
            experienceYears: 2,
          },
          authMode === 'signup'
        );
        if (res.success) {
          setAuthModalOpen(false);
          setEmailInput('');
          setPassInput('');
          setNameInput('');
          setSkillsInput('');
          setBioInput('');
          navigate('/instructor');
        }
        return;
      }

      const res = await loginWithStudentCredentials(
        cleanEmail,
        cleanPass,
        nameInput,
        authMode === 'signup'
      );
      if (res.success) {
        setAuthModalOpen(false);
        setEmailInput('');
        setPassInput('');
        setNameInput('');
        navigate('/account');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsSubmitting(true);
    try {
      const res = await loginWithGoogle();
      if (res.success) {
        setAuthModalOpen(false);
        if (res.isAdmin) {
          navigate('/admin');
        } else {
          navigate('/account');
        }
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <header className="sticky top-4 z-40 px-3 sm:px-6 py-2 transition-all duration-300">
        <div
          className={`max-w-7xl mx-auto rounded-3xl transition-all duration-300 border ${
            isScrolled
              ? 'glass-panel shadow-xl shadow-black/5 dark:shadow-black/30 py-2.5 px-4 sm:px-6 border-slate-200/80 dark:border-white/10'
              : 'bg-white/90 dark:bg-[#121214]/90 backdrop-blur-xl shadow-md py-3 px-4 sm:px-6 border-slate-200/70 dark:border-white/10'
          }`}
        >
          <div className="flex items-center justify-between gap-3 sm:gap-4">
            {/* SkillSwap Brand Logo */}
            <Link to="/" className="flex items-center gap-2.5 group shrink-0">
              <BrandLogo size="md" className="group-hover:scale-105 transition-transform" />
              <div className="flex flex-col">
                <span className="text-lg sm:text-xl font-extrabold tracking-tight text-[#1E282A] dark:text-white flex items-center">
                  Skill<span className="text-[#0F4C45] dark:text-[#2DD4BF]">Swap</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-[#14B8A6] ml-0.5" />
                </span>
                <span className="text-[9px] uppercase tracking-widest text-[#4B5B5E] dark:text-slate-400 -mt-1 font-bold">
                  Next-Gen Academy
                </span>
              </div>
            </Link>

            {/* Desktop Nav Links: strictly 1. Home, 2. Services, 3. Instructor, 4. About Us */}
            <nav aria-label="Main navigation" className="hidden md:flex items-center gap-1 lg:gap-2">
              {navLinks.map((link) => {
                const isActive = location.pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    to={link.href}
                    className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                      isActive
                        ? 'bg-[#0F4C45] text-white shadow-sm'
                        : 'text-[#1E282A] dark:text-slate-300 hover:text-[#0F4C45] dark:hover:text-white hover:bg-[#E7F3F0] dark:hover:bg-white/5'
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            {/* Right Action Bar */}
            <div className="flex items-center gap-1.5 sm:gap-3">
              {/* Animated dots menu trigger (Mobile First) */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className="group md:hidden w-9 h-9 rounded-full flex items-center justify-center text-[#1E282A] dark:text-slate-200 hover:text-[#0F4C45] dark:hover:text-[#2DD4BF] hover:bg-[#E7F3F0] dark:hover:bg-white/10 transition-colors"
                aria-label="Toggle mobile menu"
                aria-expanded={mobileMenuOpen}
              >
                <AnimatedDotsMenuIcon isOpen={mobileMenuOpen} />
              </button>

              {/* Working Dark / Light Mode Button */}
              <button
                type="button"
                onClick={toggleDarkMode}
                className="w-9 h-9 rounded-full flex items-center justify-center text-[#1E282A] dark:text-slate-300 hover:bg-[#E7F3F0] dark:hover:bg-white/10 transition-colors border border-transparent hover:border-[#D0E5E0] dark:hover:border-white/10"
                aria-label="Toggle dark and light mode"
                title={`Switch to ${isDark ? 'Light' : 'Dark'} Mode`}
              >
                {isDark ? (
                  <Sun className="w-4 h-4 text-amber-300 transition-transform hover:rotate-90 duration-300" />
                ) : (
                  <Moon className="w-4 h-4 text-[#1E282A] transition-transform hover:-rotate-12 duration-300" />
                )}
              </button>

              {/* Shopping Cart */}
              <Link
                to="/cart"
                className="relative w-9 h-9 rounded-full flex items-center justify-center text-[#1E282A] dark:text-slate-300 hover:bg-[#E7F3F0] dark:hover:bg-white/10 transition-colors"
                aria-label="Cart"
              >
                <ShoppingCart className="w-4 h-4" />
                {cart.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#0F4C45] text-white text-[10px] font-bold flex items-center justify-center shadow-md">
                    {cart.length}
                  </span>
                )}
              </Link>

              {/* Desktop-only Login Button (Mobile remains inside dots menu drawer) */}
              {!currentUser && (
                <button
                  type="button"
                  onClick={() => setAuthModalOpen(true)}
                  className="hidden md:flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold bg-[#0F4C45] hover:bg-[#0B3B36] text-white shadow-sm shadow-[#0F4C45]/25 transition-all hover:scale-[1.02]"
                >
                  <UserIcon className="w-3.5 h-3.5" />
                  <span>Login</span>
                </button>
              )}

              {/* Authenticated Customer / Admin Badge Menu */}
              {currentUser && (
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setUserDropdownOpen((prev) => !prev)}
                    aria-label="Open account menu"
                    className="flex items-center gap-2 p-1 pl-2 sm:pl-2.5 rounded-full border border-[#D0E5E0] dark:border-white/10 hover:border-[#0F4C45] transition-all bg-[#E7F3F0]/60 dark:bg-white/5"
                  >
                    <div className="hidden sm:flex flex-col items-start text-left max-w-[130px]">
                      <span className="text-[11px] font-bold text-[#1E282A] dark:text-slate-100 truncate w-full leading-tight">
                        {currentUser.name}
                      </span>
                      <span className="text-[9px] text-[#4B5B5E] dark:text-slate-400 truncate w-full leading-tight">
                        {currentUser.email}
                      </span>
                    </div>
                    <img
                      src={currentUser.photoURL}
                      alt={currentUser.name}
                      loading="lazy"
                      decoding="async"
                      className="w-7 h-7 rounded-full object-cover ring-2 ring-[#14B8A6]/40"
                    />
                    <ChevronDown className="w-3 h-3 text-[#4B5B5E] mr-1" />
                  </button>

                  {userDropdownOpen && (
                    <div
                      className="absolute right-0 mt-3 w-60 glass-dropdown rounded-3xl p-2.5 shadow-2xl z-50 animate-in fade-in slide-in-from-top-2 border border-[#D0E5E0] dark:border-white/10"
                      onMouseLeave={() => setUserDropdownOpen(false)}
                    >
                      <div className="px-3 py-2 border-b border-[#D0E5E0] dark:border-white/10 mb-1">
                        <div className="font-bold text-xs text-[#1E282A] dark:text-white truncate">
                          {currentUser.name}
                        </div>
                        <div className="text-[11px] text-[#4B5B5E] dark:text-slate-400 truncate">
                          {currentUser.email}
                        </div>
                      </div>

                      <Link
                        to="/account?tab=courses"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#1E282A] dark:text-slate-200 hover:bg-[#E7F3F0] dark:hover:bg-white/5"
                      >
                        <BookOpen className="w-4 h-4 text-[#0F4C45] dark:text-[#2DD4BF]" />
                        <span>My Enrolled Courses</span>
                      </Link>

                      <Link
                        to="/account?tab=orders"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#1E282A] dark:text-slate-200 hover:bg-[#E7F3F0] dark:hover:bg-white/5"
                      >
                        <ShoppingBag className="w-4 h-4 text-[#14B8A6]" />
                        <span>Orders &amp; Receipts</span>
                      </Link>

                      <Link
                        to="/account?tab=wishlist"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#1E282A] dark:text-slate-200 hover:bg-[#E7F3F0] dark:hover:bg-white/5"
                      >
                        <Heart className="w-4 h-4 text-rose-500" />
                        <span>Wishlist</span>
                      </Link>

                      <Link
                        to="/account?tab=profile"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#1E282A] dark:text-slate-200 hover:bg-[#E7F3F0] dark:hover:bg-white/5"
                      >
                        <UserIcon className="w-4 h-4 text-[#0F4C45] dark:text-[#2DD4BF]" />
                        <span>Student Profile</span>
                      </Link>

                      <Link
                        to="/instructor"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#0F4C45] dark:text-[#2DD4BF] hover:bg-[#E7F3F0] dark:hover:bg-white/5"
                      >
                        <Briefcase className="w-4 h-4 text-[#14B8A6]" />
                        <span>Instructor Studio</span>
                      </Link>

                      {currentRole === 'admin' && (
                        <Link
                          to="/admin"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-white bg-[#0F4C45] hover:bg-[#0B3B36] my-1 transition-colors"
                        >
                          <ShieldCheck className="w-4 h-4 text-[#2DD4BF]" />
                          <span>Admin Control Center</span>
                        </Link>
                      )}

                      <div className="pt-1 mt-1 border-t border-slate-200/80 dark:border-white/10">
                        <button
                          type="button"
                          onClick={async () => {
                            await logout();
                            setUserDropdownOpen(false);
                            navigate('/');
                          }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                        >
                          <LogOut className="w-4 h-4" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Mobile drawer (Tablet & Mobile Optimized): strictly Home -> Services -> Instructor -> About Us */}
          {mobileMenuOpen && (
            <div className="md:hidden pt-4 pb-3 border-t border-[#D0E5E0] dark:border-white/10 mt-3 flex flex-col gap-1.5 animate-in fade-in slide-in-from-top-2">
              {currentUser && (
                <div className="mx-2 mb-2 p-3 rounded-2xl bg-[#E7F3F0] dark:bg-[#0F4C45]/25 border border-[#D0E5E0] dark:border-[#14B8A6]/20 flex items-center gap-3">
                  <img
                    src={currentUser.photoURL}
                    alt={currentUser.name}
                    loading="lazy"
                    decoding="async"
                    className="w-9 h-9 rounded-full object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="font-bold text-xs text-[#1E282A] dark:text-white truncate">
                      {currentUser.name}
                    </div>
                    <div className="text-[11px] text-[#4B5B5E] dark:text-slate-400 truncate">
                      {currentUser.email}
                    </div>
                  </div>
                </div>
              )}

              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  to={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`px-4 py-2.5 rounded-2xl text-sm font-semibold flex items-center justify-between transition-colors ${
                    location.pathname === link.href
                      ? 'bg-[#0F4C45] text-white'
                      : 'text-[#1E282A] dark:text-slate-200 hover:bg-[#E7F3F0] dark:hover:bg-white/5'
                  }`}
                >
                  <span>{link.label}</span>
                  <ArrowRight className={`w-4 h-4 ${location.pathname === link.href ? 'text-[#2DD4BF]' : 'text-[#4B5B5E]'}`} />
                </Link>
              ))}

              <div className="pt-2 border-t border-[#D0E5E0] dark:border-white/10 flex items-center justify-between px-4 py-1.5">
                <span className="text-xs text-[#4B5B5E] dark:text-slate-400 font-medium">Display Theme</span>
                <button
                  type="button"
                  onClick={toggleDarkMode}
                  className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#E7F3F0] dark:bg-white/10 text-[#1E282A] dark:text-slate-200"
                >
                  {isDark ? 'Light Mode' : 'Dark Mode'}
                </button>
              </div>

              {!currentUser ? (
                <div className="pt-2 px-4">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setAuthModalOpen(true);
                    }}
                    className="w-full py-3 rounded-full text-xs font-extrabold bg-[#0F4C45] hover:bg-[#0B3B36] text-white shadow-md shadow-[#0F4C45]/25 flex items-center justify-center gap-2 transition-all"
                  >
                    <UserIcon className="w-4 h-4" />
                    <span>Login / Register</span>
                  </button>
                </div>
              ) : (
                <div className="pt-2 px-4 flex flex-col gap-2">
                  <Link
                    to="/account"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full py-2.5 rounded-full text-xs font-bold bg-[#E7F3F0] dark:bg-white/10 text-[#1E282A] dark:text-white flex items-center justify-center gap-2"
                  >
                    <span>Student Portal</span>
                  </Link>
                  <Link
                    to="/instructor"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full py-2.5 rounded-full text-xs font-bold border border-[#0F4C45]/30 text-[#0F4C45] dark:text-[#2DD4BF] flex items-center justify-center gap-2"
                  >
                    <Briefcase className="w-4 h-4" />
                    <span>Instructor Studio</span>
                  </Link>
                  {currentRole === 'admin' && (
                    <Link
                      to="/admin"
                      onClick={() => setMobileMenuOpen(false)}
                      className="w-full py-2.5 rounded-full text-xs font-bold bg-[#0F4C45] text-white flex items-center justify-center gap-2"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      <span>Admin Control Center</span>
                    </Link>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Customer & Authorized Admin Authentication Gateway Modal */}
      {authModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in">
          <div className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-200 dark:border-white/10 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
              <div className="flex items-center gap-2.5">
                <BrandLogo size="sm" />
                <span className="font-extrabold text-base text-slate-900 dark:text-white">
                  SkillSwap Account Gateway
                </span>
              </div>
              <button
                type="button"
                onClick={() => setAuthModalOpen(false)}
                aria-label="Close login modal"
                className="w-7 h-7 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex rounded-full bg-slate-100 dark:bg-white/5 p-1 text-xs font-bold mb-3">
              <button
                type="button"
                onClick={() => setAuthMode('signin')}
                className={`flex-1 py-1.5 rounded-full transition-all ${
                  authMode === 'signin'
                    ? 'bg-[#0F4C45] text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setAuthMode('signup')}
                className={`flex-1 py-1.5 rounded-full transition-all ${
                  authMode === 'signup'
                    ? 'bg-[#0F4C45] text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Create Account
              </button>
            </div>

            {/* Role Selector: Student vs Instructor */}
            <div className="mb-3 p-1 rounded-2xl bg-[#E7F3F0]/60 dark:bg-white/5 border border-[#0F4C45]/15 flex items-center gap-1 text-[11px] font-bold">
              <button
                type="button"
                onClick={() => setRoleTarget('student')}
                className={`flex-1 py-1.5 rounded-xl transition-all ${
                  roleTarget === 'student'
                    ? 'bg-white dark:bg-[#0F4C45] text-[#0F4C45] dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                Student / Learner
              </button>
              <button
                type="button"
                onClick={() => setRoleTarget('instructor')}
                className={`flex-1 py-1.5 rounded-xl transition-all ${
                  roleTarget === 'instructor'
                    ? 'bg-white dark:bg-[#0F4C45] text-[#0F4C45] dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                Instructor / Teacher
              </button>
            </div>

            {/* Google Authentication Gateway */}
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleGoogleSignIn}
              className="w-full py-2.5 rounded-full border border-slate-300 dark:border-white/10 hover:bg-[#E7F3F0]/40 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center justify-center gap-2 transition-colors shadow-sm disabled:opacity-60"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>Continue with Google</span>
            </button>

            <div className="flex items-center gap-2 text-[10px] text-slate-400 uppercase tracking-widest my-2">
              <div className="flex-1 h-px bg-slate-200 dark:bg-white/10" />
              <span>Or with email</span>
              <div className="flex-1 h-px bg-slate-200 dark:bg-white/10" />
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-2.5 text-xs">
              {authMode === 'signup' && (
                <div>
                  <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">Full Name</label>
                  <input
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    placeholder="Enter your full name"
                    required
                    className="w-full p-2.5 rounded-xl border bg-white dark:bg-black/50 border-slate-300 dark:border-white/10 focus:ring-2 focus:ring-[#0F4C45]/30 outline-none"
                  />
                </div>
              )}

              {authMode === 'signup' && roleTarget === 'instructor' && (
                <>
                  <div>
                    <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">
                      Skills & Subjects (comma separated)
                    </label>
                    <input
                      type="text"
                      value={skillsInput}
                      onChange={(e) => setSkillsInput(e.target.value)}
                      placeholder="e.g. React 19, TypeScript, Cloud DevOps, AI"
                      className="w-full p-2.5 rounded-xl border bg-white dark:bg-black/50 border-slate-300 dark:border-white/10 focus:ring-2 focus:ring-[#0F4C45]/30 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">
                      Teaching Experience / Bio
                    </label>
                    <textarea
                      rows={2}
                      value={bioInput}
                      onChange={(e) => setBioInput(e.target.value)}
                      placeholder="Tell us briefly about your teaching background..."
                      className="w-full p-2.5 rounded-xl border bg-white dark:bg-black/50 border-slate-300 dark:border-white/10 focus:ring-2 focus:ring-[#0F4C45]/30 outline-none"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">Email Address</label>
                <input
                  type="email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="you@example.com"
                  required
                  className="w-full p-2.5 rounded-xl border bg-white dark:bg-black/50 border-slate-300 dark:border-white/10 focus:ring-2 focus:ring-[#0F4C45]/30 outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">Password</label>
                <input
                  type="password"
                  value={passInput}
                  onChange={(e) => setPassInput(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full p-2.5 rounded-xl border bg-white dark:bg-black/50 border-slate-300 dark:border-white/10 focus:ring-2 focus:ring-[#0F4C45]/30 outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2.5 rounded-full text-xs font-bold bg-[#0F4C45] hover:bg-[#0b3833] disabled:opacity-60 text-white shadow-md transition-all mt-2"
              >
                {isSubmitting
                  ? 'Please wait...'
                  : authMode === 'signin'
                  ? `Sign In as ${roleTarget === 'instructor' ? 'Instructor' : 'Student'}`
                  : `Create ${roleTarget === 'instructor' ? 'Instructor' : 'Student'} Account`}
              </button>
            </form>

            <div className="pt-3 mt-3 border-t border-slate-200 dark:border-white/10 text-center">
              <Link
                to="/admin"
                onClick={() => setAuthModalOpen(false)}
                className="text-[11px] font-semibold text-[#0F4C45] dark:text-[#2DD4BF] hover:underline inline-flex items-center gap-1"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Authorized Platform Admin Login &rarr;</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
