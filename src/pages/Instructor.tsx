import React, { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { getInstructorOfferings } from '../utils/platformLogic';
import { Instructor as InstructorProfile } from '../types';
import {
  GraduationCap,
  BookOpen,
  Calendar,
  DollarSign,
  Clock,
  CheckCircle2,
  AlertCircle,
  PlusCircle,
  FileText,
  UserCheck,
  Send,
  ArrowRight,
  ShieldCheck,
  Percent,
  Wallet,
  Building,
  Search,
  Star,
  Users,
  ShoppingCart,
  Check,
  ArrowLeft,
  MessageCircle,
  Briefcase,
} from 'lucide-react';

export const Instructor: React.FC = () => {
  const {
    currentUser,
    currentRole,
    loginAsInstructor,
    updateUserProfile,
    proposals,
    submitProposal,
    deleteProposal,
    calculateSplit,
    revenueSharePercent,
    formatPrice,
    courses,
    workshops,
    instructors,
    cart,
    addToCart,
    isEnrolled,
    registerForWorkshop,
    siteSettings,
    showToast,
  } = useApp();

  const [searchParams, setSearchParams] = useSearchParams();
  const isInstructor = currentRole === 'instructor' || currentRole === 'admin';

  // Top-level view mode: Approved Public Directory (default for visitors & students) vs Instructor Portal/Studio
  const [pageView, setPageView] = useState<'directory' | 'studio'>(() => {
    const viewParam = searchParams.get('view');
    const idParam = searchParams.get('id');
    if (idParam || viewParam === 'directory') return 'directory';
    if (viewParam === 'studio') return 'studio';
    return currentRole === 'instructor' ? 'studio' : 'directory';
  });

  // Update default view cleanly if user logs in directly as instructor on studio without explicit id selection
  useEffect(() => {
    const viewParam = searchParams.get('view');
    const idParam = searchParams.get('id');
    if (idParam || viewParam === 'directory') {
      setPageView('directory');
    } else if (viewParam === 'studio') {
      setPageView('studio');
    }
  }, [searchParams]);

  // Public Approved Instructors Directory state (available without login!)
  const [instructorSearch, setInstructorSearch] = useState('');
  const [skillFilter, setSkillFilter] = useState('All');
  const [selectedInstructorId, setSelectedInstructorId] = useState<string | null>(
    () => searchParams.get('id') || null
  );
  const [registeredWorkshopIds, setRegisteredWorkshopIds] = useState<string[]>([]);

  useEffect(() => {
    const urlId = searchParams.get('id');
    if (urlId) {
      setSelectedInstructorId(urlId);
    }
  }, [searchParams]);

  const approvedInstructors = useMemo(
    () => instructors.filter((inst) => inst.approved !== false),
    [instructors]
  );

  // Build top skill/subject filter chips
  const filterCategories = useMemo(() => {
    const counts = new Map<string, number>();
    approvedInstructors.forEach((inst) => {
      (inst.teachingSubjects || inst.skills || []).forEach((tag) => {
        const clean = tag.trim();
        if (clean) counts.set(clean, (counts.get(clean) || 0) + 1);
      });
    });
    const sortedTags = Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([tag]) => tag);
    return ['All', ...sortedTags];
  }, [approvedInstructors]);

  const filteredInstructors = useMemo(() => {
    const q = instructorSearch.trim().toLowerCase();
    return approvedInstructors.filter((inst) => {
      const matchesFilter =
        skillFilter === 'All' ||
        (inst.teachingSubjects || []).some((s) => s.toLowerCase() === skillFilter.toLowerCase()) ||
        (inst.skills || []).some((s) => s.toLowerCase() === skillFilter.toLowerCase());

      if (!matchesFilter) return false;
      if (!q) return true;

      return (
        inst.name.toLowerCase().includes(q) ||
        inst.title.toLowerCase().includes(q) ||
        inst.bio.toLowerCase().includes(q) ||
        (inst.skills || []).some((s) => s.toLowerCase().includes(q)) ||
        (inst.teachingSubjects || []).some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [approvedInstructors, instructorSearch, skillFilter]);

  const selectedInstructor: InstructorProfile | null = useMemo(
    () =>
      approvedInstructors.find(
        (i) => i.id === selectedInstructorId || (i.uid && i.uid === selectedInstructorId)
      ) || null,
    [approvedInstructors, selectedInstructorId]
  );

  const selectedOfferings = useMemo(() => {
    if (!selectedInstructor) return { courses: [], workshops: [] };
    return getInstructorOfferings(selectedInstructor, courses, workshops);
  }, [selectedInstructor, courses, workshops]);

  const handleSelectInstructor = (inst: InstructorProfile) => {
    setSelectedInstructorId(inst.id);
    setSearchParams({ id: inst.id });
    setPageView('directory');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleClearInstructorSelection = () => {
    setSelectedInstructorId(null);
    setSearchParams({});
  };

  const handleWorkshopRegisterClick = async (wsId: string) => {
    const target = workshops.find((w) => w.id === wsId);
    if (!target) return;
    if (!currentUser) {
      showToast('Please sign in or create a free student account to reserve your workshop seat.', 'info');
      return;
    }
    const res = await registerForWorkshop(target);
    if (res.success) {
      setRegisteredWorkshopIds((prev) => (prev.includes(wsId) ? prev : [...prev, wsId]));
    }
  };

  // Authentication State for non-logged in or non-instructor visitors
  const [authMode, setAuthMode] = useState<'signin' | 'register'>('signin');
  const [authEmail, setAuthEmail] = useState('');
  const [authPass, setAuthPass] = useState('');
  const [authName, setAuthName] = useState('');
  const [authSkills, setAuthSkills] = useState('React, TypeScript, Cloud Architecture');
  const [authExp, setAuthExp] = useState(3);
  const [authSubjects, setAuthSubjects] = useState('Full-Stack Web, DevOps');
  const [authBio, setAuthBio] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // Active Tab for Instructor Dashboard
  const [activeTab, setActiveTab] = useState<'overview' | 'propose' | 'submissions' | 'earnings'>('propose');

  // Proposal Submission Form
  const [proposalType, setProposalType] = useState<'course' | 'workshop'>('course');
  const [proposalTitle, setProposalTitle] = useState('');
  const [proposalDesc, setProposalDesc] = useState('');
  const [targetAudience, setTargetAudience] = useState('');
  const [proposedPrice, setProposedPrice] = useState<number>(6500);
  const [outcomesInput, setOutcomesInput] = useState('');
  const [scheduleProposal, setScheduleProposal] = useState('Weekend live sessions or 4-week structured curriculum');
  const [submittingProposal, setSubmittingProposal] = useState(false);

  // Profile Edit State
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editSkills, setEditSkills] = useState(currentUser?.skills?.join(', ') || '');
  const [editSubjects, setEditSubjects] = useState(currentUser?.teachingSubjects?.join(', ') || '');
  const [editBio, setEditBio] = useState(currentUser?.instructorBio || currentUser?.bio || '');
  const [editExp, setEditExp] = useState(currentUser?.experienceYears || 2);

  useEffect(() => {
    if (currentUser) {
      setEditSkills(currentUser.skills?.join(', ') || '');
      setEditSubjects(currentUser.teachingSubjects?.join(', ') || '');
      setEditBio(currentUser.instructorBio || currentUser.bio || '');
      setEditExp(currentUser.experienceYears || 2);
    }
  }, [currentUser]);

  // Revenue calculation for currently proposed price
  const split = calculateSplit(proposedPrice);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authEmail.trim() || !authPass.trim()) {
      showToast('Please provide your email and password.', 'error');
      return;
    }
    setAuthLoading(true);
    try {
      const skillsArray = authSkills.split(',').map((s) => s.trim()).filter(Boolean);
      const subjectsArray = authSubjects.split(',').map((s) => s.trim()).filter(Boolean);

      const res = await loginAsInstructor(
        authEmail,
        authPass,
        authName,
        {
          skills: skillsArray,
          teachingSubjects: subjectsArray,
          experienceYears: Number(authExp) || 1,
          instructorBio: authBio.trim(),
        },
        authMode === 'register'
      );
      if (res.success) {
        setAuthEmail('');
        setAuthPass('');
        setAuthName('');
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleUpgradeToInstructor = async () => {
    if (!currentUser) return;
    try {
      await updateUserProfile({
        role: 'instructor',
        skills: ['Software Engineering', 'System Design'],
        experienceYears: 2,
      });
      showToast('You are now in the Instructor Studio! Submit your profile for admin approval.', 'success');
    } catch {
      showToast('Upgrade failed. Please try again.', 'error');
    }
  };

  const handleProposalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!proposalTitle.trim() || !proposalDesc.trim()) {
      showToast('Please provide an offering title and detailed description.', 'error');
      return;
    }

    setSubmittingProposal(true);
    try {
      const outcomes = outcomesInput
        .split('\n')
        .map((o) => o.trim())
        .filter(Boolean);

      const res = await submitProposal({
        type: proposalType,
        title: proposalTitle.trim(),
        description: proposalDesc.trim(),
        targetAudience: targetAudience.trim() || 'Learners of all levels eager to build real projects.',
        proposedPrice: Math.max(0, Number(proposedPrice) || 0),
        learningOutcomes: outcomes.length > 0 ? outcomes : ['Practical portfolio deliverables', 'Industry best practices'],
        scheduleProposal: scheduleProposal.trim(),
      });

      if (res.success) {
        setProposalTitle('');
        setProposalDesc('');
        setTargetAudience('');
        setOutcomesInput('');
        setActiveTab('submissions');
      }
    } finally {
      setSubmittingProposal(false);
    }
  };

  const handleSaveProfile = async () => {
    if (!currentUser) return;
    const skillsArray = editSkills.split(',').map((s) => s.trim()).filter(Boolean);
    const subjectsArray = editSubjects.split(',').map((s) => s.trim()).filter(Boolean);
    await updateUserProfile({
      skills: skillsArray,
      teachingSubjects: subjectsArray,
      instructorBio: editBio.trim(),
      experienceYears: Number(editExp) || 1,
    });
    setIsEditingProfile(false);
  };

  // Instructor's own proposals
  const myProposals = currentUser
    ? proposals.filter((p) => p.instructorId === currentUser.uid || currentRole === 'admin')
    : [];

  // Instructor's live published courses or workshops
  const myLiveCourses = currentUser
    ? courses.filter((c) => c.instructorId === currentUser.uid)
    : [];

  const myLiveWorkshops = currentUser
    ? workshops.filter((w) => w.instructorId === currentUser.uid)
    : [];

  const cleanWhatsapp = (siteSettings.whatsappNumber || '').replace(/[^0-9]/g, '');

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1E282A] dark:bg-[#0D1514] dark:text-[#E7F3F0] transition-colors py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Top Header & Mode Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 border-b border-[#0F4C45]/15 pb-6">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#E7F3F0] dark:bg-[#0F4C45]/40 text-[#0F4C45] dark:text-[#2DD4BF] text-xs font-bold border border-[#0F4C45]/15">
              <GraduationCap className="w-3.5 h-3.5 text-[#14B8A6]" />
              <span>SkillSwap Verified Faculty &amp; Instructor Portal</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0F4C45] dark:text-[#FAF8F5]">
              {pageView === 'directory'
                ? 'Approved Instructors Directory'
                : 'Instructor Studio & Portal'}
            </h1>
            <p className="text-xs sm:text-sm text-[#1E282A]/75 dark:text-[#E7F3F0]/75 max-w-2xl">
              {pageView === 'directory'
                ? 'Browse verified, admin-approved SkillSwap instructors without logging in. Select any mentor to view their courses, live workshops, and enroll directly.'
                : 'Share your engineering or design expertise. Propose masterclasses and intensive workshops, track review status, and manage transparent revenue splits.'}
            </p>
          </div>

          {/* Primary Navigation Switch between Public Directory & Instructor Portal */}
          <div className="flex flex-wrap items-center gap-2 bg-white dark:bg-[#121B1A] p-1.5 rounded-2xl border border-[#0F4C45]/15 shadow-sm self-start lg:self-auto">
            <button
              type="button"
              onClick={() => {
                setPageView('directory');
                setSearchParams(selectedInstructorId ? { id: selectedInstructorId } : {});
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                pageView === 'directory'
                  ? 'bg-[#0F4C45] text-white shadow-sm'
                  : 'text-[#0F4C45] dark:text-[#E7F3F0] hover:bg-[#E7F3F0] dark:hover:bg-white/5'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Approved Instructors ({approvedInstructors.length})</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setPageView('studio');
                setSearchParams({ view: 'studio' });
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                pageView === 'studio'
                  ? 'bg-[#0F4C45] text-white shadow-sm'
                  : 'text-[#0F4C45] dark:text-[#E7F3F0] hover:bg-[#E7F3F0] dark:hover:bg-white/5'
              }`}
            >
              <GraduationCap className="w-4 h-4" />
              <span>{isInstructor ? 'My Instructor Studio' : 'Teach / Instructor Login'}</span>
            </button>
          </div>
        </div>

        {/* ===================================================================== */}
        {/* VIEW 1: PUBLIC APPROVED INSTRUCTORS DIRECTORY (NO LOGIN REQUIRED)     */}
        {/* ===================================================================== */}
        {pageView === 'directory' && (
          <div className="space-y-8">
            {/* SELECTED INSTRUCTOR INTERACTIVE WORKSPACE */}
            {selectedInstructor && (
              <section
                aria-label={`Selected instructor ${selectedInstructor.name}`}
                className="rounded-3xl bg-white dark:bg-[#121B1A] border-2 border-[#0F4C45]/25 shadow-xl overflow-hidden animate-in fade-in duration-300"
              >
                {/* Top Action Bar */}
                <div className="bg-[#0F4C45] text-white px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs font-bold">
                    <CheckCircle2 className="w-4 h-4 text-[#14B8A6]" />
                    <span>Selected Instructor Workspace • Verified &amp; Approved Mentor</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleClearInstructorSelection}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-white/15 hover:bg-white/25 text-white transition-colors"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back to All Instructors</span>
                  </button>
                </div>

                <div className="p-6 sm:p-8 space-y-8">
                  {/* Profile Overview */}
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 pb-6 border-b border-slate-200/80 dark:border-white/10">
                    <div className="flex flex-col sm:flex-row items-start gap-5">
                      <img
                        src={selectedInstructor.avatar}
                        alt={selectedInstructor.name}
                        className="w-24 h-24 rounded-3xl object-cover ring-4 ring-[#E7F3F0] dark:ring-[#0F4C45]/40 shrink-0"
                      />
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-2xl sm:text-3xl font-black text-[#0F4C45] dark:text-[#FAF8F5]">
                            {selectedInstructor.name}
                          </h2>
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#E7F3F0] text-[#0F4C45] border border-[#0F4C45]/20">
                            <ShieldCheck className="w-3.5 h-3.5 text-[#14B8A6]" />
                            <span>Approved Faculty</span>
                          </span>
                        </div>
                        <p className="text-sm font-bold text-[#14B8A6]">{selectedInstructor.title}</p>
                        <p className="text-xs sm:text-sm text-[#1E282A]/80 dark:text-[#E7F3F0]/80 max-w-2xl leading-relaxed">
                          {selectedInstructor.bio}
                        </p>

                        {/* Skills & Subjects */}
                        <div className="flex flex-wrap gap-2 pt-2">
                          {(selectedInstructor.skills || []).map((sk, idx) => (
                            <span
                              key={idx}
                              className="px-3 py-1 rounded-xl bg-[#E7F3F0] dark:bg-white/5 text-[#0F4C45] dark:text-[#2DD4BF] text-xs font-bold border border-[#0F4C45]/10"
                            >
                              {sk}
                            </span>
                          ))}
                          {(selectedInstructor.teachingSubjects || []).map((sub, idx) => (
                            <span
                              key={`sub-${idx}`}
                              className="px-3 py-1 rounded-xl bg-[#FAF8F5] dark:bg-black/30 text-[#1E282A] dark:text-slate-300 text-xs font-semibold border border-slate-200 dark:border-white/10"
                            >
                              Teaches: {sub}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Instructor Quick Stats */}
                    <div className="grid grid-cols-3 md:grid-cols-1 gap-3 shrink-0 md:w-48">
                      <div className="p-3 rounded-2xl bg-[#E7F3F0]/70 dark:bg-white/5 border border-[#0F4C45]/10">
                        <div className="text-[10px] font-bold uppercase text-slate-500">Experience</div>
                        <div className="text-base font-black text-[#0F4C45] dark:text-[#FAF8F5] flex items-center gap-1.5">
                          <Briefcase className="w-4 h-4 text-[#14B8A6]" />
                          <span>{selectedInstructor.experienceYears || 3}+ Years</span>
                        </div>
                      </div>
                      <div className="p-3 rounded-2xl bg-[#E7F3F0]/70 dark:bg-white/5 border border-[#0F4C45]/10">
                        <div className="text-[10px] font-bold uppercase text-slate-500">Rating</div>
                        <div className="text-base font-black text-[#0F4C45] dark:text-[#FAF8F5] flex items-center gap-1">
                          <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                          <span>{selectedInstructor.rating.toFixed(1)}</span>
                        </div>
                      </div>
                      <div className="p-3 rounded-2xl bg-[#E7F3F0]/70 dark:bg-white/5 border border-[#0F4C45]/10">
                        <div className="text-[10px] font-bold uppercase text-slate-500">Offerings</div>
                        <div className="text-base font-black text-[#0F4C45] dark:text-[#FAF8F5]">
                          {selectedOfferings.courses.length} Courses • {selectedOfferings.workshops.length} Workshops
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* OFFERINGS FROM SELECTED INSTRUCTOR */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Courses Column */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-extrabold text-[#0F4C45] dark:text-[#FAF8F5] flex items-center gap-2">
                          <BookOpen className="w-5 h-5 text-[#14B8A6]" />
                          <span>Courses by {selectedInstructor.name} ({selectedOfferings.courses.length})</span>
                        </h3>
                        <Link
                          to="/services"
                          className="text-xs font-bold text-[#0F4C45] dark:text-[#2DD4BF] hover:underline"
                        >
                          All Services
                        </Link>
                      </div>

                      {selectedOfferings.courses.length === 0 ? (
                        <div className="p-6 rounded-2xl bg-[#FAF8F5] dark:bg-black/25 border border-dashed border-[#0F4C45]/20 text-xs text-slate-600 dark:text-slate-400 space-y-2">
                          <div className="font-bold text-[#0F4C45] dark:text-[#FAF8F5]">
                            Curriculum &amp; Upcoming Batches
                          </div>
                          <p>
                            {selectedInstructor.name} specializes in{' '}
                            <span className="font-semibold">
                              {(selectedInstructor.teachingSubjects || selectedInstructor.skills || ['Tech Mentorship']).join(', ')}
                            </span>
                            . Their upcoming course modules are currently being prepared for publication, or you can request guided mentorship directly below.
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {selectedOfferings.courses.map((course) => {
                            const effectivePrice = course.discountPrice || course.price;
                            const inCart = cart.some((item) => item.courseId === course.id);
                            const enrolled = isEnrolled(course.id);

                            return (
                              <div
                                key={course.id}
                                className="p-4 rounded-2xl bg-[#FAF8F5] dark:bg-black/25 border border-slate-200 dark:border-white/10 flex flex-col sm:flex-row gap-4 justify-between"
                              >
                                <div className="flex gap-3 min-w-0">
                                  <img
                                    src={course.thumbnail}
                                    alt={course.title}
                                    className="w-20 h-20 rounded-xl object-cover shrink-0"
                                  />
                                  <div className="space-y-1 min-w-0">
                                    <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold text-[#14B8A6] uppercase">
                                      <span>{course.level}</span>
                                      <span>•</span>
                                      <span>{course.durationHours} Hours</span>
                                    </div>
                                    <h4 className="font-extrabold text-sm text-[#0F4C45] dark:text-[#FAF8F5] line-clamp-1">
                                      {course.title}
                                    </h4>
                                    <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                                      {course.shortDescription}
                                    </p>
                                    <div className="font-black text-sm text-[#0F4C45] dark:text-[#2DD4BF] pt-0.5">
                                      {formatPrice(effectivePrice)}
                                    </div>
                                  </div>
                                </div>

                                <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                                  <Link
                                    to={`/course/${course.slug}`}
                                    className="px-3 py-1.5 rounded-full text-xs font-bold bg-[#E7F3F0] text-[#0F4C45] hover:bg-[#d7eae5] transition-colors"
                                  >
                                    View Details
                                  </Link>

                                  {enrolled ? (
                                    <Link
                                      to={`/learn/${course.slug}`}
                                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white"
                                    >
                                      <CheckCircle2 className="w-3.5 h-3.5" />
                                      <span>Start Learning</span>
                                    </Link>
                                  ) : inCart ? (
                                    <Link
                                      to="/cart"
                                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-[#0F4C45] text-white"
                                    >
                                      <Check className="w-3.5 h-3.5" />
                                      <span>Go to Cart</span>
                                    </Link>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => addToCart(course)}
                                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-[#0F4C45] hover:bg-[#0A3732] text-white transition-all"
                                    >
                                      <ShoppingCart className="w-3.5 h-3.5" />
                                      <span>Enroll / Add to Cart</span>
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Workshops Column */}
                    <div className="space-y-4">
                      <h3 className="text-lg font-extrabold text-[#0F4C45] dark:text-[#FAF8F5] flex items-center gap-2">
                        <Calendar className="w-5 h-5 text-[#14B8A6]" />
                        <span>Live Workshops ({selectedOfferings.workshops.length})</span>
                      </h3>

                      {selectedOfferings.workshops.length === 0 ? (
                        <div className="p-6 rounded-2xl bg-[#FAF8F5] dark:bg-black/25 border border-dashed border-[#0F4C45]/20 text-xs text-slate-600 dark:text-slate-400 space-y-2">
                          <div className="font-bold text-[#0F4C45] dark:text-[#FAF8F5]">
                            No Scheduled Workshops Right Now
                          </div>
                          <p>
                            Check the Services page for upcoming multi-faculty live sessions, or inquire with Student Admissions for private cohorts with {selectedInstructor.name}.
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {selectedOfferings.workshops.map((ws) => {
                            const isRegistered = registeredWorkshopIds.includes(ws.id);
                            return (
                              <div
                                key={ws.id}
                                className="p-4 rounded-2xl bg-[#FAF8F5] dark:bg-black/25 border border-slate-200 dark:border-white/10 space-y-2.5"
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-[#E7F3F0] text-[#0F4C45]">
                                    {ws.format || 'Live Online'}
                                  </span>
                                  <span className="font-black text-sm text-[#0F4C45] dark:text-[#2DD4BF]">
                                    {ws.price ? formatPrice(ws.price) : 'Free Workshop'}
                                  </span>
                                </div>
                                <h4 className="font-extrabold text-sm text-[#0F4C45] dark:text-[#FAF8F5]">
                                  {ws.title}
                                </h4>
                                <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                                  {ws.description}
                                </p>
                                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-slate-500">
                                  <span>{ws.schedule || 'Schedule TBA'}</span>
                                  {isRegistered ? (
                                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full font-bold bg-emerald-100 text-emerald-800">
                                      <CheckCircle2 className="w-3.5 h-3.5" />
                                      <span>Seat Reserved</span>
                                    </span>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => handleWorkshopRegisterClick(ws.id)}
                                      className="px-4 py-1.5 rounded-full text-xs font-bold bg-[#0F4C45] hover:bg-[#0A3732] text-white transition-all"
                                    >
                                      Register Seat
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Next-Step Student Action Strip */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-[#E7F3F0]/80 dark:bg-[#0F4C45]/25 border border-[#0F4C45]/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="text-xs space-y-0.5">
                      <div className="font-extrabold text-[#0F4C45] dark:text-[#FAF8F5]">
                        Ready to continue your learning journey with {selectedInstructor.name}?
                      </div>
                      <p className="text-[#1E282A]/75 dark:text-[#E7F3F0]/75">
                        Enroll directly via Cart &amp; 1-Link Bank Transfer, check your student dashboard, or message our team for mentorship scheduling.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {cart.length > 0 && (
                        <Link
                          to="/cart"
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-[#0F4C45] text-white hover:bg-[#0A3732]"
                        >
                          <ShoppingCart className="w-3.5 h-3.5" />
                          <span>Checkout ({cart.length})</span>
                        </Link>
                      )}
                      <Link
                        to="/account"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-white dark:bg-[#121B1A] text-[#0F4C45] dark:text-[#E7F3F0] border border-[#0F4C45]/20 hover:bg-[#FAF8F5]"
                      >
                        <UserCheck className="w-3.5 h-3.5 text-[#14B8A6]" />
                        <span>{currentUser ? 'Student Portal' : 'Student Login / Sign Up'}</span>
                      </Link>
                      {cleanWhatsapp && (
                        <a
                          href={`https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(
                            `Hi SkillSwap! I selected Instructor ${selectedInstructor.name} and would like to continue enrollment/mentorship.`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-[#14B8A6] text-white hover:bg-[#0D9488]"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>Inquire via WhatsApp</span>
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* SEARCH & SKILL FILTER BAR */}
            <div className="p-5 rounded-3xl bg-white dark:bg-[#121B1A] border border-slate-200 dark:border-white/10 shadow-sm space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="relative flex-1 max-w-lg">
                  <label htmlFor="instructor-directory-search" className="sr-only">
                    Search approved instructors by name, skill, or teaching topic
                  </label>
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="instructor-directory-search"
                    type="text"
                    value={instructorSearch}
                    onChange={(e) => setInstructorSearch(e.target.value)}
                    placeholder="Search approved instructors by name, skill, or course topic..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-full text-xs sm:text-sm bg-[#FAF8F5] dark:bg-black/30 border border-slate-200 dark:border-white/10 focus:ring-2 focus:ring-[#0F4C45] outline-none"
                  />
                </div>

                <div className="text-xs font-bold text-[#0F4C45] dark:text-[#2DD4BF]">
                  Showing {filteredInstructors.length} of {approvedInstructors.length} Approved Instructors
                </div>
              </div>

              {filterCategories.length > 1 && (
                <div className="flex flex-wrap items-center gap-2">
                  {filterCategories.map((topic) => (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => setSkillFilter(topic)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all ${
                        skillFilter === topic
                          ? 'bg-[#0F4C45] text-white border-[#0F4C45]'
                          : 'bg-[#E7F3F0]/60 dark:bg-white/5 text-[#0F4C45] dark:text-[#E7F3F0] border-[#0F4C45]/10 hover:border-[#0F4C45]/40'
                      }`}
                    >
                      {topic}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* APPROVED INSTRUCTORS GRID */}
            {filteredInstructors.length === 0 ? (
              <div className="p-12 text-center rounded-3xl bg-white dark:bg-[#121B1A] border border-dashed border-[#0F4C45]/25 space-y-3">
                <Users className="w-10 h-10 text-[#0F4C45] mx-auto opacity-50" />
                <h2 className="text-lg font-extrabold text-[#0F4C45] dark:text-[#FAF8F5]">
                  No Approved Instructors Match Your Filter
                </h2>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Try clearing your search terms or switching topic filters to browse all verified mentors.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setInstructorSearch('');
                    setSkillFilter('All');
                  }}
                  className="px-5 py-2.5 rounded-full text-xs font-bold bg-[#0F4C45] text-white hover:bg-[#0A3732]"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredInstructors.map((inst) => {
                  const instOfferings = getInstructorOfferings(inst, courses, workshops);
                  const isSelected =
                    selectedInstructor?.id === inst.id ||
                    (selectedInstructor?.uid && selectedInstructor.uid === inst.uid);

                  return (
                    <article
                      key={inst.id}
                      className={`rounded-3xl p-6 bg-white dark:bg-[#121B1A] border transition-all flex flex-col justify-between gap-5 shadow-sm hover:shadow-md ${
                        isSelected
                          ? 'border-2 border-[#0F4C45] ring-4 ring-[#0F4C45]/10'
                          : 'border-slate-200 dark:border-white/10 hover:border-[#0F4C45]/40'
                      }`}
                    >
                      <div className="space-y-4">
                        <div className="flex items-start gap-4">
                          <img
                            src={inst.avatar}
                            alt={inst.name}
                            className="w-16 h-16 rounded-2xl object-cover ring-2 ring-[#E7F3F0] shrink-0"
                          />
                          <div className="min-w-0 space-y-1">
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-[#E7F3F0] text-[#0F4C45] border border-[#0F4C45]/15">
                              <CheckCircle2 className="w-3 h-3 text-[#14B8A6]" />
                              <span>Approved Instructor</span>
                            </span>
                            <h2 className="text-lg font-black text-[#0F4C45] dark:text-[#FAF8F5] truncate">
                              {inst.name}
                            </h2>
                            <p className="text-xs font-bold text-[#14B8A6] line-clamp-1">
                              {inst.title}
                            </p>
                          </div>
                        </div>

                        <p className="text-xs text-[#1E282A]/75 dark:text-[#E7F3F0]/75 line-clamp-3 leading-relaxed">
                          {inst.bio}
                        </p>

                        {/* Skills */}
                        {inst.skills && inst.skills.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {inst.skills.slice(0, 4).map((skill, idx) => (
                              <span
                                key={idx}
                                className="px-2.5 py-0.5 rounded-lg bg-[#FAF8F5] dark:bg-white/5 border border-slate-200 dark:border-white/10 text-[11px] font-semibold text-[#0F4C45] dark:text-[#E7F3F0]"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-white/10">
                        <div className="flex items-center justify-between text-[11px] font-bold text-slate-500">
                          <span className="flex items-center gap-1 text-[#0F4C45] dark:text-[#2DD4BF]">
                            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                            <span>{inst.rating.toFixed(1)}</span>
                            <span className="text-slate-400 font-normal">
                              • {inst.experienceYears || 3}+ yrs
                            </span>
                          </span>
                          <span>
                            {instOfferings.courses.length} Courses • {instOfferings.workshops.length} Workshops
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleSelectInstructor(inst)}
                          className={`w-full py-2.5 px-4 rounded-full text-xs font-extrabold flex items-center justify-center gap-2 transition-all ${
                            isSelected
                              ? 'bg-[#14B8A6] text-white'
                              : 'bg-[#0F4C45] hover:bg-[#0A3732] text-white shadow-sm'
                          }`}
                        >
                          <span>
                            {isSelected
                              ? 'Selected — Viewing Offerings'
                              : `Select ${inst.name.split(' ')[0]} & View Offerings`}
                          </span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* Teach on SkillSwap Banner */}
            <div className="p-6 sm:p-8 rounded-3xl bg-[#0F4C45] text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-5 shadow-lg">
              <div className="space-y-1.5 max-w-2xl">
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#2DD4BF]">
                  Join the Faculty
                </div>
                <h2 className="text-xl sm:text-2xl font-black">
                  Are You an Industry Practitioner Ready to Teach?
                </h2>
                <p className="text-xs sm:text-sm text-[#E7F3F0]/85 leading-relaxed">
                  Register as an instructor and keep 85% to 90% of course revenue. Once an administrator approves your instructor profile, your mentor card appears publicly here for all learners.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setPageView('studio');
                  setSearchParams({ view: 'studio' });
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="px-6 py-3 rounded-full text-xs font-extrabold bg-[#FAF8F5] text-[#0F4C45] hover:bg-[#E7F3F0] shrink-0 transition-all shadow-md"
              >
                {isInstructor ? 'Open Instructor Studio' : 'Register / Sign In as Instructor'}
              </button>
            </div>
          </div>
        )}

        {/* ===================================================================== */}
        {/* VIEW 2: INSTRUCTOR PORTAL (LOGIN, REGISTRATION & STUDIO DASHBOARD)    */}
        {/* ===================================================================== */}
        {pageView === 'studio' && (
          <div className="space-y-8">
            {/* NON-INSTRUCTOR STATE: Registration / Login Gateway */}
            {!isInstructor && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Value Proposition Column */}
                <div className="lg:col-span-7 space-y-6">
                  <div className="p-8 rounded-3xl bg-white dark:bg-[#121B1A] border border-slate-200 dark:border-white/10 shadow-sm space-y-6">
                    <h2 className="text-2xl font-black text-[#0F4C45] dark:text-[#FAF8F5]">
                      Why Teach on SkillSwap?
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="p-4 rounded-2xl bg-[#E7F3F0]/60 dark:bg-white/5 border border-[#0F4C45]/10 space-y-1">
                        <div className="font-extrabold text-sm text-[#0F4C45] dark:text-[#2DD4BF] flex items-center gap-2">
                          <Percent className="w-4 h-4 text-[#14B8A6]" />
                          <span>85% - 90% Instructor Split</span>
                        </div>
                        <p className="text-xs text-[#1E282A]/75 dark:text-[#E7F3F0]/75">
                          Platform fee is capped strictly between 10% and 15%. You keep 85% to 90% of all tuition revenues.
                        </p>
                      </div>

                      <div className="p-4 rounded-2xl bg-[#E7F3F0]/60 dark:bg-white/5 border border-[#0F4C45]/10 space-y-1">
                        <div className="font-extrabold text-sm text-[#0F4C45] dark:text-[#2DD4BF] flex items-center gap-2">
                          <ShieldCheck className="w-4 h-4 text-[#14B8A6]" />
                          <span>Admin Verification &amp; Listing</span>
                        </div>
                        <p className="text-xs text-[#1E282A]/75 dark:text-[#E7F3F0]/75">
                          Once approved by SkillSwap Admins, your instructor profile goes live in the public Instructor Directory for every student and visitor.
                        </p>
                      </div>

                      <div className="p-4 rounded-2xl bg-[#E7F3F0]/60 dark:bg-white/5 border border-[#0F4C45]/10 space-y-1">
                        <div className="font-extrabold text-sm text-[#0F4C45] dark:text-[#2DD4BF] flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-[#14B8A6]" />
                          <span>Courses &amp; Workshops</span>
                        </div>
                        <p className="text-xs text-[#1E282A]/75 dark:text-[#E7F3F0]/75">
                          Offer structured asynchronous video masterclasses or live interactive weekend intensives.
                        </p>
                      </div>

                      <div className="p-4 rounded-2xl bg-[#E7F3F0]/60 dark:bg-white/5 border border-[#0F4C45]/10 space-y-1">
                        <div className="font-extrabold text-sm text-[#0F4C45] dark:text-[#2DD4BF] flex items-center gap-2">
                          <Building className="w-4 h-4 text-[#14B8A6]" />
                          <span>Dedicated Student Base</span>
                        </div>
                        <p className="text-xs text-[#1E282A]/75 dark:text-[#E7F3F0]/75">
                          Reach ambitious tech and design learners across Pakistan and internationally.
                        </p>
                      </div>
                    </div>

                    {currentUser && (
                      <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 text-xs text-amber-900 dark:text-amber-200 flex flex-col sm:flex-row items-center justify-between gap-3">
                        <div>
                          <div className="font-bold">Already logged in as a learner?</div>
                          <div>Activate your instructor capabilities on this existing account with one click.</div>
                        </div>
                        <button
                          type="button"
                          onClick={handleUpgradeToInstructor}
                          className="px-4 py-2 rounded-full font-bold bg-[#0F4C45] text-white hover:bg-[#0A3732] shrink-0 transition-all"
                        >
                          Enable Instructor Portal
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Registration / Login Box */}
                <div className="lg:col-span-5">
                  <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#121B1A] border border-slate-200 dark:border-white/10 shadow-lg space-y-5">
                    <div className="flex rounded-full bg-slate-100 dark:bg-white/5 p-1 text-xs font-bold">
                      <button
                        type="button"
                        onClick={() => setAuthMode('signin')}
                        className={`flex-1 py-2 rounded-full transition-all ${
                          authMode === 'signin'
                            ? 'bg-[#0F4C45] text-white shadow-sm'
                            : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        Instructor Sign In
                      </button>
                      <button
                        type="button"
                        onClick={() => setAuthMode('register')}
                        className={`flex-1 py-2 rounded-full transition-all ${
                          authMode === 'register'
                            ? 'bg-[#0F4C45] text-white shadow-sm'
                            : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        Register as Instructor
                      </button>
                    </div>

                    <form onSubmit={handleAuthSubmit} className="space-y-3 text-xs">
                      {authMode === 'register' && (
                        <div>
                          <label htmlFor="inst-reg-name" className="block text-slate-600 dark:text-slate-400 font-bold mb-1">
                            Full Legal Name
                          </label>
                          <input
                            id="inst-reg-name"
                            type="text"
                            value={authName}
                            onChange={(e) => setAuthName(e.target.value)}
                            placeholder="e.g. Engr. Hamza Sheikh"
                            required
                            className="w-full p-2.5 rounded-xl border bg-white dark:bg-black/40 border-slate-300 dark:border-white/10 focus:ring-2 focus:ring-[#0F4C45] outline-none"
                          />
                        </div>
                      )}

                      <div>
                        <label htmlFor="inst-auth-email" className="block text-slate-600 dark:text-slate-400 font-bold mb-1">
                          Email Address
                        </label>
                        <input
                          id="inst-auth-email"
                          type="email"
                          value={authEmail}
                          onChange={(e) => setAuthEmail(e.target.value)}
                          placeholder="instructor@example.com"
                          required
                          className="w-full p-2.5 rounded-xl border bg-white dark:bg-black/40 border-slate-300 dark:border-white/10 focus:ring-2 focus:ring-[#0F4C45] outline-none"
                        />
                      </div>

                      <div>
                        <label htmlFor="inst-auth-pass" className="block text-slate-600 dark:text-slate-400 font-bold mb-1">
                          Password
                        </label>
                        <input
                          id="inst-auth-pass"
                          type="password"
                          value={authPass}
                          onChange={(e) => setAuthPass(e.target.value)}
                          placeholder="••••••••"
                          required
                          className="w-full p-2.5 rounded-xl border bg-white dark:bg-black/40 border-slate-300 dark:border-white/10 focus:ring-2 focus:ring-[#0F4C45] outline-none"
                        />
                      </div>

                      {authMode === 'register' && (
                        <>
                          <div>
                            <label htmlFor="inst-reg-skills" className="block text-slate-600 dark:text-slate-400 font-bold mb-1">
                              Primary Skills &amp; Tools (comma separated)
                            </label>
                            <input
                              id="inst-reg-skills"
                              type="text"
                              value={authSkills}
                              onChange={(e) => setAuthSkills(e.target.value)}
                              placeholder="e.g. Next.js 15, Figma, Python, Flutter"
                              required
                              className="w-full p-2.5 rounded-xl border bg-white dark:bg-black/40 border-slate-300 dark:border-white/10 focus:ring-2 focus:ring-[#0F4C45] outline-none"
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label htmlFor="inst-reg-exp" className="block text-slate-600 dark:text-slate-400 font-bold mb-1">
                                Years Experience
                              </label>
                              <input
                                id="inst-reg-exp"
                                type="number"
                                min="1"
                                max="40"
                                value={authExp}
                                onChange={(e) => setAuthExp(Number(e.target.value) || 1)}
                                className="w-full p-2.5 rounded-xl border bg-white dark:bg-black/40 border-slate-300 dark:border-white/10 focus:ring-2 focus:ring-[#0F4C45] outline-none"
                              />
                            </div>
                            <div>
                              <label htmlFor="inst-reg-subjects" className="block text-slate-600 dark:text-slate-400 font-bold mb-1">
                                Subjects You Can Teach
                              </label>
                              <input
                                id="inst-reg-subjects"
                                type="text"
                                value={authSubjects}
                                onChange={(e) => setAuthSubjects(e.target.value)}
                                placeholder="e.g. Web, DevOps"
                                className="w-full p-2.5 rounded-xl border bg-white dark:bg-black/40 border-slate-300 dark:border-white/10 focus:ring-2 focus:ring-[#0F4C45] outline-none"
                              />
                            </div>
                          </div>

                          <div>
                            <label htmlFor="inst-reg-bio" className="block text-slate-600 dark:text-slate-400 font-bold mb-1">
                              Teaching Bio
                            </label>
                            <textarea
                              id="inst-reg-bio"
                              rows={2}
                              value={authBio}
                              onChange={(e) => setAuthBio(e.target.value)}
                              placeholder="Brief summary of your professional background..."
                              className="w-full p-2.5 rounded-xl border bg-white dark:bg-black/40 border-slate-300 dark:border-white/10 focus:ring-2 focus:ring-[#0F4C45] outline-none"
                            />
                          </div>
                        </>
                      )}

                      <button
                        type="submit"
                        disabled={authLoading}
                        className="w-full py-3 rounded-full text-xs font-bold bg-[#0F4C45] hover:bg-[#0A3732] disabled:opacity-60 text-white shadow-md transition-all mt-3"
                      >
                        {authLoading
                          ? 'Authenticating...'
                          : authMode === 'register'
                          ? 'Submit Instructor Application'
                          : 'Sign In to Instructor Studio'}
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            )}

            {/* INSTRUCTOR LOGGED IN: DASHBOARD */}
            {isInstructor && (
              <div className="space-y-8">
                {/* Directory Approval Status Banner */}
                <div
                  className={`p-4 sm:p-5 rounded-3xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs ${
                    currentUser?.approvedInstructor || currentRole === 'admin'
                      ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                      : 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {currentUser?.approvedInstructor || currentRole === 'admin' ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <Clock className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                    )}
                    <div className="space-y-0.5">
                      <div className="font-extrabold text-sm">
                        {currentUser?.approvedInstructor || currentRole === 'admin'
                          ? 'Public Directory Status: Approved & Visible to All Students'
                          : 'Public Directory Status: Pending Admin Approval'}
                      </div>
                      <p className="opacity-90 leading-relaxed">
                        {currentUser?.approvedInstructor || currentRole === 'admin'
                          ? 'Your verified instructor card is live in the public Instructor Directory for visitors and students to select and explore your offerings.'
                          : 'An administrator will review and approve your instructor profile shortly. Once approved, students and new visitors will see your profile in the public Instructor Directory.'}
                      </p>
                    </div>
                  </div>
                  {(currentUser?.approvedInstructor || currentRole === 'admin') && (
                    <button
                      type="button"
                      onClick={() => {
                        setPageView('directory');
                        if (currentUser?.uid) setSelectedInstructorId(currentUser.uid);
                      }}
                      className="px-4 py-2 rounded-full font-bold bg-[#0F4C45] text-white hover:bg-[#0A3732] shrink-0 transition-colors"
                    >
                      Preview Public Directory
                    </button>
                  )}
                </div>

                {/* Quick Metrics Bar */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="p-5 rounded-3xl bg-white dark:bg-[#121B1A] border border-slate-200 dark:border-white/10 shadow-sm space-y-1">
                    <div className="text-xs font-bold text-slate-400 uppercase">Total Submissions</div>
                    <div className="text-2xl font-black text-[#0F4C45] dark:text-[#FAF8F5]">
                      {myProposals.length}
                    </div>
                    <div className="text-[11px] text-slate-500">Proposals submitted</div>
                  </div>

                  <div className="p-5 rounded-3xl bg-white dark:bg-[#121B1A] border border-slate-200 dark:border-white/10 shadow-sm space-y-1">
                    <div className="text-xs font-bold text-slate-400 uppercase">Approved Live</div>
                    <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
                      {myProposals.filter((p) => p.status === 'approved').length + myLiveCourses.length}
                    </div>
                    <div className="text-[11px] text-slate-500">Listed publicly in Services</div>
                  </div>

                  <div className="p-5 rounded-3xl bg-white dark:bg-[#121B1A] border border-slate-200 dark:border-white/10 shadow-sm space-y-1">
                    <div className="text-xs font-bold text-slate-400 uppercase">Under Admin Review</div>
                    <div className="text-2xl font-black text-amber-500">
                      {myProposals.filter((p) => p.status === 'pending_review').length}
                    </div>
                    <div className="text-[11px] text-slate-500">Pending review approval</div>
                  </div>

                  <div className="p-5 rounded-3xl bg-white dark:bg-[#121B1A] border border-slate-200 dark:border-white/10 shadow-sm space-y-1">
                    <div className="text-xs font-bold text-slate-400 uppercase">Revenue Split Guarantee</div>
                    <div className="text-2xl font-black text-[#14B8A6]">
                      {100 - revenueSharePercent}%
                    </div>
                    <div className="text-[11px] text-slate-500">Your earnings share</div>
                  </div>
                </div>

                {/* Dashboard Sub-Tabs Navigation */}
                <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 dark:border-white/10 pb-3">
                  {[
                    { id: 'propose', label: 'Submit Proposal', icon: PlusCircle },
                    { id: 'submissions', label: `My Submissions (${myProposals.length})`, icon: FileText },
                    { id: 'earnings', label: 'Earnings & Split', icon: DollarSign },
                    { id: 'overview', label: 'My Skills & Experience', icon: UserCheck },
                  ].map((tab) => {
                    const Icon = tab.icon;
                    const isSelected = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveTab(tab.id as typeof activeTab)}
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all ${
                          isSelected
                            ? 'bg-[#0F4C45] text-white shadow-md shadow-[#0F4C45]/20 scale-[1.02]'
                            : 'bg-[#E7F3F0] dark:bg-white/5 text-[#0F4C45] dark:text-[#E7F3F0] hover:bg-[#d6eae5]'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* TAB 1: SUBMIT OFFERING PROPOSAL */}
                {activeTab === 'propose' && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    {/* Form Column */}
                    <div className="lg:col-span-8 p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#121B1A] border border-slate-200 dark:border-white/10 shadow-sm space-y-5">
                      <div className="border-b border-slate-100 dark:border-white/5 pb-4">
                        <h2 className="text-xl font-extrabold text-[#0F4C45] dark:text-[#FAF8F5]">
                          Submit a Course or Workshop Proposal
                        </h2>
                        <p className="text-xs text-slate-500 mt-1">
                          Proposals require admin review and approval before they appear publicly in Services.
                        </p>
                      </div>

                      <form onSubmit={handleProposalSubmit} className="space-y-4 text-xs">
                        {/* Offering Type Selector */}
                        <div>
                          <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1.5">
                            Offering Format
                          </label>
                          <div className="grid grid-cols-2 gap-3">
                            <button
                              type="button"
                              onClick={() => setProposalType('course')}
                              className={`p-3 rounded-2xl border text-left flex items-start gap-2.5 transition-all ${
                                proposalType === 'course'
                                  ? 'border-[#0F4C45] bg-[#E7F3F0]/60 dark:bg-[#0F4C45]/20'
                                  : 'border-slate-200 dark:border-white/10 hover:border-slate-300'
                              }`}
                            >
                              <BookOpen className="w-4 h-4 text-[#0F4C45] mt-0.5" />
                              <div>
                                <div className="font-bold text-[#0F4C45] dark:text-[#FAF8F5]">
                                  Course / Masterclass
                                </div>
                                <div className="text-[11px] text-slate-500">
                                  Comprehensive project-based video series
                                </div>
                              </div>
                            </button>

                            <button
                              type="button"
                              onClick={() => setProposalType('workshop')}
                              className={`p-3 rounded-2xl border text-left flex items-start gap-2.5 transition-all ${
                                proposalType === 'workshop'
                                  ? 'border-[#0F4C45] bg-[#E7F3F0]/60 dark:bg-[#0F4C45]/20'
                                  : 'border-slate-200 dark:border-white/10 hover:border-slate-300'
                              }`}
                            >
                              <Calendar className="w-4 h-4 text-[#0F4C45] mt-0.5" />
                              <div>
                                <div className="font-bold text-[#0F4C45] dark:text-[#FAF8F5]">
                                  Live Workshop
                                </div>
                                <div className="text-[11px] text-slate-500">
                                  3-hour weekend interactive intensive
                                </div>
                              </div>
                            </button>
                          </div>
                        </div>

                        {/* Offering Title */}
                        <div>
                          <label htmlFor="prop-title" className="block text-slate-600 dark:text-slate-400 font-bold mb-1">
                            Offering Title *
                          </label>
                          <input
                            id="prop-title"
                            type="text"
                            value={proposalTitle}
                            onChange={(e) => setProposalTitle(e.target.value)}
                            placeholder="e.g. Production Microfrontends with React 19 & Module Federation"
                            required
                            className="w-full p-3 rounded-xl border bg-white dark:bg-black/30 border-slate-300 dark:border-white/10 focus:ring-2 focus:ring-[#0F4C45] outline-none"
                          />
                        </div>

                        {/* Description */}
                        <div>
                          <label htmlFor="prop-desc" className="block text-slate-600 dark:text-slate-400 font-bold mb-1">
                            Detailed Description &amp; Curriculum Scope *
                          </label>
                          <textarea
                            id="prop-desc"
                            rows={4}
                            value={proposalDesc}
                            onChange={(e) => setProposalDesc(e.target.value)}
                            placeholder="Detail what students will learn, tools covered, project deliverables, and prerequisites..."
                            required
                            className="w-full p-3 rounded-xl border bg-white dark:bg-black/30 border-slate-300 dark:border-white/10 focus:ring-2 focus:ring-[#0F4C45] outline-none"
                          />
                        </div>

                        {/* Target Audience & Schedule Proposal */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label htmlFor="prop-audience" className="block text-slate-600 dark:text-slate-400 font-bold mb-1">
                              Target Audience
                            </label>
                            <input
                              id="prop-audience"
                              type="text"
                              value={targetAudience}
                              onChange={(e) => setTargetAudience(e.target.value)}
                              placeholder="e.g. Intermediate frontend developers"
                              className="w-full p-2.5 rounded-xl border bg-white dark:bg-black/30 border-slate-300 dark:border-white/10 focus:ring-2 focus:ring-[#0F4C45] outline-none"
                            />
                          </div>
                          <div>
                            <label htmlFor="prop-schedule" className="block text-slate-600 dark:text-slate-400 font-bold mb-1">
                              Proposed Schedule / Timeline
                            </label>
                            <input
                              id="prop-schedule"
                              type="text"
                              value={scheduleProposal}
                              onChange={(e) => setScheduleProposal(e.target.value)}
                              placeholder="e.g. 4-week weekend cohort or 25 on-demand lessons"
                              className="w-full p-2.5 rounded-xl border bg-white dark:bg-black/30 border-slate-300 dark:border-white/10 focus:ring-2 focus:ring-[#0F4C45] outline-none"
                            />
                          </div>
                        </div>

                        {/* Key Learning Outcomes */}
                        <div>
                          <label htmlFor="prop-outcomes" className="block text-slate-600 dark:text-slate-400 font-bold mb-1">
                            Learning Outcomes (One per line)
                          </label>
                          <textarea
                            id="prop-outcomes"
                            rows={3}
                            value={outcomesInput}
                            onChange={(e) => setOutcomesInput(e.target.value)}
                            placeholder="Build 2 production portfolio projects&#10;Implement end-to-end authentication&#10;Deploy automated CI/CD pipeline"
                            className="w-full p-2.5 rounded-xl border bg-white dark:bg-black/30 border-slate-300 dark:border-white/10 focus:ring-2 focus:ring-[#0F4C45] outline-none"
                          />
                        </div>

                        {/* Proposed Price (PKR) */}
                        <div>
                          <label htmlFor="prop-price" className="block text-slate-600 dark:text-slate-400 font-bold mb-1">
                            Proposed Tuition Price (PKR) *
                          </label>
                          <div className="relative max-w-xs">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 font-bold text-slate-400">Rs.</span>
                            <input
                              id="prop-price"
                              type="number"
                              min="0"
                              step="100"
                              value={proposedPrice}
                              onChange={(e) => setProposedPrice(Number(e.target.value) || 0)}
                              className="w-full pl-10 pr-4 py-2.5 rounded-xl border bg-white dark:bg-black/30 border-slate-300 dark:border-white/10 focus:ring-2 focus:ring-[#0F4C45] outline-none font-bold"
                            />
                          </div>
                        </div>

                        <div className="pt-2">
                          <button
                            type="submit"
                            disabled={submittingProposal}
                            className="flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3 rounded-full text-xs font-extrabold bg-[#0F4C45] hover:bg-[#0A3732] disabled:opacity-60 text-white shadow-md transition-all"
                          >
                            <Send className="w-4 h-4" />
                            <span>{submittingProposal ? 'Submitting to Admin Queue...' : 'Submit Proposal for Admin Review'}</span>
                          </button>
                        </div>
                      </form>
                    </div>

                    {/* Live Revenue Split Preview Widget */}
                    <div className="lg:col-span-4 space-y-4">
                      <div className="p-6 rounded-3xl bg-[#E7F3F0]/80 dark:bg-[#121B1A] border border-[#0F4C45]/20 shadow-sm space-y-4">
                        <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0F4C45] dark:text-[#2DD4BF]">
                          <DollarSign className="w-4 h-4 text-[#14B8A6]" />
                          <span>Live Revenue Split Calculator</span>
                        </div>

                        <div className="space-y-3 pt-2">
                          <div className="flex justify-between text-xs">
                            <span className="text-slate-600 dark:text-slate-400">Student Price:</span>
                            <span className="font-extrabold text-[#0F4C45] dark:text-[#FAF8F5]">
                              {formatPrice(split.price)}
                            </span>
                          </div>

                          <div className="flex justify-between text-xs">
                            <span className="text-slate-600 dark:text-slate-400">
                              Platform Share ({split.platformSharePercent}%):
                            </span>
                            <span className="font-semibold text-slate-500">
                              {formatPrice(split.platformFee)}
                            </span>
                          </div>

                          <div className="p-3 rounded-2xl bg-white dark:bg-black/30 border border-[#0F4C45]/15 space-y-1">
                            <div className="text-[10px] uppercase font-bold text-slate-400">
                              Your Net Payout ({split.instructorSharePercent}%):
                            </div>
                            <div className="text-xl font-black text-[#0F4C45] dark:text-[#2DD4BF]">
                              {formatPrice(split.instructorEarnings)}
                            </div>
                            <div className="text-[10px] text-slate-500">
                              Per student enrollment or workshop seat
                            </div>
                          </div>
                        </div>

                        <div className="text-[11px] text-[#1E282A]/70 dark:text-[#E7F3F0]/70 border-t border-[#0F4C45]/15 pt-3 leading-relaxed">
                          SkillSwap maintains a strict policy: Platform share is restricted to between 10% and 15%, ensuring instructors retain up to 90% of earnings.
                        </div>
                      </div>

                      {/* Submission Policy Notice */}
                      <div className="p-5 rounded-3xl bg-white dark:bg-[#121B1A] border border-slate-200 dark:border-white/10 text-xs space-y-2">
                        <div className="font-bold text-[#0F4C45] dark:text-[#FAF8F5] flex items-center gap-2">
                          <ShieldCheck className="w-4 h-4 text-[#14B8A6]" />
                          <span>Review Policy</span>
                        </div>
                        <p className="text-slate-500 leading-relaxed text-[11px]">
                          Submissions do not appear immediately in the public Services catalog. Administrators review the syllabus, pricing feasibility, and schedule before publication.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB 2: MY SUBMISSIONS & REVIEW STATUS */}
                {activeTab === 'submissions' && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h2 className="text-lg font-bold text-[#0F4C45] dark:text-[#FAF8F5]">
                        Your Submitted Proposals ({myProposals.length})
                      </h2>
                      <button
                        type="button"
                        onClick={() => setActiveTab('propose')}
                        className="text-xs font-bold text-[#0F4C45] dark:text-[#2DD4BF] hover:underline flex items-center gap-1"
                      >
                        <PlusCircle className="w-3.5 h-3.5" />
                        <span>Submit another proposal</span>
                      </button>
                    </div>

                    {myProposals.length === 0 ? (
                      <div className="p-12 text-center rounded-3xl bg-white dark:bg-[#121B1A] border border-dashed border-slate-300 dark:border-white/10">
                        <FileText className="w-10 h-10 text-[#0F4C45] mx-auto mb-3 opacity-50" />
                        <h3 className="font-bold text-sm text-[#0F4C45] dark:text-[#FAF8F5]">No proposals submitted yet</h3>
                        <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                          Create your first course or workshop syllabus. Once approved by admins, it will appear publicly on the Services page.
                        </p>
                        <button
                          type="button"
                          onClick={() => setActiveTab('propose')}
                          className="mt-4 px-5 py-2.5 rounded-full text-xs font-bold bg-[#0F4C45] text-white hover:bg-[#0A3732]"
                        >
                          Draft First Proposal
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {myProposals.map((prop) => {
                          const propSplit = calculateSplit(prop.proposedPrice);
                          return (
                            <div
                              key={prop.id}
                              className="p-5 rounded-3xl bg-white dark:bg-[#121B1A] border border-slate-200 dark:border-white/10 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
                            >
                              <div className="space-y-1.5 max-w-2xl">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-[#E7F3F0] text-[#0F4C45]">
                                    {prop.type}
                                  </span>

                                  {prop.status === 'pending_review' && (
                                    <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300 border border-amber-300">
                                      <Clock className="w-3 h-3" />
                                      <span>Pending Admin Review</span>
                                    </span>
                                  )}

                                  {prop.status === 'approved' && (
                                    <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-300">
                                      <CheckCircle2 className="w-3 h-3" />
                                      <span>Approved &amp; Live in Services</span>
                                    </span>
                                  )}

                                  {prop.status === 'rejected' && (
                                    <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300 border border-rose-300">
                                      <AlertCircle className="w-3 h-3" />
                                      <span>Needs Revision</span>
                                    </span>
                                  )}

                                  <span className="text-[11px] text-slate-400">
                                    Submitted {new Date(prop.createdAt).toLocaleDateString()}
                                  </span>
                                </div>

                                <h3 className="font-extrabold text-base text-[#0F4C45] dark:text-[#FAF8F5]">
                                  {prop.title}
                                </h3>

                                <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                                  {prop.description}
                                </p>

                                {prop.adminNotes && (
                                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-black/30 border border-slate-200 dark:border-white/5 text-[11px] text-slate-700 dark:text-slate-300">
                                    <span className="font-bold text-[#0F4C45] dark:text-[#2DD4BF]">Admin Feedback: </span>
                                    <span>{prop.adminNotes}</span>
                                  </div>
                                )}
                              </div>

                              {/* Pricing & Split Summary */}
                              <div className="flex md:flex-col items-center md:items-end justify-between gap-3 border-t md:border-t-0 pt-3 md:pt-0 border-slate-100 shrink-0">
                                <div className="text-left md:text-right">
                                  <div className="text-[10px] uppercase font-bold text-slate-400">Proposed Price</div>
                                  <div className="text-lg font-black text-[#0F4C45] dark:text-[#2DD4BF]">
                                    {formatPrice(prop.proposedPrice)}
                                  </div>
                                  <div className="text-[10px] text-slate-500">
                                    Instructor Share: {formatPrice(propSplit.instructorEarnings)} ({propSplit.instructorSharePercent}%)
                                  </div>
                                </div>

                                {prop.status === 'pending_review' && (
                                  <button
                                    type="button"
                                    onClick={() => deleteProposal(prop.id)}
                                    className="text-xs font-semibold text-rose-600 hover:text-rose-700 underline"
                                  >
                                    Withdraw
                                  </button>
                                )}

                                {prop.status === 'approved' && (
                                  <Link
                                    to="/services"
                                    className="text-xs font-bold text-[#0F4C45] dark:text-[#2DD4BF] hover:underline flex items-center gap-1"
                                  >
                                    <span>View in Services</span>
                                    <ArrowRight className="w-3.5 h-3.5" />
                                  </Link>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* TAB 3: EARNINGS & REVENUE SHARING */}
                {activeTab === 'earnings' && (
                  <div className="space-y-6">
                    <div className="p-6 rounded-3xl bg-white dark:bg-[#121B1A] border border-slate-200 dark:border-white/10 shadow-sm space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-white/5 pb-4">
                        <div>
                          <h2 className="text-lg font-bold text-[#0F4C45] dark:text-[#FAF8F5]">
                            Revenue Sharing Model &amp; Payout Status
                          </h2>
                          <p className="text-xs text-slate-500">
                            Platform split settings configured by administration: Platform {revenueSharePercent}% • Instructor {100 - revenueSharePercent}%
                          </p>
                        </div>

                        <div className="px-4 py-2 rounded-2xl bg-[#E7F3F0] text-[#0F4C45] font-extrabold text-xs">
                          Active Split: {100 - revenueSharePercent}% Net to You
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="p-4 rounded-2xl bg-[#FAF8F5] dark:bg-black/30 border border-slate-200 dark:border-white/5 space-y-1">
                          <div className="text-[10px] font-bold uppercase text-slate-400">Total Enrolled Learners</div>
                          <div className="text-2xl font-black text-[#0F4C45] dark:text-[#FAF8F5]">
                            {myLiveCourses.reduce((acc, c) => acc + (c.studentsCount || 0), 0) +
                              myLiveWorkshops.reduce((acc, w) => acc + (w.registeredCount || 0), 0)}
                          </div>
                          <div className="text-[11px] text-slate-500">Students across your offerings</div>
                        </div>

                        <div className="p-4 rounded-2xl bg-[#FAF8F5] dark:bg-black/30 border border-slate-200 dark:border-white/5 space-y-1">
                          <div className="text-[10px] font-bold uppercase text-slate-400">Gross Course Sales</div>
                          <div className="text-2xl font-black text-[#0F4C45] dark:text-[#2DD4BF]">
                            {formatPrice(
                              myLiveCourses.reduce(
                                (acc, c) => acc + (c.price * (c.studentsCount || 0)),
                                0
                              )
                            )}
                          </div>
                          <div className="text-[11px] text-slate-500">Before platform fee deduction</div>
                        </div>

                        <div className="p-4 rounded-2xl bg-[#FAF8F5] dark:bg-black/30 border border-slate-200 dark:border-white/5 space-y-1">
                          <div className="text-[10px] font-bold uppercase text-slate-400">Accrued Instructor Earnings</div>
                          <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
                            {formatPrice(
                              Math.round(
                                myLiveCourses.reduce(
                                  (acc, c) => acc + (c.price * (c.studentsCount || 0)),
                                  0
                                ) *
                                  ((100 - revenueSharePercent) / 100)
                              )
                            )}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            Net {100 - revenueSharePercent}% share
                          </div>
                        </div>
                      </div>

                      {/* Payment Gateway Setup State */}
                      <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 text-xs text-amber-900 dark:text-amber-200 space-y-1.5">
                        <div className="font-bold flex items-center gap-2">
                          <Wallet className="w-4 h-4 text-amber-700" />
                          <span>Direct Payout Setup Required</span>
                        </div>
                        <p className="text-[11px] leading-relaxed">
                          SkillSwap handles student course enrollments via manual 1-Link bank transfer verification. Instructor withdrawals are disbursed bi-weekly to verified IBFT accounts once admin identity verification is complete. Please contact the SkillSwap Academic Desk to link your bank account.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB 4: MY SKILLS & EXPERIENCE OVERVIEW */}
                {activeTab === 'overview' && (
                  <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#121B1A] border border-slate-200 dark:border-white/10 shadow-sm space-y-6">
                    <div className="flex items-center justify-between border-b border-slate-100 dark:border-white/5 pb-4">
                      <div>
                        <h2 className="text-lg font-bold text-[#0F4C45] dark:text-[#FAF8F5]">
                          Instructor Profile &amp; Expertise
                        </h2>
                        <p className="text-xs text-slate-500">
                          Manage the skills, experience, and bio visible to students and curriculum review committees.
                        </p>
                      </div>

                      {!isEditingProfile && (
                        <button
                          type="button"
                          onClick={() => setIsEditingProfile(true)}
                          className="px-4 py-2 rounded-full text-xs font-bold bg-[#E7F3F0] text-[#0F4C45] hover:bg-[#d6eae5]"
                        >
                          Edit Expertise
                        </button>
                      )}
                    </div>

                    {isEditingProfile ? (
                      <div className="space-y-4 text-xs max-w-xl">
                        <div>
                          <label htmlFor="edit-inst-skills" className="block text-slate-600 dark:text-slate-400 font-bold mb-1">
                            Skills (comma-separated)
                          </label>
                          <input
                            id="edit-inst-skills"
                            type="text"
                            value={editSkills}
                            onChange={(e) => setEditSkills(e.target.value)}
                            className="w-full p-2.5 rounded-xl border bg-white dark:bg-black/30 border-slate-300 dark:border-white/10"
                          />
                        </div>

                        <div>
                          <label htmlFor="edit-inst-subjects" className="block text-slate-600 dark:text-slate-400 font-bold mb-1">
                            Courses &amp; Workshops You Can Teach (comma-separated)
                          </label>
                          <input
                            id="edit-inst-subjects"
                            type="text"
                            value={editSubjects}
                            onChange={(e) => setEditSubjects(e.target.value)}
                            placeholder="e.g. Full-Stack Web, UI/UX Architecture, Live AI Workshops"
                            className="w-full p-2.5 rounded-xl border bg-white dark:bg-black/30 border-slate-300 dark:border-white/10"
                          />
                        </div>

                        <div>
                          <label htmlFor="edit-inst-exp" className="block text-slate-600 dark:text-slate-400 font-bold mb-1">
                            Years of Industry Experience
                          </label>
                          <input
                            id="edit-inst-exp"
                            type="number"
                            min="1"
                            max="40"
                            value={editExp}
                            onChange={(e) => setEditExp(Number(e.target.value) || 1)}
                            className="w-full p-2.5 rounded-xl border bg-white dark:bg-black/30 border-slate-300 dark:border-white/10"
                          />
                        </div>

                        <div>
                          <label htmlFor="edit-inst-bio" className="block text-slate-600 dark:text-slate-400 font-bold mb-1">
                            Instructor Bio
                          </label>
                          <textarea
                            id="edit-inst-bio"
                            rows={3}
                            value={editBio}
                            onChange={(e) => setEditBio(e.target.value)}
                            className="w-full p-2.5 rounded-xl border bg-white dark:bg-black/30 border-slate-300 dark:border-white/10"
                          />
                        </div>

                        <div className="flex items-center gap-2 pt-2">
                          <button
                            type="button"
                            onClick={() => setIsEditingProfile(false)}
                            className="px-4 py-2 rounded-full text-xs font-semibold bg-slate-100 text-slate-700"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={handleSaveProfile}
                            className="px-5 py-2 rounded-full text-xs font-bold bg-[#0F4C45] text-white"
                          >
                            Save Changes
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-5 text-xs">
                        <div>
                          <div className="text-[10px] font-bold uppercase text-slate-400 mb-2">
                            Registered Skills:
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {(currentUser?.skills && currentUser.skills.length > 0
                              ? currentUser.skills
                              : ['Software Engineering', 'System Design']
                            ).map((s, idx) => (
                              <span
                                key={idx}
                                className="px-3 py-1 rounded-xl bg-[#E7F3F0] text-[#0F4C45] font-semibold text-xs border border-[#0F4C45]/15"
                              >
                                {s}
                              </span>
                            ))}
                          </div>
                        </div>

                        {currentUser?.teachingSubjects && currentUser.teachingSubjects.length > 0 && (
                          <div>
                            <div className="text-[10px] font-bold uppercase text-slate-400 mb-2">
                              Courses &amp; Workshops You Teach:
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {currentUser.teachingSubjects.map((sub, idx) => (
                                <span
                                  key={idx}
                                  className="px-3 py-1 rounded-xl bg-white dark:bg-black/30 text-[#0F4C45] dark:text-[#2DD4BF] font-semibold text-xs border border-[#0F4C45]/20"
                                >
                                  {sub}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        <div>
                          <div className="text-[10px] font-bold uppercase text-slate-400 mb-1">
                            Professional Bio:
                          </div>
                          <p className="text-slate-700 dark:text-slate-300 leading-relaxed max-w-2xl">
                            {currentUser?.instructorBio || currentUser?.bio || 'Passionate industry mentor committed to hands-on, production-grade technical education.'}
                          </p>
                        </div>

                        <div>
                          <div className="text-[10px] font-bold uppercase text-slate-400 mb-1">
                            Experience:
                          </div>
                          <p className="text-slate-700 dark:text-slate-300 font-semibold">
                            {currentUser?.experienceYears || 2} years active technical &amp; teaching practice
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
