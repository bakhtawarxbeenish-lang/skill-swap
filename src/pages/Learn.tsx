import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import confetti from 'canvas-confetti';
import {
  CheckCircle2,
  Circle,
  FileText,
  Download,
  Award,
  ArrowLeft,
  Lock,
  Clock,
  AlertTriangle,
  ShieldAlert,
  ShoppingCart,
  LogIn,
} from 'lucide-react';
import { CertificateModal } from '../components/certificates/CertificateModal';
import { SmartVideoPlayer } from '../components/video/SmartVideoPlayer';
import { getCourseAccessState, isAuthorizedAdminEmail } from '../utils/platformLogic';

export const Learn: React.FC = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const {
    courses,
    enrollments,
    orders,
    currentUser,
    currentRole,
    authReady,
    markLessonComplete,
    showToast,
  } = useApp();

  const course = courses.find((c) => c.id === courseId || c.slug === courseId);
  const enrollment = enrollments.find((e) => e.userId === currentUser?.uid && e.courseId === course?.id);

  const firstLesson = course?.modules?.[0]?.lessons?.[0];
  const [activeLessonId, setActiveLessonId] = useState<string>(firstLesson?.id || '');
  const [activeTab, setActiveTab] = useState<'notes' | 'resources' | 'discussion'>('notes');
  const [showCertificateModal, setShowCertificateModal] = useState(false);

  // Sync activeLessonId when course finishes loading
  useEffect(() => {
    if (!activeLessonId && firstLesson?.id) {
      setActiveLessonId(firstLesson.id);
    }
  }, [activeLessonId, firstLesson?.id]);

  // Find active lesson & module
  let activeLesson = firstLesson;
  if (course?.modules) {
    for (const mod of course.modules) {
      const found = mod.lessons.find((l) => l.id === activeLessonId);
      if (found) {
        activeLesson = found;
        break;
      }
    }
  }

  const isAdminViewer =
    currentRole === 'admin' && Boolean(currentUser) && isAuthorizedAdminEmail(currentUser?.email);

  const accessState = course
    ? getCourseAccessState({
        user: currentUser,
        courseId: course.id,
        enrollments,
        orders,
      })
    : { status: 'locked' as const };

  const hasCourseAccess = isAdminViewer || accessState.status === 'unlocked';

  const handleCompleteActiveLesson = () => {
    if (!course || !activeLesson || !hasCourseAccess) return;
    if (isAdminViewer && !enrollment) {
      showToast('Admin preview mode — student progress is tracked for enrolled learners.', 'info');
      return;
    }
    markLessonComplete(course.id, activeLesson.id);

    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#0F4C45', '#14B8A6', '#2DD4BF', '#E7F3F0'],
    });

    showToast(`Lesson "${activeLesson.title}" completed!`, 'success');
  };

  if (!authReady) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4 py-20">
        <div className="text-center space-y-3">
          <div className="w-8 h-8 border-2 border-[#0F4C45] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-slate-500">Verifying enrollment status...</p>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-xl font-bold text-[#1E282A] dark:text-white">Course not found</h2>
        <Link to="/services" className="text-xs font-semibold text-[#0F4C45] dark:text-[#2DD4BF] underline">
          Browse Services &amp; Courses
        </Link>
      </div>
    );
  }

  // STRICT PURCHASE APPROVAL LOCK GATE:
  // No video URL, iframe, or player is rendered until Admin approves payment/enrollment.
  if (!hasCourseAccess) {
    return (
      <div className="max-w-xl mx-auto px-4 py-14 sm:py-20">
        <div className="rounded-3xl p-6 sm:p-8 glass-panel border border-slate-200/80 dark:border-white/10 shadow-2xl text-center space-y-5">
          <div
            className={`w-16 h-16 rounded-3xl mx-auto flex items-center justify-center shadow-lg ${
              accessState.status === 'pending_approval'
                ? 'bg-sky-500/15 text-sky-600 dark:text-sky-400'
                : accessState.status === 'rejected' || accessState.status === 'blocked'
                ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                : 'bg-[#E7F3F0] text-[#0F4C45] dark:bg-[#0F4C45]/30 dark:text-[#2DD4BF]'
            }`}
          >
            {accessState.status === 'pending_approval' ? (
              <Clock className="w-8 h-8" />
            ) : accessState.status === 'blocked' ? (
              <ShieldAlert className="w-8 h-8" />
            ) : accessState.status === 'rejected' ? (
              <AlertTriangle className="w-8 h-8" />
            ) : (
              <Lock className="w-8 h-8" />
            )}
          </div>

          <div className="space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#0F4C45] dark:text-[#2DD4BF]">
              {course.title}
            </div>

            {!currentUser ? (
              <>
                <h1 className="text-2xl font-black text-slate-900 dark:text-white">
                  Sign In to Access This Masterclass
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                  Course videos are strictly protected. Sign in with your purchased customer account or complete enrollment first.
                </p>
              </>
            ) : accessState.status === 'blocked' ? (
              <>
                <h1 className="text-2xl font-black text-slate-900 dark:text-white">
                  Account Access Suspended
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                  Your account has been restricted by an administrator. Contact SkillSwap support if you believe this is an error.
                </p>
              </>
            ) : accessState.status === 'pending_approval' ? (
              <>
                <h1 className="text-2xl font-black text-slate-900 dark:text-white">
                  Awaiting Admin Payment Approval
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                  Your receipt for order <strong className="font-mono text-slate-900 dark:text-white">{accessState.orderNumber}</strong> is under verification. This course unlocks automatically the moment an admin approves your purchase.
                </p>
              </>
            ) : accessState.status === 'pending_payment' ? (
              <>
                <h1 className="text-2xl font-black text-slate-900 dark:text-white">
                  Payment Proof Required
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                  Order <strong className="font-mono text-slate-900 dark:text-white">{accessState.orderNumber}</strong> is awaiting your bank transfer screenshot and Transaction ID before admin approval.
                </p>
              </>
            ) : accessState.status === 'rejected' ? (
              <>
                <h1 className="text-2xl font-black text-slate-900 dark:text-white">
                  Payment Receipt Rejected
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                  Order <strong className="font-mono text-slate-900 dark:text-white">{accessState.orderNumber}</strong> could not be approved
                  {accessState.rejectReason ? `: "${accessState.rejectReason}"` : '.'} Re-upload a clear receipt from your Orders tab.
                </p>
              </>
            ) : (
              <>
                <h1 className="text-2xl font-black text-slate-900 dark:text-white">
                  Course Locked — Enrollment Required
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                  Purchase this course and complete bank verification to unlock all {course.lessonsCount} video lessons, downloadable repositories, and your verified certificate.
                </p>
              </>
            )}
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            {!currentUser ? (
              <>
                <Link
                  to="/account"
                  className="w-full sm:w-auto px-6 py-3 rounded-full text-xs font-bold bg-[#0F4C45] hover:bg-[#0A3732] text-white shadow-md flex items-center justify-center gap-2"
                >
                  <LogIn className="w-4 h-4" /> Sign In to Customer Portal
                </Link>
                <Link
                  to={`/courses/${course.slug}`}
                  className="w-full sm:w-auto px-6 py-3 rounded-full text-xs font-semibold border border-slate-300 dark:border-white/15 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5"
                >
                  View Course Details
                </Link>
              </>
            ) : accessState.status === 'pending_approval' ||
              accessState.status === 'pending_payment' ||
              accessState.status === 'rejected' ? (
              <>
                <Link
                  to="/account?tab=orders"
                  className="w-full sm:w-auto px-6 py-3 rounded-full text-xs font-bold bg-[#0F4C45] hover:bg-[#0A3732] text-white shadow-md"
                >
                  Open My Orders &amp; Receipts
                </Link>
                <Link
                  to={`/courses/${course.slug}`}
                  className="w-full sm:w-auto px-6 py-3 rounded-full text-xs font-semibold border border-slate-300 dark:border-white/15 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5"
                >
                  Back to Course
                </Link>
              </>
            ) : (
              <>
                <Link
                  to={`/courses/${course.slug}`}
                  className="w-full sm:w-auto px-6 py-3 rounded-full text-xs font-bold bg-[#0F4C45] hover:bg-[#0A3732] text-white shadow-md flex items-center justify-center gap-2"
                >
                  <ShoppingCart className="w-4 h-4" /> Enroll to Unlock Course
                </Link>
                <Link
                  to="/services"
                  className="w-full sm:w-auto px-6 py-3 rounded-full text-xs font-semibold border border-slate-300 dark:border-white/15 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5"
                >
                  Browse Services
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  const isCompleted = enrollment?.completedLessons?.includes(activeLesson?.id || '') || false;
  const progressPercent = enrollment?.progress || 0;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Top Learning Navigation Bar */}
      <header className="h-16 px-4 sm:px-6 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between gap-4 sticky top-0 z-30 backdrop-blur-md">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            to={isAdminViewer ? '/admin' : '/account?tab=courses'}
            className="w-9 h-9 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-300 hover:text-white transition-colors shrink-0"
            title={isAdminViewer ? 'Back to Admin Control Center' : 'Back to Student Portal'}
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="max-w-md sm:max-w-lg truncate">
            <div className="text-[11px] text-slate-400 font-medium truncate">
              {course.title}
              {isAdminViewer && !enrollment ? ' (Admin Preview)' : ''}
            </div>
            <div className="font-bold text-xs sm:text-sm text-white truncate">
              {activeLesson?.title || 'Interactive Lesson'}
            </div>
          </div>
        </div>

        {/* Progress & Mark Complete Action */}
        <div className="flex items-center gap-3 sm:gap-5 shrink-0">
          <div className="hidden sm:flex items-center gap-2 text-xs">
            <span className="text-slate-400">Progress:</span>
            <span className="font-bold text-emerald-400">{progressPercent}%</span>
            <div className="w-24 h-2 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {progressPercent === 100 && enrollment?.certificateId && (
            <button
              onClick={() => setShowCertificateModal(true)}
              className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-md flex items-center gap-1.5 transition-all"
            >
              <Award className="w-3.5 h-3.5" />
              <span>Certificate</span>
            </button>
          )}

          <button
            onClick={handleCompleteActiveLesson}
            className={`px-3.5 sm:px-4 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm ${
              isCompleted
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                : 'bg-[#0F4C45] hover:bg-[#14B8A6] text-white'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span className="hidden sm:inline">{isCompleted ? 'Completed' : 'Mark as Complete'}</span>
            <span className="sm:hidden">{isCompleted ? 'Done' : 'Complete'}</span>
          </button>
        </div>
      </header>

      {/* Main Workspace: Video + Sidebar */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
        {/* Left Column: Smart Video Player (YouTube / Google Drive / Vimeo / Loom / Direct MP4) & Tabs */}
        <div className="lg:col-span-8 xl:col-span-9 flex flex-col bg-black">
          <SmartVideoPlayer
            videoUrl={activeLesson?.videoUrl || course.introVideoUrl}
            title={activeLesson?.title || course.title}
            posterUrl={course.thumbnail}
          />

          {/* Under-video Tabs & Content */}
          <div className="p-5 sm:p-6 bg-slate-900 flex-1 space-y-4">
            <div className="flex items-center gap-6 border-b border-slate-800 pb-3 text-xs font-semibold overflow-x-auto">
              <button
                onClick={() => setActiveTab('notes')}
                className={`pb-3 -mb-3 shrink-0 transition-colors ${
                  activeTab === 'notes' ? 'border-b-2 border-[#2DD4BF] text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Lesson Notes &amp; Architecture
              </button>
              <button
                onClick={() => setActiveTab('resources')}
                className={`pb-3 -mb-3 shrink-0 transition-colors ${
                  activeTab === 'resources' ? 'border-b-2 border-[#2DD4BF] text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Downloadable Resources ({activeLesson?.resources?.length || 0})
              </button>
              <button
                onClick={() => setActiveTab('discussion')}
                className={`pb-3 -mb-3 shrink-0 transition-colors ${
                  activeTab === 'discussion' ? 'border-b-2 border-[#2DD4BF] text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Q&amp;A Discussion
              </button>
            </div>

            {activeTab === 'notes' && (
              <div className="space-y-3 text-xs sm:text-sm text-slate-300 leading-relaxed max-w-3xl">
                <h3 className="font-bold text-white text-base">
                  {activeLesson?.title}
                </h3>
                <p>
                  {activeLesson?.notes ||
                    'In this lesson, we break down core principles, state lifecycles, and optimal design patterns for enterprise web architecture.'}
                </p>
                <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 space-y-2">
                  <div className="font-bold text-[#2DD4BF] text-xs uppercase tracking-wider">
                    Key Practical Takeaways
                  </div>
                  <ul className="list-disc list-inside space-y-1 text-slate-300 text-xs">
                    <li>Always decouple domain business rules from presentation view components.</li>
                    <li>Verify payment states server-side before activating digital enrollments.</li>
                    <li>Stream external video links directly for smooth, zero-buffer inline playback.</li>
                  </ul>
                </div>
              </div>
            )}

            {activeTab === 'resources' && (
              <div className="space-y-3">
                {activeLesson?.resources && activeLesson.resources.length > 0 ? (
                  activeLesson.resources.map((res) => (
                    <div
                      key={res.id}
                      className="p-3.5 rounded-2xl bg-slate-800/70 border border-slate-700 flex items-center justify-between text-xs"
                    >
                      <div className="flex items-center gap-3">
                        <FileText className="w-5 h-5 text-[#2DD4BF]" />
                        <div>
                          <div className="font-semibold text-white">{res.title}</div>
                          <div className="text-[11px] text-slate-400">{res.size || 'External Link'}</div>
                        </div>
                      </div>
                      <a
                        href={res.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3.5 py-1.5 rounded-full bg-[#0F4C45] hover:bg-[#14B8A6] text-white font-semibold flex items-center gap-1 transition-colors"
                      >
                        <Download className="w-3.5 h-3.5" /> Download
                      </a>
                    </div>
                  ))
                ) : (
                  <div className="p-6 text-center text-xs text-slate-500 rounded-2xl bg-slate-800/40">
                    No attachments for this lesson. Downloadable repository available in Module 1.
                  </div>
                )}
              </div>
            )}

            {activeTab === 'discussion' && (
              <div className="space-y-4 max-w-2xl text-xs">
                <div className="p-4 rounded-2xl bg-slate-800/70 border border-slate-700 space-y-2">
                  <div className="flex items-center justify-between font-bold text-white">
                    <span>Daniyal Rehman</span>
                    <span className="text-[10px] text-slate-400">2 days ago</span>
                  </div>
                  <p className="text-slate-300">
                    Question: When using server-side actions, is it better to validate the slip file before passing to the storage bucket?
                  </p>
                  <div className="pl-4 border-l-2 border-[#14B8A6] pt-1 text-[#2DD4BF]">
                    <strong>Dr. Shahmeer (Instructor):</strong> Yes! Validate mime-type and size limits (5MB) before committing.
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Curriculum Syllabus Sidebar */}
        <div className="lg:col-span-4 xl:col-span-3 bg-slate-900 border-t lg:border-t-0 lg:border-l border-slate-800 flex flex-col h-auto lg:h-[calc(100vh-4rem)] overflow-y-auto">
          <div className="p-4 border-b border-slate-800 bg-slate-900/80 sticky top-0 z-10 backdrop-blur-md">
            <h3 className="font-bold text-xs uppercase tracking-wider text-slate-400">
              Course Curriculum
            </h3>
            <div className="text-xs text-slate-300 mt-1">
              {course.modules?.length || 0} Modules • {course.lessonsCount} Total Lessons
            </div>
          </div>

          <div className="divide-y divide-slate-800/80 flex-1">
            {course.modules?.map((mod) => (
              <div key={mod.id} className="py-2">
                <div className="px-4 py-2 text-xs font-bold text-[#2DD4BF]">
                  {mod.title}
                </div>
                <div className="space-y-0.5">
                  {mod.lessons.map((les) => {
                    const isActive = les.id === activeLesson?.id;
                    const done = enrollment?.completedLessons?.includes(les.id);
                    return (
                      <button
                        key={les.id}
                        onClick={() => setActiveLessonId(les.id)}
                        className={`w-full px-4 py-2.5 text-left text-xs flex items-center justify-between transition-colors ${
                          isActive
                            ? 'bg-[#0F4C45]/30 text-white border-l-4 border-[#14B8A6] font-semibold'
                            : 'text-slate-300 hover:bg-slate-800/60'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 truncate pr-2">
                          {done ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                          ) : (
                            <Circle className="w-4 h-4 text-slate-500 shrink-0" />
                          )}
                          <span className="truncate">{les.title}</span>
                        </div>
                        <span className="font-mono text-[10px] text-slate-400 shrink-0">
                          {les.duration}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Certificate Modal */}
      {showCertificateModal && currentUser && enrollment?.certificateId && (
        <CertificateModal
          course={course}
          user={currentUser}
          certificateId={enrollment.certificateId}
          issueDate={enrollment.certificateIssuedAt}
          onClose={() => setShowCertificateModal(false)}
        />
      )}
    </div>
  );
};
