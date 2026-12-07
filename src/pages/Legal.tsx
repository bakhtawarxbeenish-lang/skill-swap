import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { ShieldCheck, FileText, RotateCcw } from 'lucide-react';

export const Legal: React.FC = () => {
  const location = useLocation();
  const path = location.pathname;

  let pageType = 'privacy';
  if (path.includes('terms')) pageType = 'terms';
  if (path.includes('refund')) pageType = 'refund';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      {/* Navigation tabs between legal pages */}
      <div className="flex items-center gap-2 p-1.5 rounded-full bg-[#E7F3F0] dark:bg-[#132220] border border-[#D0E5E0] dark:border-white/10 w-fit mx-auto text-xs font-semibold">
        <Link
          to="/privacy"
          className={`px-4 py-1.5 rounded-full transition-all ${
            pageType === 'privacy' ? 'bg-[#0F4C45] text-white shadow-sm' : 'text-[#1E282A] dark:text-slate-300'
          }`}
        >
          Privacy Policy
        </Link>
        <Link
          to="/terms"
          className={`px-4 py-1.5 rounded-full transition-all ${
            pageType === 'terms' ? 'bg-[#0F4C45] text-white shadow-sm' : 'text-[#1E282A] dark:text-slate-300'
          }`}
        >
          Terms of Service
        </Link>
        <Link
          to="/refund"
          className={`px-4 py-1.5 rounded-full transition-all ${
            pageType === 'refund' ? 'bg-[#0F4C45] text-white shadow-sm' : 'text-[#1E282A] dark:text-slate-300'
          }`}
        >
          Refund & Payment Policy
        </Link>
      </div>

      <div className="p-8 sm:p-12 rounded-3xl bg-[#E7F3F0]/65 dark:bg-[#132220] border border-[#D0E5E0] dark:border-white/10 space-y-6 text-xs sm:text-sm text-[#4B5B5E] dark:text-slate-300 leading-relaxed">
        {pageType === 'privacy' && (
          <>
            <div className="flex items-center gap-3 pb-4 border-b border-[#D0E5E0] dark:border-white/5">
              <ShieldCheck className="w-8 h-8 text-[#0F4C45] dark:text-[#2DD4BF] shrink-0" />
              <div>
                <h1 className="text-2xl font-extrabold text-[#1E282A] dark:text-white">Privacy Policy</h1>
                <p className="text-xs text-[#4B5B5E] dark:text-slate-400">Effective Date: November 2026</p>
              </div>
            </div>

            <h2 className="text-base font-bold text-[#1E282A] dark:text-white">1. Information We Collect</h2>
            <p>
              When creating an account, enrolling in a course, or submitting a payment screenshot, SkillSwap Academy collects your full name, email address, phone/WhatsApp number, city, and transaction reference details. Payment screenshots are securely stored in private storage rules accessible strictly by our authorized admin desk and you.
            </p>

            <h2 className="text-base font-bold text-[#1E282A] dark:text-white">2. Purpose of Data Processing</h2>
            <p>
              Your contact and transaction data is utilized solely to reconcile bank transfers, unlock digital curriculum access, generate verified course completion certificates, and deliver crucial syllabus updates.
            </p>

            <h2 className="text-base font-bold text-[#1E282A] dark:text-white">3. Zero Third-Party Advertising</h2>
            <p>
              We do not sell, rent, or trade your personal data with third-party advertisers or external telemarketing entities.
            </p>
          </>
        )}

        {pageType === 'terms' && (
          <>
            <div className="flex items-center gap-3 pb-4 border-b border-[#D0E5E0] dark:border-white/5">
              <FileText className="w-8 h-8 text-[#0F4C45] dark:text-[#2DD4BF] shrink-0" />
              <div>
                <h1 className="text-2xl font-extrabold text-[#1E282A] dark:text-white">Terms of Service</h1>
                <p className="text-xs text-[#4B5B5E] dark:text-slate-400">Effective Date: November 2026</p>
              </div>
            </div>

            <h2 className="text-base font-bold text-slate-900 dark:text-white">1. Single Student Educational License</h2>
            <p>
              Enrollment grants an individual, non-transferable lifetime license to stream instructional videos, access code repositories, and download course assets. Sharing account credentials across multiple individuals is strictly prohibited.
            </p>

            <h2 className="text-base font-bold text-slate-900 dark:text-white">2. Course Material Ownership</h2>
            <p>
              All video lectures, project starter files, and documentation are proprietary intellectual property of SkillSwap Academy and its licensed instructors.
            </p>

            <h2 className="text-base font-bold text-slate-900 dark:text-white">3. Certificate Verification</h2>
            <p>
              Certificates of completion are issued strictly to the registered account holder upon 100% completion of video lessons and verification of practical course work.
            </p>
          </>
        )}

        {pageType === 'refund' && (
          <>
            <div className="flex items-center gap-3 pb-4 border-b border-slate-200/60 dark:border-white/5">
              <RotateCcw className="w-8 h-8 text-emerald-600 shrink-0" />
              <div>
                <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                  Manual Bank Transfer & Refund Policy
                </h1>
                <p className="text-xs text-slate-500">Effective Date: November 2026</p>
              </div>
            </div>

            <h2 className="text-base font-bold text-slate-900 dark:text-white">1. Bank Transfer Verification Guarantee</h2>
            <p>
              Once you transfer course fees via Bank Alfalah 1-Link, JazzCash, or EasyPaisa and submit the transaction receipt, our administrative desk verifies the record. If an order is rejected due to illegible screenshots or wrong TID, you have unlimited re-upload attempts.
            </p>

            <h2 className="text-base font-bold text-slate-900 dark:text-white">2. 7-Day Satisfaction Refund Window</h2>
            <p>
              If a student is not satisfied with the course quality within 7 days of course approval and has completed less than 25% of the curriculum, they can request a full refund to their original bank or wallet account by emailing support@skillswap.edu or reaching out on WhatsApp.
            </p>

            <h2 className="text-base font-bold text-slate-900 dark:text-white">3. Refund Processing Time</h2>
            <p>
              Approved refunds are disbursed via 1-Link IBFT or mobile wallet reversal within 2 to 3 business days, and the order will reflect as 'cancelled/refunded' in the student portal.
            </p>
          </>
        )}
      </div>
    </div>
  );
};
