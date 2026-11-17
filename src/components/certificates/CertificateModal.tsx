import React, { useRef } from 'react';
import { Course, User } from '../../types';
import { Award, Download, Printer, X, CheckCircle, ShieldCheck } from 'lucide-react';

interface CertificateModalProps {
  course: Course;
  user: User;
  certificateId: string;
  issueDate?: string;
  onClose: () => void;
}

export const CertificateModal: React.FC<CertificateModalProps> = ({
  course,
  user,
  certificateId,
  issueDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }),
  onClose,
}) => {
  const certRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-4xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-white/10 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Top Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-500" />
            <span className="font-bold text-sm text-slate-800 dark:text-white">
              Official Verified Certificate of Completion
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-violet-600 hover:bg-violet-700 text-white shadow-sm transition-all"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save PDF</span>
            </button>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Certificate Preview Card */}
        <div className="p-6 overflow-y-auto flex items-center justify-center bg-slate-100 dark:bg-black/50">
          <div
            ref={certRef}
            className="w-full max-w-3xl aspect-[1.414/1] bg-white text-slate-900 p-8 sm:p-12 rounded-2xl shadow-xl border-8 border-double border-violet-900/20 relative flex flex-col justify-between overflow-hidden"
            style={{
              backgroundImage: 'radial-gradient(circle at 50% 50%, rgba(103, 80, 164, 0.03) 0%, transparent 80%)',
            }}
          >
            {/* Elegant corner accents */}
            <div className="absolute top-3 left-3 w-12 h-12 border-t-2 border-l-2 border-violet-800" />
            <div className="absolute top-3 right-3 w-12 h-12 border-t-2 border-r-2 border-violet-800" />
            <div className="absolute bottom-3 left-3 w-12 h-12 border-b-2 border-l-2 border-violet-800" />
            <div className="absolute bottom-3 right-3 w-12 h-12 border-b-2 border-r-2 border-violet-800" />

            {/* Certificate Header */}
            <div className="text-center space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-100 text-violet-800 text-[11px] font-bold tracking-widest uppercase mb-1">
                <ShieldCheck className="w-3.5 h-3.5 text-violet-700" />
                SkillSwap Global Accreditation
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold uppercase tracking-widest text-slate-900 font-serif">
                Certificate of Completion
              </h1>
              <p className="text-xs text-slate-500 uppercase tracking-widest">
                This is proudly and formally presented to
              </p>
            </div>

            {/* Recipient Name */}
            <div className="text-center my-4 py-2 border-b-2 border-dashed border-violet-300 max-w-lg mx-auto w-full">
              <span className="text-2xl sm:text-4xl font-serif font-black text-violet-950 tracking-wide">
                {user.name}
              </span>
            </div>

            {/* Achievement details */}
            <div className="text-center max-w-xl mx-auto space-y-2">
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                for successfully completing the rigorous syllabus, comprehensive practical assignments, and all instructional requirements for
              </p>
              <h2 className="text-base sm:text-xl font-bold text-slate-900">
                {course.title}
              </h2>
              <p className="text-xs text-slate-500">
                Course Duration: {course.durationHours} Hours • Total Lessons: {course.lessonsCount} Modules & Hands-on Projects
              </p>
            </div>

            {/* Certificate Footer / Signatures & Seal */}
            <div className="pt-6 border-t border-slate-200 grid grid-cols-3 items-end text-xs">
              {/* Instructor signature */}
              <div className="text-center space-y-1">
                <div className="font-serif italic text-base text-violet-900 font-bold border-b border-slate-300 pb-1">
                  Dr. Shahmeer Ahmed
                </div>
                <div className="text-[10px] text-slate-500 uppercase">Lead Instructor</div>
              </div>

              {/* Official SkillSwap Gold Seal */}
              <div className="flex flex-col items-center justify-center">
                <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-amber-400 via-amber-300 to-yellow-500 shadow-md flex items-center justify-center text-amber-950 border-2 border-amber-600">
                  <Award className="w-8 h-8" />
                </div>
                <span className="text-[9px] font-bold text-amber-800 uppercase tracking-tighter mt-1">
                  Verified Seal
                </span>
              </div>

              {/* Director signature */}
              <div className="text-center space-y-1">
                <div className="font-serif italic text-base text-violet-900 font-bold border-b border-slate-300 pb-1">
                  Bakhtawar Noor
                </div>
                <div className="text-[10px] text-slate-500 uppercase">Academic Director</div>
              </div>
            </div>

            {/* Verification Credentials */}
            <div className="mt-4 pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400">
              <span>Verification ID: <strong className="text-slate-600">{certificateId}</strong></span>
              <span>Issued On: {issueDate}</span>
              <span className="flex items-center gap-1 text-emerald-600 font-medium">
                <CheckCircle className="w-3 h-3" /> Blockchain Verified
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
