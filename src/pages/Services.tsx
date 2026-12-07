import React, { useState, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Workshop } from '../types';
import { getCourseAccessState } from '../utils/platformLogic';
import {
  BookOpen,
  Sparkles,
  Calendar,
  Clock,
  User as UserIcon,
  CheckCircle2,
  ShoppingCart,
  ArrowRight,
  Search,
  Layers,
  GraduationCap,
  Check,
  AlertCircle,
  Star,
  Flame,
} from 'lucide-react';

export const Services: React.FC = () => {
  const {
    courses,
    categories,
    skills,
    workshops,
    formatPrice,
    addToCart,
    cart,
    enrollments,
    orders,
    registerForWorkshop,
    currentUser,
  } = useApp();

  const [searchParams, setSearchParams] = useSearchParams();
  const activeSection = searchParams.get('section') || 'all'; // 'all' | 'courses' | 'skills' | 'workshops'
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [registeringWorkshop, setRegisteringWorkshop] = useState<Workshop | null>(null);
  const [workshopLoading, setWorkshopLoading] = useState(false);
  const [workshopSuccess, setWorkshopSuccess] = useState<string | null>(null);

  const setSection = (sec: string) => {
    if (sec === 'all') {
      searchParams.delete('section');
      setSearchParams(searchParams);
    } else {
      setSearchParams({ section: sec });
    }
  };

  const publishedCourses = useMemo(
    () => courses.filter((c) => c.status === 'published'),
    [courses]
  );

  const activeSkills = useMemo(
    () => skills.filter((s) => s.status === 'active'),
    [skills]
  );

  const visibleWorkshops = useMemo(
    () => workshops.filter((w) => w.status !== 'cancelled'),
    [workshops]
  );

  // Filtered Courses
  const filteredCourses = useMemo(() => {
    return publishedCourses.filter((c) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        c.title.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        (c.tags && c.tags.some((t) => t.toLowerCase().includes(q)));
      const matchesCategory =
        selectedCategory === 'all' || c.categoryId === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [publishedCourses, searchQuery, selectedCategory]);

  // Filtered Skills
  const filteredSkills = useMemo(() => {
    return activeSkills.filter((s) => {
      const q = searchQuery.toLowerCase();
      return (
        s.title.toLowerCase().includes(q) ||
        (s.description || '').toLowerCase().includes(q) ||
        s.competencies.some((cmp) => cmp.toLowerCase().includes(q))
      );
    });
  }, [activeSkills, searchQuery]);

  // Filtered Workshops
  const filteredWorkshops = useMemo(() => {
    return visibleWorkshops.filter((w) => {
      const q = searchQuery.toLowerCase();
      return (
        w.title.toLowerCase().includes(q) ||
        (w.description || '').toLowerCase().includes(q) ||
        (w.topics && w.topics.some((t) => t.toLowerCase().includes(q)))
      );
    });
  }, [visibleWorkshops, searchQuery]);

  const handleRegisterWorkshop = async (workshop: Workshop) => {
    setWorkshopLoading(true);
    setWorkshopSuccess(null);
    try {
      const res = await registerForWorkshop(workshop);
      if (res.success) {
        setWorkshopSuccess(
          `You have successfully registered for "${workshop.title}". Check your registered email for access instructions.`
        );
      }
    } finally {
      setWorkshopLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1E282A] dark:bg-[#0D1514] dark:text-[#E7F3F0] transition-colors py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-12">
        {/* Header Hero */}
        <div className="text-center space-y-4 max-w-3xl mx-auto pt-4">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#E7F3F0] dark:bg-[#0F4C45]/40 text-[#0F4C45] dark:text-[#2DD4BF] text-xs font-bold border border-[#0F4C45]/15 shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-[#14B8A6]" />
            <span>Educational Catalog & Service Offerings</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#0F4C45] dark:text-[#FAF8F5]">
            SkillSwap Services
          </h1>

          <p className="text-sm sm:text-base text-[#1E282A]/80 dark:text-[#E7F3F0]/80 leading-relaxed">
            Explore industry-crafted masterclasses, competency-based skills, and live intensive
            workshops guided by top engineering and design practitioners.
          </p>

          {/* Section Selector Tabs */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
            {[
              { id: 'all', label: 'All Services', icon: Layers, count: publishedCourses.length + activeSkills.length + visibleWorkshops.length },
              { id: 'courses', label: '1. Courses', icon: BookOpen, count: publishedCourses.length },
              { id: 'skills', label: '2. Skills', icon: GraduationCap, count: activeSkills.length },
              { id: 'workshops', label: '3. Workshops', icon: Calendar, count: visibleWorkshops.length },
            ].map((tab) => {
              const Icon = tab.icon;
              const isSelected = activeSection === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setSection(tab.id)}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all shadow-sm ${
                    isSelected
                      ? 'bg-[#0F4C45] text-white shadow-md shadow-[#0F4C45]/20 scale-[1.02]'
                      : 'bg-[#E7F3F0] dark:bg-white/5 text-[#0F4C45] dark:text-[#E7F3F0] hover:bg-[#d6eae5]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                  <span
                    className={`ml-1 text-[11px] px-2 py-0.5 rounded-full font-extrabold ${
                      isSelected
                        ? 'bg-[#14B8A6] text-[#0F4C45]'
                        : 'bg-white/80 dark:bg-black/40 text-[#0F4C45] dark:text-[#2DD4BF]'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search Input */}
          <div className="relative max-w-xl mx-auto pt-2">
            <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search courses, skills, topics, or workshops..."
              className="w-full pl-11 pr-4 py-3 rounded-full text-xs sm:text-sm bg-white dark:bg-black/30 border border-slate-300 dark:border-white/10 shadow-sm focus:ring-2 focus:ring-[#0F4C45] outline-none"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400 hover:text-slate-600"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* SECTION 1: COURSES */}
        {(activeSection === 'all' || activeSection === 'courses') && (
          <section id="courses-section" className="space-y-6 scroll-mt-24 pt-4">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[#0F4C45]/15 pb-4">
              <div>
                <div className="text-xs font-bold uppercase tracking-widest text-[#14B8A6]">
                  Section 1 • Structured Curriculum
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F4C45] dark:text-[#FAF8F5]">
                  Platform Courses & Masterclasses
                </h2>
                <p className="text-xs sm:text-sm text-[#1E282A]/70 dark:text-[#E7F3F0]/70 mt-1">
                  Comprehensive project-driven curricula with video lessons, source code, direct mentor feedback, and verifiable certificates.
                </p>
              </div>
              <span className="text-xs font-bold text-slate-500 shrink-0">
                Showing {filteredCourses.length} of {publishedCourses.length} courses
              </span>
            </div>

            {categories.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedCategory('all')}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors ${
                    selectedCategory === 'all'
                      ? 'bg-[#0F4C45] text-white'
                      : 'bg-[#E7F3F0] dark:bg-white/5 text-[#0F4C45] dark:text-[#E7F3F0] hover:bg-[#d6eae5]'
                  }`}
                >
                  All Disciplines
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors ${
                      selectedCategory === cat.id
                        ? 'bg-[#0F4C45] text-white'
                        : 'bg-[#E7F3F0] dark:bg-white/5 text-[#0F4C45] dark:text-[#E7F3F0] hover:bg-[#d6eae5]'
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            )}

            {filteredCourses.length === 0 ? (
              <div className="p-12 text-center rounded-3xl bg-[#E7F3F0]/40 border border-dashed border-[#0F4C45]/20">
                <BookOpen className="w-10 h-10 text-[#0F4C45] mx-auto mb-3 opacity-60" />
                <h3 className="font-bold text-base text-[#0F4C45]">No courses found</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Try adjusting your search query or reset filters.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredCourses.map((course) => {
                  const inCart = cart.some((i) => i.courseId === course.id);
                  const access = getCourseAccessState({
                    user: currentUser,
                    courseId: course.id,
                    enrollments,
                    orders,
                  });
                  return (
                    <div
                      key={course.id}
                      className="group flex flex-col rounded-3xl overflow-hidden bg-white dark:bg-[#121B1A] border border-slate-200 dark:border-white/10 hover:border-[#0F4C45]/40 shadow-sm hover:shadow-xl transition-all duration-300"
                    >
                      {/* Course Thumbnail */}
                      <div className="relative h-48 w-full overflow-hidden bg-slate-100 dark:bg-black/40">
                        <img
                          src={course.thumbnail}
                          alt={course.title}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute top-3 left-3 flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold bg-[#0F4C45]/90 text-white backdrop-blur-md">
                          <span>{course.level}</span>
                        </div>
                        {course.discountPrice && course.discountPrice < course.price && (
                          <div className="absolute top-3 right-3 flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-[#14B8A6] text-[#0F4C45] shadow-sm">
                            <Flame className="w-3 h-3" />
                            <span>Save {formatPrice(course.price - course.discountPrice)}</span>
                          </div>
                        )}
                      </div>

                      {/* Content Body */}
                      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                        <div className="space-y-2">
                          <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                            <span className="flex items-center gap-1 font-semibold text-amber-500">
                              <Star className="w-3.5 h-3.5 fill-current" />
                              {course.rating.toFixed(1)} ({course.ratingCount})
                            </span>
                            <span>•</span>
                            <span className="flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5" />
                              {course.durationHours} hrs
                            </span>
                            <span>•</span>
                            <span>{course.language}</span>
                          </div>

                          <h3 className="font-bold text-base sm:text-lg text-[#0F4C45] dark:text-[#FAF8F5] leading-snug line-clamp-2">
                            {course.title}
                          </h3>

                          <p className="text-xs text-[#1E282A]/70 dark:text-[#E7F3F0]/70 line-clamp-2">
                            {course.shortDescription || course.description}
                          </p>
                        </div>

                        {/* What students will learn (Highlights) */}
                        <div className="rounded-2xl p-3 bg-[#E7F3F0]/50 dark:bg-white/5 border border-[#0F4C45]/10 space-y-1.5">
                          <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#0F4C45] dark:text-[#2DD4BF] flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3 text-[#14B8A6]" />
                            <span>What students will learn:</span>
                          </div>
                          <ul className="text-xs text-[#1E282A]/85 dark:text-[#E7F3F0]/85 space-y-1">
                            {(course.highlights || []).slice(0, 2).map((h, i) => (
                              <li key={i} className="flex items-start gap-1.5 text-[11px] leading-tight">
                                <span className="text-[#14B8A6] font-bold mt-0.5">•</span>
                                <span className="line-clamp-1">{h}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Pricing & CTA Buttons */}
                        <div className="pt-2 border-t border-slate-100 dark:border-white/5 flex items-center justify-between gap-2">
                          <div>
                            <div className="text-[10px] text-slate-400 font-bold uppercase">Tuition Fee</div>
                            <div className="flex items-baseline gap-1.5">
                              <span className="text-lg font-black text-[#0F4C45] dark:text-[#2DD4BF]">
                                {formatPrice(course.discountPrice || course.price)}
                              </span>
                              {course.discountPrice && course.discountPrice < course.price && (
                                <span className="text-xs text-slate-400 line-through">
                                  {formatPrice(course.price)}
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <Link
                              to={`/courses/${course.slug}`}
                              className="px-3 py-2 rounded-full text-xs font-bold text-[#0F4C45] dark:text-[#2DD4BF] bg-[#E7F3F0] dark:bg-white/5 hover:bg-[#d6eae5] transition-colors"
                            >
                              Details
                            </Link>

                            {access.status === 'unlocked' ? (
                              <Link
                                to={`/learn/${course.slug}`}
                                className="flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-extrabold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Open Course</span>
                              </Link>
                            ) : access.status === 'pending_approval' ? (
                              <Link
                                to="/account?tab=orders"
                                className="flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-extrabold bg-amber-500 text-white shadow-sm"
                              >
                                <Clock className="w-3.5 h-3.5" />
                                <span>Pending</span>
                              </Link>
                            ) : (
                              <button
                                type="button"
                                onClick={() => addToCart(course)}
                                className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-extrabold transition-all shadow-sm ${
                                  inCart
                                    ? 'bg-emerald-600 text-white'
                                    : 'bg-[#0F4C45] hover:bg-[#0A3732] text-white hover:scale-[1.02]'
                                }`}
                              >
                                {inCart ? (
                                  <>
                                    <Check className="w-3.5 h-3.5" />
                                    <span>In Cart</span>
                                  </>
                                ) : (
                                  <>
                                    <ShoppingCart className="w-3.5 h-3.5" />
                                    <span>Enroll</span>
                                  </>
                                )}
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* SECTION 2: SKILLS */}
        {(activeSection === 'all' || activeSection === 'skills') && (
          <section id="skills-section" className="space-y-6 scroll-mt-24 pt-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[#0F4C45]/15 pb-4">
              <div>
                <div className="text-xs font-bold uppercase tracking-widest text-[#14B8A6]">
                  Section 2 • Core Competencies
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F4C45] dark:text-[#FAF8F5]">
                  Skills Available to Learn
                </h2>
                <p className="text-xs sm:text-sm text-[#1E282A]/70 dark:text-[#E7F3F0]/70 mt-1">
                  Master specific domain capabilities from engineering architecture to user research and modern AI prompting.
                </p>
              </div>
              <span className="text-xs font-bold text-slate-500 shrink-0">
                {filteredSkills.length} skills listed
              </span>
            </div>

            {filteredSkills.length === 0 ? (
              <div className="p-12 text-center rounded-3xl bg-[#E7F3F0]/40 border border-dashed border-[#0F4C45]/20">
                <GraduationCap className="w-10 h-10 text-[#0F4C45] mx-auto mb-3 opacity-60" />
                <h3 className="font-bold text-base text-[#0F4C45]">No skills match search</h3>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredSkills.map((skill) => (
                  <div
                    key={skill.id}
                    className="flex flex-col justify-between p-6 rounded-3xl bg-white dark:bg-[#121B1A] border border-slate-200 dark:border-white/10 hover:border-[#0F4C45]/30 shadow-sm hover:shadow-md transition-all space-y-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-[#E7F3F0] dark:bg-white/5 text-[#0F4C45] dark:text-[#2DD4BF]">
                          {skill.category}
                        </span>
                        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                          {skill.level}
                        </span>
                      </div>

                      <h3 className="text-lg font-extrabold text-[#0F4C45] dark:text-[#FAF8F5]">
                        {skill.title}
                      </h3>

                      <p className="text-xs text-[#1E282A]/75 dark:text-[#E7F3F0]/75 leading-relaxed">
                        {skill.description}
                      </p>
                    </div>

                    {/* Competencies */}
                    <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-white/5">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Target Competencies & Tools:
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {skill.competencies.map((cmp, idx) => (
                          <span
                            key={idx}
                            className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-xl bg-[#FAF8F5] dark:bg-black/30 border border-slate-200 dark:border-white/5 text-slate-700 dark:text-slate-300"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-[#14B8A6]" />
                            {cmp}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="pt-2">
                      <Link
                        to={`/courses?search=${encodeURIComponent(skill.title.split(' ')[0])}`}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F4C45] dark:text-[#2DD4BF] hover:underline"
                      >
                        <span>Explore courses in this skill</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* SECTION 3: WORKSHOPS */}
        {(activeSection === 'all' || activeSection === 'workshops') && (
          <section id="workshops-section" className="space-y-6 scroll-mt-24 pt-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[#0F4C45]/15 pb-4">
              <div>
                <div className="text-xs font-bold uppercase tracking-widest text-[#14B8A6]">
                  Section 3 • Live & Hands-On
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F4C45] dark:text-[#FAF8F5]">
                  Available Workshops
                </h2>
                <p className="text-xs sm:text-sm text-[#1E282A]/70 dark:text-[#E7F3F0]/70 mt-1">
                  Intensive live interactive bootcamps covering specialized workflows. Register directly or review upcoming admin-fillable schedules.
                </p>
              </div>
              <span className="text-xs font-bold text-slate-500 shrink-0">
                {filteredWorkshops.length} workshops scheduled
              </span>
            </div>

            {filteredWorkshops.length === 0 ? (
              <div className="p-12 text-center rounded-3xl bg-[#E7F3F0]/40 border border-dashed border-[#0F4C45]/20">
                <Calendar className="w-10 h-10 text-[#0F4C45] mx-auto mb-3 opacity-60" />
                <h3 className="font-bold text-base text-[#0F4C45]">No workshops found</h3>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredWorkshops.map((ws) => {
                  const capacityPercent = ws.capacity
                    ? Math.min(100, Math.round(((ws.registeredCount || 0) / ws.capacity) * 100))
                    : 0;

                  return (
                    <div
                      key={ws.id}
                      className={`flex flex-col justify-between p-6 rounded-3xl border transition-all ${
                        ws.isPlaceholder
                          ? 'bg-[#FFFDF9] dark:bg-[#14120D] border-amber-300/70 dark:border-amber-500/30'
                          : 'bg-white dark:bg-[#121B1A] border-slate-200 dark:border-white/10 hover:border-[#0F4C45]/40 shadow-sm hover:shadow-md'
                      }`}
                    >
                      <div className="space-y-4">
                        {/* Header Badges */}
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span
                            className={`px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                              ws.isPlaceholder
                                ? 'bg-amber-100 text-amber-800 border border-amber-300'
                                : 'bg-[#E7F3F0] dark:bg-[#0F4C45]/30 text-[#0F4C45] dark:text-[#2DD4BF]'
                            }`}
                          >
                            {ws.isPlaceholder ? '[Admin Placeholder]' : ws.format}
                          </span>

                          <span className="text-xs font-bold text-slate-600 dark:text-slate-400 flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" />
                            {ws.duration}
                          </span>
                        </div>

                        {/* Title & Description */}
                        <div>
                          <h3 className="text-lg font-extrabold text-[#0F4C45] dark:text-[#FAF8F5] leading-snug">
                            {ws.title}
                          </h3>
                          <p className="text-xs text-[#1E282A]/75 dark:text-[#E7F3F0]/75 mt-1 leading-relaxed">
                            {ws.description}
                          </p>
                        </div>

                        {/* Schedule Info */}
                        <div className="p-3 rounded-2xl bg-[#FAF8F5] dark:bg-black/30 border border-slate-200/80 dark:border-white/5 space-y-1.5 text-xs">
                          <div className="flex items-center gap-2 font-semibold text-[#0F4C45] dark:text-[#2DD4BF]">
                            <Calendar className="w-3.5 h-3.5 shrink-0" />
                            <span>{ws.schedule}</span>
                          </div>
                          {ws.instructorName && (
                            <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-[11px]">
                              <UserIcon className="w-3 h-3 shrink-0" />
                              <span>Instructor: {ws.instructorName}</span>
                            </div>
                          )}
                        </div>

                        {/* Topics */}
                        {ws.topics && ws.topics.length > 0 && (
                          <div className="space-y-1 text-xs">
                            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                              Workshop Topics:
                            </div>
                            <ul className="space-y-1">
                              {ws.topics.map((top, idx) => (
                                <li key={idx} className="flex items-start gap-1.5 text-[11px] text-slate-700 dark:text-slate-300">
                                  <span className="text-[#14B8A6] font-bold">•</span>
                                  <span>{top}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {/* Capacity meter */}
                        {ws.capacity && !ws.isPlaceholder && (
                          <div className="space-y-1">
                            <div className="flex justify-between text-[11px] font-semibold text-slate-500">
                              <span>Seats: {ws.registeredCount} / {ws.capacity}</span>
                              <span>{capacityPercent}% filled</span>
                            </div>
                            <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden">
                              <div
                                className="h-full bg-[#14B8A6] rounded-full transition-all"
                                style={{ width: `${capacityPercent}%` }}
                              />
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Footer Actions */}
                      <div className="pt-4 mt-4 border-t border-slate-100 dark:border-white/5 flex items-center justify-between gap-3">
                        <div>
                          <div className="text-[10px] text-slate-400 font-bold uppercase">Registration</div>
                          <div className="text-base font-black text-[#0F4C45] dark:text-[#2DD4BF]">
                            {ws.price && ws.price > 0 ? formatPrice(ws.price) : 'Free / Open'}
                          </div>
                        </div>

                        {ws.isPlaceholder ? (
                          <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 px-3 py-1.5 rounded-full border border-amber-300/50">
                            Awaiting Admin Config
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setRegisteringWorkshop(ws);
                              setWorkshopSuccess(null);
                            }}
                            className="px-4 py-2 rounded-full text-xs font-bold bg-[#0F4C45] hover:bg-[#0A3732] text-white shadow-sm transition-all hover:scale-[1.02]"
                          >
                            Register
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}
      </div>

      {/* Workshop Registration Modal */}
      {registeringWorkshop && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl p-6 bg-white dark:bg-[#121B1A] border border-slate-200 dark:border-white/10 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#14B8A6]">
                  Workshop Registration
                </span>
                <h3 className="text-lg font-bold text-[#0F4C45] dark:text-[#FAF8F5]">
                  {registeringWorkshop.title}
                </h3>
              </div>
              <button
                onClick={() => setRegisteringWorkshop(null)}
                className="w-7 h-7 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </div>

            <div className="p-3 rounded-2xl bg-[#E7F3F0]/60 dark:bg-white/5 border border-[#0F4C45]/15 space-y-1.5 text-xs">
              <div className="font-semibold text-[#0F4C45] dark:text-[#2DD4BF]">
                Schedule: {registeringWorkshop.schedule}
              </div>
              <div className="text-slate-500">Format: {registeringWorkshop.format}</div>
              <div className="text-slate-500">
                Price:{' '}
                <span className="font-bold text-[#0F4C45] dark:text-[#2DD4BF]">
                  {registeringWorkshop.price && registeringWorkshop.price > 0
                    ? formatPrice(registeringWorkshop.price)
                    : 'Free Registration'}
                </span>
              </div>
            </div>

            {workshopSuccess ? (
              <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 text-xs text-emerald-800 dark:text-emerald-200 space-y-2">
                <div className="flex items-center gap-2 font-bold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Registration Confirmed!</span>
                </div>
                <p>{workshopSuccess}</p>
                <button
                  type="button"
                  onClick={() => setRegisteringWorkshop(null)}
                  className="w-full mt-2 py-2 rounded-full text-xs font-bold bg-emerald-600 text-white"
                >
                  Done
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {!currentUser && (
                  <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-300 text-xs text-amber-800 dark:text-amber-200 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>Please log in as a student to confirm your seat.</span>
                  </div>
                )}

                <p className="text-xs text-slate-600 dark:text-slate-400">
                  By clicking Confirm Registration, a seat will be reserved under your name and attendance details will be dispatched immediately.
                </p>

                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setRegisteringWorkshop(null)}
                    className="flex-1 py-2.5 rounded-full text-xs font-semibold bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={workshopLoading || !currentUser}
                    onClick={() => handleRegisterWorkshop(registeringWorkshop)}
                    className="flex-1 py-2.5 rounded-full text-xs font-bold bg-[#0F4C45] hover:bg-[#0A3732] disabled:opacity-50 text-white shadow-md transition-all"
                  >
                    {workshopLoading ? 'Processing...' : 'Confirm Registration'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
