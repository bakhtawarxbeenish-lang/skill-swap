import React, { useState, useRef, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import confetti from 'canvas-confetti';
import {
  Play,
  Pause,
  RotateCcw,
  RotateCw,
  Volume2,
  VolumeX,
  Maximize,
  CheckCircle2,
  Circle,
  FileText,
  Code2,
  Download,
  Award,
  ArrowLeft,
  ChevronRight,
  BookOpen,
  Sparkles,
  MessageCircle,
  Share2,
} from 'lucide-react';
import { CertificateModal } from '../components/certificates/CertificateModal';

export const Learn: React.FC = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();
  const { courses, enrollments, currentUser, markLessonComplete, isEnrolled, showToast } = useApp();

  const course = courses.find((c) => c.id === courseId);
  const enrollment = enrollments.find((e) => e.userId === currentUser?.uid && e.courseId === courseId);

  // Video and Active Lesson state
  const firstLesson = course?.modules?.[0]?.lessons?.[0];
  const [activeLessonId, setActiveLessonId] = useState<string>(firstLesson?.id || '');
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [activeTab, setActiveTab] = useState<'notes' | 'resources' | 'discussion'>('notes');
  const [showCertificateModal, setShowCertificateModal] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);

  // Find active lesson & module
  let activeLesson = firstLesson;
  let activeModuleTitle = '';
  if (course?.modules) {
    for (const mod of course.modules) {
      const found = mod.lessons.find((l) => l.id === activeLessonId);
      if (found) {
        activeLesson = found;
        activeModuleTitle = mod.title;
        break;
      }
    }
  }

  // Check enrollment
  useEffect(() => {
    if (course && !isEnrolled(course.id)) {
      showToast('Please enroll in this course first to access full video lessons.', 'info');
    }
  }, [course, isEnrolled]);

  const handlePlayPause = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play();
      setIsPlaying(true);
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    if (videoRef.current) {
      videoRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const handleSkip = (seconds: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime = Math.min(
        Math.max(0, videoRef.current.currentTime + seconds),
        duration
      );
    }
  };

  const handleSpeedChange = (speed: number) => {
    setPlaybackSpeed(speed);
    if (videoRef.current) {
      videoRef.current.playbackRate = speed;
    }
  };

  const handleToggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleFullScreen = () => {
    if (videoRef.current) {
      if (videoRef.current.requestFullscreen) {
        videoRef.current.requestFullscreen();
      }
    }
  };

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = Math.floor(secs % 60);
    return `${mins}:${remainingSecs < 10 ? '0' : ''}${remainingSecs}`;
  };

  const handleCompleteActiveLesson = () => {
    if (!course || !activeLesson) return;
    markLessonComplete(course.id, activeLesson.id);

    // Trigger celebratory confetti
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#6750A4', '#D0BCFF', '#10B981', '#38BDF8'],
    });

    showToast(`Lesson "${activeLesson.title}" completed!`, 'success');
  };

  if (!course) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-xl font-bold">Course not found</h2>
        <Link to="/courses" className="text-xs font-semibold text-violet-600 underline">
          Browse Courses
        </Link>
      </div>
    );
  }

  const isCompleted = enrollment?.completedLessons?.includes(activeLesson?.id || '') || false;
  const progressPercent = enrollment?.progress || 0;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Top Learning Navigation Bar */}
      <header className="h-16 px-4 sm:px-6 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between gap-4 sticky top-0 z-30 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <Link
            to="/account?tab=courses"
            className="w-9 h-9 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-300 hover:text-white transition-colors"
            title="Back to Student Portal"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="max-w-md sm:max-w-lg truncate">
            <div className="text-[11px] text-slate-400 font-medium truncate">
              {course.title}
            </div>
            <div className="font-bold text-xs sm:text-sm text-white truncate">
              {activeLesson?.title || 'Interactive Lesson'}
            </div>
          </div>
        </div>

        {/* Progress & Mark Complete Action */}
        <div className="flex items-center gap-3 sm:gap-5">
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
            className={`px-4 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm ${
              isCompleted
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                : 'bg-violet-600 hover:bg-violet-500 text-white'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{isCompleted ? 'Completed' : 'Mark as Complete'}</span>
          </button>
        </div>
      </header>

      {/* Main Workspace: Video + Sidebar */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
        {/* Left Column: Video Player & Tabs */}
        <div className="lg:col-span-8 xl:col-span-9 flex flex-col bg-black">
          {/* Video Player Box */}
          <div className="relative aspect-video w-full bg-black flex items-center justify-center group overflow-hidden">
            <video
              ref={videoRef}
              src={activeLesson?.videoUrl || course.introVideoUrl}
              onTimeUpdate={handleTimeUpdate}
              onLoadedMetadata={handleLoadedMetadata}
              onClick={handlePlayPause}
              className="w-full h-full object-contain cursor-pointer"
            />

            {/* Custom Video Control Overlay */}
            <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-95 group-hover:opacity-100 transition-opacity space-y-2">
              {/* Timeline seek bar */}
              <input
                type="range"
                min="0"
                max={duration || 100}
                value={currentTime}
                onChange={handleSeek}
                className="w-full h-1.5 bg-slate-700 accent-violet-500 rounded-lg cursor-pointer"
              />

              <div className="flex items-center justify-between text-xs text-white">
                <div className="flex items-center gap-3">
                  <button
                    onClick={handlePlayPause}
                    className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors"
                  >
                    {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                  </button>

                  <button
                    onClick={() => handleSkip(-10)}
                    className="text-slate-300 hover:text-white transition-colors"
                    title="Rewind 10s"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleSkip(10)}
                    className="text-slate-300 hover:text-white transition-colors"
                    title="Forward 10s"
                  >
                    <RotateCw className="w-4 h-4" />
                  </button>

                  <button
                    onClick={handleToggleMute}
                    className="text-slate-300 hover:text-white transition-colors"
                  >
                    {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </button>

                  <span className="font-mono text-[11px] text-slate-300">
                    {formatTime(currentTime)} / {formatTime(duration)}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  {/* Playback speed buttons */}
                  <div className="flex items-center gap-1 bg-white/10 px-2 py-0.5 rounded-full text-[11px] font-semibold">
                    {[1, 1.25, 1.5, 2].map((sp) => (
                      <button
                        key={sp}
                        onClick={() => handleSpeedChange(sp)}
                        className={`px-1.5 py-0.5 rounded ${
                          playbackSpeed === sp ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {sp}x
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={handleFullScreen}
                    className="text-slate-300 hover:text-white"
                    title="Fullscreen"
                  >
                    <Maximize className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Under-video Tabs & Content */}
          <div className="p-6 bg-slate-900 flex-1 space-y-4">
            <div className="flex items-center gap-6 border-b border-slate-800 pb-3 text-xs font-semibold">
              <button
                onClick={() => setActiveTab('notes')}
                className={`pb-3 -mb-3 transition-colors ${
                  activeTab === 'notes' ? 'border-b-2 border-violet-500 text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Lesson Notes & Architecture
              </button>
              <button
                onClick={() => setActiveTab('resources')}
                className={`pb-3 -mb-3 transition-colors ${
                  activeTab === 'resources' ? 'border-b-2 border-violet-500 text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Downloadable Resources ({activeLesson?.resources?.length || 0})
              </button>
              <button
                onClick={() => setActiveTab('discussion')}
                className={`pb-3 -mb-3 transition-colors ${
                  activeTab === 'discussion' ? 'border-b-2 border-violet-500 text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Q&A Discussion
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
                  <div className="font-bold text-violet-400 text-xs uppercase tracking-wider">
                    Key Practical Takeaways
                  </div>
                  <ul className="list-disc list-inside space-y-1 text-slate-300 text-xs">
                    <li>Always decouple domain business rules from presentation view components.</li>
                    <li>Verify payment states server-side before activating digital enrollments.</li>
                    <li>Utilize responsive CSS variable tokens for smooth dark/light transitions.</li>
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
                        <FileText className="w-5 h-5 text-violet-400" />
                        <div>
                          <div className="font-semibold text-white">{res.title}</div>
                          <div className="text-[11px] text-slate-400">{res.size || 'External Link'}</div>
                        </div>
                      </div>
                      <a
                        href={res.url}
                        className="px-3.5 py-1.5 rounded-full bg-violet-600 hover:bg-violet-700 text-white font-semibold flex items-center gap-1 transition-colors"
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
                  <div className="pl-4 border-l-2 border-violet-500 pt-1 text-violet-300">
                    <strong>Dr. Shahmeer (Instructor):</strong> Yes! Validate mime-type and size limits (5MB) on the server first before committing.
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
            {course.modules?.map((mod, modIdx) => (
              <div key={mod.id} className="py-2">
                <div className="px-4 py-2 text-xs font-bold text-violet-400">
                  {mod.title}
                </div>
                <div className="space-y-0.5">
                  {mod.lessons.map((les) => {
                    const isActive = les.id === activeLessonId;
                    const done = enrollment?.completedLessons?.includes(les.id);
                    return (
                      <button
                        key={les.id}
                        onClick={() => {
                          setActiveLessonId(les.id);
                          setIsPlaying(false);
                        }}
                        className={`w-full px-4 py-2.5 text-left text-xs flex items-center justify-between transition-colors ${
                          isActive
                            ? 'bg-violet-600/20 text-white border-l-4 border-violet-500 font-semibold'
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
