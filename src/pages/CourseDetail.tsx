import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { SmartVideoPlayer } from '../components/video/SmartVideoPlayer';
import { getCourseAccessState } from '../utils/platformLogic';
import {
  Star,
  Clock,
  CheckCircle,
  PlayCircle,
  ShieldCheck,
  Award,
  ChevronDown,
  ShoppingCart,
  Heart,
  Users,
  Video,
  FileText,
  MessageSquare,
  Lock,
  AlertTriangle,
} from 'lucide-react';

export const CourseDetail: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const {
    courses,
    instructors,
    categories,
    formatPrice,
    addToCart,
    cart,
    wishlist,
    toggleWishlist,
    enrollments,
    orders,
    currentUser,
    reviews,
    addReview,
  } = useApp();

  const [previewVideoUrl, setPreviewVideoUrl] = useState<string | null>(null);
  const [openModules, setOpenModules] = useState<Record<string, boolean>>({ mod_1: true, mod_u1: true, mod_g1: true });
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  const course = courses.find((c) => c.slug === slug || c.id === slug);

  if (!course) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Course Not Found</h2>
        <p className="text-sm text-slate-500">The requested masterclass could not be located.</p>
        <Link to="/services" className="px-5 py-2.5 rounded-full bg-[#0F4C45] text-white text-xs font-semibold inline-block">
          Browse All Services
        </Link>
      </div>
    );
  }

  const instructor = instructors.find((i) => i.id === course.instructorId);
  const category = categories.find((c) => c.id === course.categoryId);
  const accessState = getCourseAccessState({
    user: currentUser,
    courseId: course.id,
    enrollments,
    orders,
  });
  const enrolled = accessState.status === 'unlocked';
  const inCart = cart.some((item) => item.courseId === course.id);
  const isSaved = wishlist.includes(course.id);
  const courseReviews = reviews.filter((r) => r.courseId === course.id && r.approved);

  const toggleModule = (modId: string) => {
    setOpenModules((prev) => ({ ...prev, [modId]: !prev[modId] }));
  };

  const handleEnrollNow = () => {
    if (!inCart) {
      addToCart(course);
    }
    navigate('/checkout');
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewComment.trim()) return;
    addReview(course.id, reviewRating, reviewComment.trim());
    setReviewComment('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-12">
      {/* Breadcrumbs */}
      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
        <Link to="/" className="hover:underline">Home</Link>
        <span>/</span>
        <Link to="/courses" className="hover:underline">Courses</Link>
        <span>/</span>
        <span className="text-slate-900 dark:text-white font-medium truncate max-w-xs">{course.title}</span>
      </div>

      {/* Main Hero Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left Column: Course Details & Curriculum */}
        <div className="lg:col-span-8 space-y-8">
          {/* Header Info */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold uppercase bg-[#E7F3F0] dark:bg-[#0F4C45]/30 text-[#0F4C45] dark:text-[#2DD4BF]">
                {category?.name || 'Technology'}
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-medium bg-[#E7F3F0]/65 dark:bg-white/10 text-[#1E282A] dark:text-slate-300">
                Level: {course.level}
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-medium bg-[#E7F3F0]/65 dark:bg-white/10 text-[#1E282A] dark:text-slate-300">
                Language: {course.language}
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold text-[#1E282A] dark:text-white tracking-tight leading-tight">
              {course.title}
            </h1>

            <p className="text-sm sm:text-base text-[#4B5B5E] dark:text-slate-300 leading-relaxed">
              {course.description}
            </p>

            {/* Ratings and Stats strip */}
            <div className="flex flex-wrap items-center gap-5 pt-1 text-xs text-[#4B5B5E] dark:text-slate-300">
              <div className="flex items-center gap-1.5 font-bold text-amber-500">
                <Star className="w-4 h-4 fill-current" />
                <span>{course.rating.toFixed(1)}</span>
                <span className="text-slate-400 font-normal">({course.ratingCount} student reviews)</span>
              </div>
              <div className="flex items-center gap-1">
                <Users className="w-4 h-4 text-[#0F4C45] dark:text-[#2DD4BF]" />
                <span>{course.studentsCount.toLocaleString()} enrolled learners</span>
              </div>
              <div className="flex items-center gap-1">
                <Clock className="w-4 h-4 text-[#14B8A6]" />
                <span>{course.durationHours} hours on-demand video</span>
              </div>
            </div>

            {/* Instructor badge */}
            <div className="flex items-center gap-3 pt-3 border-t border-[#D0E5E0] dark:border-white/10">
              <img
                src={instructor?.avatar}
                alt={instructor?.name}
                className="w-11 h-11 rounded-full object-cover ring-2 ring-[#14B8A6]/35"
              />
              <div>
                <div className="text-xs text-[#4B5B5E] dark:text-slate-400">Created by Lead Instructor</div>
                <div className="font-bold text-sm text-[#1E282A] dark:text-white">{instructor?.name}</div>
                <div className="text-[11px] text-[#4B5B5E] dark:text-slate-400">{instructor?.title}</div>
              </div>
            </div>
          </div>

          {/* Highlights & What you will learn */}
          <div className="p-6 rounded-3xl bg-[#E7F3F0]/65 dark:bg-[#132220] border border-[#D0E5E0] dark:border-white/10 space-y-4">
            <h3 className="font-extrabold text-base text-[#1E282A] dark:text-white flex items-center gap-2">
              <Award className="w-5 h-5 text-[#0F4C45] dark:text-[#2DD4BF]" />
              <span>What You Will Master</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {course.highlights.map((h, i) => (
                <div key={i} className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300">
                  <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>{h}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Curriculum Syllabus Builder */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                  Curriculum &amp; Syllabus
                </h3>
                <p className="text-xs text-slate-500">
                  {course.modules?.length || 0} modules • {course.lessonsCount} lessons • {course.durationHours} hours total
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {course.modules && course.modules.length > 0 ? (
                course.modules.map((mod, modIdx) => {
                  const isOpen = openModules[mod.id] ?? false;
                  return (
                    <div
                      key={mod.id}
                      className="rounded-2xl bg-[#E7F3F0]/65 dark:bg-[#132220] border border-[#D0E5E0] dark:border-white/10 overflow-hidden"
                    >
                      <button
                        onClick={() => toggleModule(mod.id)}
                        className="w-full px-5 py-4 text-left flex items-center justify-between font-bold text-sm text-[#1E282A] dark:text-white hover:bg-[#E7F3F0] dark:hover:bg-white/5 transition-colors"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="w-6 h-6 rounded-full bg-[#0F4C45]/10 text-[#0F4C45] dark:text-[#2DD4BF] text-xs flex items-center justify-center font-bold">
                            {modIdx + 1}
                          </span>
                          <span>{mod.title}</span>
                        </div>
                        <div className="flex items-center gap-3 text-xs text-slate-500 font-normal">
                          <span>{mod.lessons?.length || 0} lessons</span>
                          <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                        </div>
                      </button>

                      {isOpen && (
                        <div className="divide-y divide-[#D0E5E0] dark:divide-white/5 border-t border-[#D0E5E0] dark:border-white/5 bg-white/60 dark:bg-black/20">
                          {mod.lessons?.map((les) => {
                            const canPreview = les.isFreePreview || enrolled;
                            return (
                              <div
                                key={les.id}
                                className="px-5 py-3 flex items-center justify-between gap-4 text-xs"
                              >
                                <div className="flex items-center gap-3">
                                  {canPreview ? (
                                    <PlayCircle className="w-4 h-4 text-[#14B8A6] shrink-0" />
                                  ) : (
                                    <Lock className="w-4 h-4 text-slate-400 shrink-0" />
                                  )}
                                  <div>
                                    <div className="font-semibold text-[#1E282A] dark:text-white flex items-center gap-2 flex-wrap">
                                      <span>{les.title}</span>
                                      {les.isFreePreview && (
                                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#14B8A6]/15 text-[#0F4C45] dark:text-[#2DD4BF]">
                                          Free Preview
                                        </span>
                                      )}
                                    </div>
                                    {les.notes && (
                                      <div className="text-[11px] text-[#4B5B5E] dark:text-slate-400 mt-0.5">{les.notes}</div>
                                    )}
                                  </div>
                                </div>

                                <div className="flex items-center gap-3 shrink-0">
                                  <span className="text-slate-400 font-mono text-[11px]">{les.duration}</span>
                                  {canPreview && (
                                    <button
                                      onClick={() => setPreviewVideoUrl(les.videoUrl)}
                                      className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#0F4C45]/10 text-[#0F4C45] dark:text-[#2DD4BF] hover:bg-[#0F4C45]/20 transition-all flex items-center gap-1"
                                    >
                                      <PlayCircle className="w-3.5 h-3.5" /> Watch
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })
              ) : (
                <div className="p-8 text-center text-xs text-slate-400 rounded-2xl bg-[#E7F3F0]/50 dark:bg-white/5">
                  Curriculum modules being updated by academic faculty.
                </div>
              )}
            </div>
          </div>

          {/* Student Reviews Section */}
          <div className="space-y-6 pt-6 border-t border-[#D0E5E0] dark:border-white/10">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-[#1E282A] dark:text-white flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-[#0F4C45] dark:text-[#2DD4BF]" />
                <span>Student Reviews ({courseReviews.length})</span>
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {courseReviews.map((rev) => (
                <div
                  key={rev.id}
                  className="p-5 rounded-2xl bg-[#E7F3F0]/65 dark:bg-[#132220] border border-[#D0E5E0] dark:border-white/10 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={rev.userAvatar}
                        alt={rev.userName}
                        className="w-8 h-8 rounded-full object-cover"
                      />
                      <div>
                        <div className="font-bold text-xs text-slate-900 dark:text-white">{rev.userName}</div>
                        <div className="text-[10px] text-slate-400">
                          {new Date(rev.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center text-amber-500">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-current" />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    "{rev.comment}"
                  </p>
                </div>
              ))}
            </div>

            {enrolled && (
              <form
                onSubmit={handleReviewSubmit}
                className="p-5 rounded-2xl bg-[#E7F3F0]/65 dark:bg-[#132220] border border-[#14B8A6]/30 space-y-3"
              >
                <div className="font-bold text-xs text-[#1E282A] dark:text-white">
                  Add Your Verified Student Review
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-[#4B5B5E] dark:text-slate-400">Rating:</span>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      className={`text-amber-500 ${star <= reviewRating ? 'fill-current' : 'opacity-40'}`}
                    >
                      <Star className="w-5 h-5 fill-current" />
                    </button>
                  ))}
                </div>
                <textarea
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share your experience with the curriculum and pacing..."
                  rows={2}
                  className="w-full p-3 rounded-xl text-xs bg-white dark:bg-black/40 border border-slate-300 dark:border-white/10 focus:outline-none focus:ring-1 focus:ring-[#0F4C45]"
                  required
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-full text-xs font-bold bg-[#0F4C45] hover:bg-[#0B3B36] text-white shadow-sm"
                >
                  Submit Review for Approval
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Right Sticky Enrollment Card */}
        <div className="lg:col-span-4">
          <div className="sticky top-28 rounded-3xl bg-[#E7F3F0]/80 dark:bg-[#132220] p-6 border border-[#D0E5E0] dark:border-white/10 shadow-2xl space-y-6">
            {/* Thumbnail / Video trigger */}
            <div
              onClick={() => course.introVideoUrl && setPreviewVideoUrl(course.introVideoUrl)}
              className="relative aspect-video rounded-2xl overflow-hidden cursor-pointer group shadow-md"
            >
              <img
                src={course.thumbnail}
                alt={course.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                <div className="w-12 h-12 rounded-full bg-white/95 text-[#0F4C45] flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                  <PlayCircle className="w-7 h-7" />
                </div>
              </div>
              <div className="absolute bottom-2.5 left-3 text-[11px] font-bold text-white bg-black/50 px-2.5 py-0.5 rounded-full backdrop-blur-sm">
                Watch Free Overview
              </div>
            </div>

            {/* Price section */}
            <div className="space-y-1">
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-[#1E282A] dark:text-white">
                  {formatPrice(course.discountPrice || course.price)}
                </span>
                {course.discountPrice && (
                  <span className="text-sm text-slate-400 line-through">
                    {formatPrice(course.price)}
                  </span>
                )}
                {course.discountPrice && (
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#14B8A6]/15 text-[#0F4C45] dark:text-[#2DD4BF] ml-auto">
                    Save {Math.round(((course.price - course.discountPrice) / course.price) * 100)}%
                  </span>
                )}
              </div>
              <p className="text-[11px] text-[#4B5B5E] dark:text-slate-400">
                Course unlocks after admin approves your bank transfer / JazzCash receipt.
              </p>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2.5">
              {enrolled ? (
                <Link
                  to={`/learn/${course.id}`}
                  className="w-full py-3.5 rounded-full font-bold text-sm bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center gap-2 shadow-lg transition-all"
                >
                  <CheckCircle className="w-4 h-4" /> Go to Learning Portal
                </Link>
              ) : accessState.status === 'pending_approval' ? (
                <Link
                  to="/account?tab=orders"
                  className="w-full py-3.5 rounded-full font-bold text-xs bg-sky-600 hover:bg-sky-500 text-white flex items-center justify-center gap-2 shadow-lg transition-all"
                >
                  <Clock className="w-4 h-4" /> Awaiting Admin Approval ({accessState.orderNumber})
                </Link>
              ) : accessState.status === 'pending_payment' ? (
                <Link
                  to="/account?tab=orders"
                  className="w-full py-3.5 rounded-full font-bold text-xs bg-amber-600 hover:bg-amber-500 text-white flex items-center justify-center gap-2 shadow-lg transition-all"
                >
                  <Lock className="w-4 h-4" /> Upload Payment Slip ({accessState.orderNumber})
                </Link>
              ) : accessState.status === 'rejected' ? (
                <Link
                  to="/account?tab=orders"
                  className="w-full py-3.5 rounded-full font-bold text-xs bg-rose-600 hover:bg-rose-500 text-white flex items-center justify-center gap-2 shadow-lg transition-all"
                >
                  <AlertTriangle className="w-4 h-4" /> Payment Rejected — Re-upload Proof
                </Link>
              ) : (
                <>
                  <button
                    onClick={handleEnrollNow}
                    className="w-full py-3.5 rounded-full font-bold text-sm bg-[#0F4C45] hover:bg-[#0B3B36] dark:bg-[#14B8A6] dark:text-[#042F2C] dark:hover:bg-[#2DD4BF] text-white shadow-lg shadow-[#0F4C45]/25 flex items-center justify-center gap-2 transition-all hover:scale-[1.02]"
                  >
                    <ShoppingCart className="w-4 h-4" /> Enroll Now (Direct Bank/JazzCash)
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => addToCart(course)}
                      className={`flex-1 py-2.5 rounded-full font-semibold text-xs border transition-colors ${
                        inCart
                          ? 'bg-[#0F4C45]/10 border-[#0F4C45]/30 text-[#0F4C45] dark:text-[#2DD4BF]'
                          : 'border-[#D0E5E0] dark:border-white/10 bg-white dark:bg-white/5 hover:bg-[#E7F3F0] dark:hover:bg-white/10 text-[#1E282A] dark:text-slate-200'
                      }`}
                    >
                      {inCart ? 'Already in Cart' : 'Add to Cart'}
                    </button>

                    <button
                      onClick={() => toggleWishlist(course.id)}
                      className="w-10 h-10 rounded-full border border-[#D0E5E0] dark:border-white/10 bg-white dark:bg-white/5 flex items-center justify-center text-[#1E282A] dark:text-slate-300 hover:text-rose-500 transition-colors"
                      title="Save to Wishlist"
                    >
                      <Heart className={`w-4 h-4 ${isSaved ? 'fill-rose-500 text-rose-500' : ''}`} />
                    </button>
                  </div>
                </>
              )}
            </div>

            {/* Guarantees list */}
            <div className="pt-4 border-t border-[#D0E5E0] dark:border-white/10 space-y-2.5 text-xs text-[#4B5B5E] dark:text-slate-300">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#14B8A6] shrink-0" />
                <span>Verified by SkillSwap admin approval council</span>
              </div>
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-amber-500 shrink-0" />
                <span>Certificate of Completion included</span>
              </div>
              <div className="flex items-center gap-2">
                <Video className="w-4 h-4 text-[#0F4C45] dark:text-[#2DD4BF] shrink-0" />
                <span>Full lifetime access to inline video player</span>
              </div>
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#14B8A6] shrink-0" />
                <span>Downloadable code repositories &amp; project notes</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Video Preview Modal powered by SmartVideoPlayer */}
      {previewVideoUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="relative w-full max-w-3xl bg-black rounded-3xl overflow-hidden shadow-2xl border border-white/20">
            <button
              onClick={() => setPreviewVideoUrl(null)}
              className="absolute top-3 right-3 z-20 w-9 h-9 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-black/90 border border-white/20 transition-colors"
              aria-label="Close video preview"
            >
              ✕
            </button>
            <SmartVideoPlayer
              videoUrl={previewVideoUrl}
              title={course.title}
              posterUrl={course.thumbnail}
              autoPlay
            />
          </div>
        </div>
      )}
    </div>
  );
};
