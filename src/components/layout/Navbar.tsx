import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { isAuthorizedAdminEmail } from '../../utils/platformLogic';
import { AnimatedDotsMenuIcon } from '../ui/AnimatedDotsMenuIcon';
import {
  GraduationCap,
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
  Layers,
  ArrowRight,
  ShieldCheck,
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
    categories,
    logout,
    loginWithStudentCredentials,
    loginWithGoogle,
    loginAdminWithCredentials,
    showToast,
  } = useApp();

  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [emailInput, setEmailInput] = useState('');
  const [passInput, setPassInput] = useState('');
  const [nameInput, setNameInput] = useState('');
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
    setCategoriesOpen(false);
    setUserDropdownOpen(false);
  }, [location.pathname]);

  const navLinks = [
    { label: 'Home', href: '/' },
    { label: 'Masterclasses', href: '/courses' },
    { label: 'About', href: '/about' },
    { label: 'Contact', href: '/contact' },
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
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-violet-600 via-indigo-600 to-purple-500 flex items-center justify-center text-white shadow-md shadow-violet-500/25 group-hover:scale-105 transition-transform">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span className="text-lg sm:text-xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center">
                  Skill<span className="text-violet-600 dark:text-violet-400">Swap</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-violet-600 ml-0.5" />
                </span>
                <span className="text-[9px] uppercase tracking-widest text-slate-500 dark:text-slate-400 -mt-1 font-bold">
                  Next-Gen Academy
                </span>
              </div>
            </Link>

            {/* Desktop Nav Links */}
            <nav className="hidden md:flex items-center gap-1 lg:gap-2">
              {navLinks.map((link) => {
                const isActive = location.pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    to={link.href}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                      isActive
                        ? 'bg-violet-600/10 text-violet-700 dark:text-violet-300'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5'
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}

              {/* Categories Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setCategoriesOpen((prev) => !prev)}
                  className="flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 transition-all"
                >
                  <span>Disciplines</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      categoriesOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {categoriesOpen && (
                  <div
                    className="absolute left-0 mt-3 w-64 glass-dropdown rounded-3xl p-3 shadow-2xl z-50 animate-in fade-in slide-in-from-top-2 border border-slate-200 dark:border-white/10"
                    onMouseLeave={() => setCategoriesOpen(false)}
                  >
                    <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 px-3 py-1 uppercase tracking-wider">
                      Explore Tech & Design
                    </div>
                    {categories.map((cat) => (
                      <Link
                        key={cat.id}
                        to={`/courses?category=${cat.id}`}
                        onClick={() => setCategoriesOpen(false)}
                        className="flex items-center justify-between p-2.5 rounded-2xl hover:bg-violet-500/10 dark:hover:bg-violet-500/20 text-slate-700 dark:text-slate-200 hover:text-violet-700 dark:hover:text-violet-300 transition-colors group"
                      >
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-xl bg-violet-100 dark:bg-violet-950/60 text-violet-600 dark:text-violet-400 flex items-center justify-center text-xs">
                            <Layers className="w-4 h-4" />
                          </div>
                          <span className="text-xs font-semibold">{cat.name}</span>
                        </div>
                        <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500">
                          {cat.courseCount}
                        </span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </nav>

            {/* Right Action Bar */}
            <div className="flex items-center gap-1.5 sm:gap-3">
              {/* Currency Toggle */}
              <button
                type="button"
                onClick={toggleCurrency}
                className="hidden sm:inline-flex px-2.5 py-1 rounded-full text-xs font-semibold border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                title="Toggle Currency (PKR / USD)"
              >
                {currency}
              </button>

              {/* Working Dark / Light Mode Button */}
              <button
                type="button"
                onClick={toggleDarkMode}
                className="w-9 h-9 rounded-full flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors border border-transparent hover:border-slate-200 dark:hover:border-white/10"
                aria-label="Toggle dark and light mode"
                title={`Switch to ${isDark ? 'Light' : 'Dark'} Mode`}
              >
                {isDark ? (
                  <Sun className="w-4 h-4 text-amber-300 transition-transform hover:rotate-90 duration-300" />
                ) : (
                  <Moon className="w-4 h-4 text-slate-700 transition-transform hover:-rotate-12 duration-300" />
                )}
              </button>

              {/* Shopping Cart */}
              <Link
                to="/cart"
                className="relative w-9 h-9 rounded-full flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
                aria-label="Cart"
              >
                <ShoppingCart className="w-4 h-4" />
                {cart.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-violet-600 text-white text-[10px] font-bold flex items-center justify-center shadow-md">
                    {cart.length}
                  </span>
                )}
              </Link>

              {/* Authenticated Customer / Admin Badge Menu */}
              {currentUser ? (
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setUserDropdownOpen((prev) => !prev)}
                    aria-label="Open account menu"
                    className="flex items-center gap-2 p-1 pl-2 sm:pl-2.5 rounded-full border border-slate-200 dark:border-white/10 hover:border-violet-400 transition-all bg-slate-50 dark:bg-white/5"
                  >
                    <div className="hidden sm:flex flex-col items-start text-left max-w-[130px]">
                      <span className="text-[11px] font-bold text-slate-800 dark:text-slate-100 truncate w-full leading-tight">
                        {currentUser.name}
                      </span>
                      <span className="text-[9px] text-slate-500 dark:text-slate-400 truncate w-full leading-tight">
                        {currentUser.email}
                      </span>
                    </div>
                    <img
                      src={currentUser.photoURL}
                      alt={currentUser.name}
                      className="w-7 h-7 rounded-full object-cover ring-2 ring-violet-500/30"
                    />
                    <ChevronDown className="w-3 h-3 text-slate-400 mr-1" />
                  </button>

                  {userDropdownOpen && (
                    <div
                      className="absolute right-0 mt-3 w-60 glass-dropdown rounded-3xl p-2.5 shadow-2xl z-50 animate-in fade-in slide-in-from-top-2 border border-slate-200 dark:border-white/10"
                      onMouseLeave={() => setUserDropdownOpen(false)}
                    >
                      <div className="px-3 py-2 border-b border-slate-200/80 dark:border-white/10 mb-1">
                        <div className="font-bold text-xs text-slate-900 dark:text-white truncate">
                          {currentUser.name}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {currentUser.email}
                        </div>
                      </div>

                      <Link
                        to="/account?tab=courses"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5"
                      >
                        <BookOpen className="w-4 h-4 text-violet-500" />
                        <span>My Enrolled Courses</span>
                      </Link>

                      <Link
                        to="/account?tab=orders"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5"
                      >
                        <ShoppingBag className="w-4 h-4 text-emerald-500" />
                        <span>Orders & Receipts</span>
                      </Link>

                      <Link
                        to="/account?tab=wishlist"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5"
                      >
                        <Heart className="w-4 h-4 text-rose-500" />
                        <span>Wishlist</span>
                      </Link>

                      <Link
                        to="/account?tab=profile"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5"
                      >
                        <UserIcon className="w-4 h-4 text-sky-500" />
                        <span>Customer Profile</span>
                      </Link>

                      {currentRole === 'admin' && (
                        <Link
                          to="/admin"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-violet-700 dark:text-violet-300 bg-violet-500/10 hover:bg-violet-500/20 my-1 transition-colors"
                        >
                          <ShieldCheck className="w-4 h-4 text-violet-600" />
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
              ) : (
                <button
                  type="button"
                  onClick={() => setAuthModalOpen(true)}
                  className="px-4 py-2 rounded-full text-xs font-bold bg-violet-600 hover:bg-violet-700 text-white shadow-md hover:shadow-violet-600/30 transition-all duration-200"
                >
                  Login
                </button>
              )}

              {/* Animated dots menu trigger */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className="group md:hidden w-9 h-9 rounded-full flex items-center justify-center text-slate-700 dark:text-slate-200 hover:text-violet-600 dark:hover:text-violet-400 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
                aria-label="Toggle mobile menu"
                aria-expanded={mobileMenuOpen}
              >
                <AnimatedDotsMenuIcon isOpen={mobileMenuOpen} />
              </button>
            </div>
          </div>

          {/* Mobile drawer (Tablet & Mobile Optimized) */}
          {mobileMenuOpen && (
            <div className="md:hidden pt-4 pb-3 border-t border-slate-200/60 dark:border-white/10 mt-3 flex flex-col gap-1.5 animate-in fade-in slide-in-from-top-2">
              {currentUser && (
                <div className="mx-2 mb-2 p-3 rounded-2xl bg-violet-600/10 border border-violet-500/20 flex items-center gap-3">
                  <img
                    src={currentUser.photoURL}
                    alt={currentUser.name}
                    className="w-9 h-9 rounded-full object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="font-bold text-xs text-slate-900 dark:text-white truncate">
                      {currentUser.name}
                    </div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-400 truncate">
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
                  className="px-4 py-2.5 rounded-2xl text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5 flex items-center justify-between transition-colors"
                >
                  <span>{link.label}</span>
                  <ArrowRight className="w-4 h-4 text-slate-400" />
                </Link>
              ))}

              <div className="pt-2 border-t border-slate-200/60 dark:border-white/10 flex items-center justify-between px-4 py-1.5">
                <span className="text-xs text-slate-500 font-medium">Display Theme</span>
                <button
                  type="button"
                  onClick={toggleDarkMode}
                  className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-slate-100 dark:bg-white/10 text-slate-800 dark:text-slate-200"
                >
                  {isDark ? 'Light Mode' : 'Dark Mode'}
                </button>
              </div>

              <div className="flex items-center justify-between px-4 py-1.5">
                <span className="text-xs text-slate-500 font-medium">Currency</span>
                <button
                  type="button"
                  onClick={toggleCurrency}
                  className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-slate-100 dark:bg-white/10 text-slate-800 dark:text-slate-200"
                >
                  {currency}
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
                    className="w-full py-2.5 rounded-full text-xs font-bold bg-violet-600 hover:bg-violet-700 text-white shadow-md shadow-violet-600/30 flex items-center justify-center gap-2 transition-all"
                  >
                    <span>Login / Sign In</span>
                  </button>
                </div>
              ) : (
                <div className="pt-2 px-4 flex flex-col gap-2">
                  <Link
                    to="/account"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full py-2.5 rounded-full text-xs font-bold bg-slate-100 dark:bg-white/10 text-slate-900 dark:text-white flex items-center justify-center gap-2"
                  >
                    <span>Customer Portal</span>
                  </Link>
                  {currentRole === 'admin' && (
                    <Link
                      to="/admin"
                      onClick={() => setMobileMenuOpen(false)}
                      className="w-full py-2.5 rounded-full text-xs font-bold bg-violet-600 text-white flex items-center justify-center gap-2"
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
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-violet-600 text-white flex items-center justify-center">
                  <GraduationCap className="w-4 h-4" />
                </div>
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

            <div className="flex rounded-full bg-slate-100 dark:bg-white/5 p-1 text-xs font-bold">
              <button
                type="button"
                onClick={() => setAuthMode('signin')}
                className={`flex-1 py-1.5 rounded-full transition-all ${
                  authMode === 'signin'
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-500'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setAuthMode('signup')}
                className={`flex-1 py-1.5 rounded-full transition-all ${
                  authMode === 'signup'
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-500'
                }`}
              >
                Create Account
              </button>
            </div>

            {/* Google Authentication Gateway */}
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleGoogleSignIn}
              className="w-full py-2.5 rounded-full border border-slate-300 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/5 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center justify-center gap-2 transition-colors shadow-sm disabled:opacity-60"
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

            <form onSubmit={handleAuthSubmit} className="space-y-3 text-xs">
              {authMode === 'signup' && (
                <div>
                  <label className="block text-slate-500 font-bold mb-1">Full Name</label>
                  <input
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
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
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="you@example.com"
                  required
                  className="w-full p-2.5 rounded-xl border bg-white dark:bg-black/50 border-slate-300 dark:border-white/10"
                />
              </div>

              <div>
                <label className="block text-slate-500 font-bold mb-1">Password</label>
                <input
                  type="password"
                  value={passInput}
                  onChange={(e) => setPassInput(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full p-2.5 rounded-xl border bg-white dark:bg-black/50 border-slate-300 dark:border-white/10"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 rounded-full text-xs font-bold bg-violet-600 hover:bg-violet-700 disabled:opacity-60 text-white shadow-md transition-all mt-2"
              >
                {isSubmitting
                  ? 'Please wait...'
                  : authMode === 'signin'
                  ? 'Sign In to SkillSwap'
                  : 'Create Free Account'}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
