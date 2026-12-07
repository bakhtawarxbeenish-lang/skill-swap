import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { CourseCard } from '../components/courses/CourseCard';
import { TeamMarqueeTray } from '../components/team/TeamMarqueeTray';
import {
  Sparkles,
  ArrowRight,
  Video,
  Users,
  Star,
  CheckCircle2,
  ChevronDown,
  Layers,
  Send,
} from 'lucide-react';

export const Home: React.FC = () => {
  const { courses, categories, siteSettings, adminTeam, showToast } = useApp();
  const [emailInput, setEmailInput] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const featuredCourses = courses.filter((c) => c.isFeatured && c.status === 'published');
  const visibleTeam = adminTeam.filter((m) => m.active !== false);

  const faqs = [
    {
      q: 'How does manual bank transfer and JazzCash payment work?',
      a: 'When you proceed to checkout, you will see our verified Bank Alfalah IBAN, JazzCash, and EasyPaisa account numbers. Transfer the fee through your banking app or wallet, upload the screenshot/receipt and enter your 12-digit Transaction ID. Our admin team verifies and unlocks your course within minutes!',
    },
    {
      q: 'Are the courses taught in Urdu or English?',
      a: 'Our courses are primarily instructed in natural bilingual Urdu & English (Hinglish/Urdish) with industry standard English coding terminology, making complex software concepts crystal clear.',
    },
    {
      q: 'Will I receive a verifiable Certificate of Completion?',
      a: 'Yes! Once you reach 100% completion by watching all curriculum lessons and assignments, an official certificate with a unique Verification ID, instructor signature, and seal is automatically unlocked.',
    },
    {
      q: 'Can I re-upload a receipt if my payment was marked as rejected?',
      a: 'Absolutely. If an admin rejects an order (for instance, due to a blurry screenshot or amount mismatch), you will see the exact rejection reason in your Account Orders tab along with a direct "Re-upload Screenshot" button.',
    },
    {
      q: 'How long do I have access to the purchased courses?',
      a: 'You receive full lifetime access to all course modules, updates, resources, and downloadable project materials.',
    },
  ];

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim()) return;
    showToast('Subscribed! Welcome to the SkillSwap Weekly Tech Digest.', 'success');
    setEmailInput('');
  };

  return (
    <div className="space-y-20 pb-10">
      {/* Hero Section */}
      <section className="relative pt-6 sm:pt-12 overflow-hidden">
        {/* Soft dynamic ambient background blur */}
        <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-gradient-to-r from-[#0F4C45]/10 via-[#14B8A6]/15 to-[#E7F3F0]/40 rounded-full blur-3xl -z-10 pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Hero Left Content */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#E7F3F0] dark:bg-[#0F4C45]/30 border border-[#D0E5E0] dark:border-[#14B8A6]/25 text-[#0F4C45] dark:text-[#2DD4BF] text-xs font-semibold backdrop-blur-md">
                <Sparkles className="w-4 h-4 text-[#14B8A6]" />
                <span>Next-Gen Learning Platform with Bank Verification</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#1E282A] dark:text-white leading-[1.15]">
                {siteSettings.heroHeadline?.includes('Tech & Design') ? (
                  <>
                    {siteSettings.heroHeadline.split('Tech & Design')[0]}
                    <span className="text-[#0F4C45] dark:text-[#2DD4BF]">
                      Tech &amp; Design
                    </span>
                    {siteSettings.heroHeadline.split('Tech & Design')[1]}
                  </>
                ) : (
                  siteSettings.heroHeadline ||
                  'Master High-Impact Tech & Design with Industry Leaders.'
                )}
              </h1>

              <p className="text-base sm:text-lg text-[#4B5B5E] dark:text-slate-300 leading-relaxed max-w-2xl mx-auto lg:mx-0">
                {siteSettings.heroSubheadline}
              </p>

              {/* Action buttons */}
              <div className="flex flex-col sm:flex-row items-center gap-3 pt-2 justify-center lg:justify-start">
                <Link
                  to="/services"
                  className="w-full sm:w-auto px-7 py-3.5 rounded-full font-bold text-sm bg-[#0F4C45] hover:bg-[#0B3B36] dark:bg-[#14B8A6] dark:text-[#042F2C] dark:hover:bg-[#2DD4BF] text-white shadow-lg shadow-[#0F4C45]/20 flex items-center justify-center gap-2 transition-all hover:scale-105"
                >
                  <span>Explore Services &amp; Courses</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  to="/instructor"
                  className="w-full sm:w-auto px-6 py-3.5 rounded-full font-semibold text-sm bg-[#E7F3F0] hover:bg-[#D5ECE6] dark:bg-white/10 dark:hover:bg-white/15 text-[#0F4C45] dark:text-white border border-[#D0E5E0] dark:border-white/10 transition-all flex items-center justify-center gap-2"
                >
                  <Users className="w-4 h-4 text-[#14B8A6]" />
                  <span>Become an Instructor</span>
                </Link>
              </div>

              {/* Guarantees checklist */}
              <div className="pt-4 flex flex-wrap items-center justify-center lg:justify-start gap-4 sm:gap-6 text-xs text-[#4B5B5E] dark:text-slate-400 font-medium">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#14B8A6]" /> Lifetime Updates
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#14B8A6]" /> Verifiable Certificates
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#14B8A6]" /> Fast Bank Approval
                </span>
              </div>
            </div>

            {/* Hero Right Visual Glass Card */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto max-w-md rounded-3xl p-6 bg-[#E7F3F0]/80 dark:bg-[#132220] border border-[#D0E5E0] dark:border-white/10 shadow-2xl space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-[#D0E5E0] dark:border-white/10">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-rose-500" />
                    <span className="w-3 h-3 rounded-full bg-amber-500" />
                    <span className="w-3 h-3 rounded-full bg-[#14B8A6]" />
                  </div>
                  <span className="text-[11px] font-bold text-[#0F4C45] dark:text-[#2DD4BF] uppercase tracking-wider">
                    Interactive Player Preview
                  </span>
                </div>

                <div className="relative rounded-2xl overflow-hidden aspect-video shadow-md">
                  <img
                    src="https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600&auto=format&fit=crop&q=80"
                    alt="Course Preview"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-[#0F4C45]/35 flex items-center justify-center">
                    <div className="w-12 h-12 rounded-full bg-white/95 text-[#0F4C45] flex items-center justify-center shadow-lg transform hover:scale-110 transition-transform">
                      <Video className="w-6 h-6 ml-0.5" />
                    </div>
                  </div>
                </div>

                {/* Floating mini stats inside card */}
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div className="p-3 rounded-2xl bg-white dark:bg-white/5 border border-[#D0E5E0] dark:border-white/5">
                    <div className="text-xl font-bold text-[#1E282A] dark:text-white">18,500+</div>
                    <div className="text-[11px] text-[#4B5B5E] dark:text-slate-400">Graduated Students</div>
                  </div>
                  <div className="p-3 rounded-2xl bg-white dark:bg-white/5 border border-[#D0E5E0] dark:border-white/5">
                    <div className="text-xl font-bold text-amber-500 flex items-center gap-1">
                      4.95 <Star className="w-4 h-4 fill-current" />
                    </div>
                    <div className="text-[11px] text-[#4B5B5E] dark:text-slate-400">Average Rating</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Bar — Prominent Deep Sea Green Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="rounded-3xl p-6 sm:p-8 bg-[#0F4C45] text-white shadow-lg grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div>
            <div className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              18K+
            </div>
            <div className="text-xs sm:text-sm text-[#E7F3F0] mt-1 font-medium">
              Active Learners
            </div>
          </div>
          <div>
            <div className="text-3xl sm:text-4xl font-extrabold text-[#2DD4BF] tracking-tight">
              95%
            </div>
            <div className="text-xs sm:text-sm text-[#E7F3F0] mt-1 font-medium">
              Course Completion
            </div>
          </div>
          <div>
            <div className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              {visibleTeam.length}
            </div>
            <div className="text-xs sm:text-sm text-[#E7F3F0] mt-1 font-medium">
              Core Academic Team
            </div>
          </div>
          <div>
            <div className="text-3xl sm:text-4xl font-extrabold text-[#2DD4BF] tracking-tight">
              &lt; 30 min
            </div>
            <div className="text-xs sm:text-sm text-[#E7F3F0] mt-1 font-medium">
              Average Bank Approval
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
          <span className="px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#E7F3F0] dark:bg-[#0F4C45]/30 text-[#0F4C45] dark:text-[#2DD4BF]">
            Simple &amp; Transparent Flow
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#1E282A] dark:text-white tracking-tight">
            How It Works in 3 Simple Steps
          </h2>
          <p className="text-sm text-[#4B5B5E] dark:text-slate-400">
            Enroll without international credit card hurdles. Pay directly via your local bank or mobile wallet.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Step 1 */}
          <div className="rounded-3xl p-6 sm:p-8 bg-[#E7F3F0]/65 dark:bg-[#132220] border border-[#D0E5E0] dark:border-white/10 relative space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-[#0F4C45] text-white flex items-center justify-center font-bold text-lg shadow-md">
              1
            </div>
            <h3 className="text-lg font-bold text-[#1E282A] dark:text-white">
              Choose Course &amp; Checkout
            </h3>
            <p className="text-xs sm:text-sm text-[#4B5B5E] dark:text-slate-400 leading-relaxed">
              Explore our curriculum, watch free video preview lessons, and proceed to checkout with coupon discounts.
            </p>
          </div>

          {/* Step 2 */}
          <div className="rounded-3xl p-6 sm:p-8 bg-[#E7F3F0]/65 dark:bg-[#132220] border border-[#D0E5E0] dark:border-white/10 relative space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-[#14B8A6] text-white flex items-center justify-center font-bold text-lg shadow-md">
              2
            </div>
            <h3 className="text-lg font-bold text-[#1E282A] dark:text-white">
              Bank / Wallet Transfer &amp; Proof
            </h3>
            <p className="text-xs sm:text-sm text-[#4B5B5E] dark:text-slate-400 leading-relaxed">
              Transfer fee to Bank Alfalah, JazzCash, or EasyPaisa. Upload your slip/screenshot and input your 12-digit TID.
            </p>
          </div>

          {/* Step 3 */}
          <div className="rounded-3xl p-6 sm:p-8 bg-[#E7F3F0]/65 dark:bg-[#132220] border border-[#D0E5E0] dark:border-white/10 relative space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-[#0F4C45] text-white flex items-center justify-center font-bold text-lg shadow-md">
              3
            </div>
            <h3 className="text-lg font-bold text-[#1E282A] dark:text-white">
              Admin Approval &amp; Learn!
            </h3>
            <p className="text-xs sm:text-sm text-[#4B5B5E] dark:text-slate-400 leading-relaxed">
              Our 5 authorized administrators verify the transfer, unlock your course immediately, and provide verifiable certification upon completion.
            </p>
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#14B8A6] dark:text-[#2DD4BF]">
              Specialized Tracks
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1E282A] dark:text-white tracking-tight mt-1">
              Browse by Industry Domain
            </h2>
          </div>
          <Link
            to="/services"
            className="text-xs font-bold text-[#0F4C45] dark:text-[#2DD4BF] hover:underline flex items-center gap-1"
          >
            Explore all services &amp; tracks <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/courses?category=${cat.id}`}
              className="p-6 rounded-3xl bg-[#E7F3F0]/65 dark:bg-[#132220] border border-[#D0E5E0] dark:border-white/10 hover:border-[#0F4C45]/50 hover:-translate-y-1 transition-all duration-300 group flex items-start gap-4"
            >
              <div className="w-12 h-12 rounded-2xl bg-[#0F4C45]/10 dark:bg-[#0F4C45]/40 text-[#0F4C45] dark:text-[#2DD4BF] flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                <Layers className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-base text-[#1E282A] dark:text-white group-hover:text-[#0F4C45] dark:group-hover:text-[#2DD4BF] transition-colors">
                    {cat.name}
                  </h3>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white dark:bg-white/10 text-[#0F4C45] dark:text-slate-300">
                    {cat.courseCount} courses
                  </span>
                </div>
                <p className="text-xs text-[#4B5B5E] dark:text-slate-400 leading-relaxed line-clamp-2">
                  {cat.description}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Courses */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#14B8A6] dark:text-[#2DD4BF]">
              Top Rated
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1E282A] dark:text-white tracking-tight mt-1">
              Featured Masterclasses
            </h2>
          </div>
          <Link
            to="/services"
            className="text-xs font-bold text-[#0F4C45] dark:text-[#2DD4BF] hover:underline flex items-center gap-1"
          >
            See full Services catalog &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredCourses.map((c) => (
            <CourseCard key={c.id} course={c} />
          ))}
        </div>
      </section>

      {/* Team Preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-10">
          <span className="px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#E7F3F0] dark:bg-[#0F4C45]/30 text-[#0F4C45] dark:text-[#2DD4BF]">
            Dedicated Academic Leadership
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1E282A] dark:text-white tracking-tight">
            Meet the Core Team Behind SkillSwap
          </h2>
          <p className="text-xs sm:text-sm text-[#4B5B5E] dark:text-slate-400">
            Every curriculum, video lesson, bank transfer verification, and student inquiry is handled with highest industry standards.
          </p>
        </div>

        <TeamMarqueeTray />
      </section>

      {/* FAQ Accordion */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6">
        <div className="text-center space-y-3 mb-10">
          <span className="text-xs font-bold uppercase tracking-wider text-[#14B8A6] dark:text-[#2DD4BF]">
            Got Questions?
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1E282A] dark:text-white tracking-tight">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={idx}
                className="rounded-2xl bg-[#E7F3F0]/65 dark:bg-[#132220] border border-[#D0E5E0] dark:border-white/10 overflow-hidden transition-all"
              >
                <button
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full p-4 sm:p-5 text-left flex items-center justify-between gap-4 font-bold text-sm text-[#1E282A] dark:text-white"
                >
                  <span>{faq.q}</span>
                  <ChevronDown className={`w-4 h-4 text-[#0F4C45] dark:text-[#2DD4BF] transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                {isOpen && (
                  <div className="px-4 sm:px-5 pb-5 text-xs sm:text-sm text-[#4B5B5E] dark:text-slate-300 leading-relaxed border-t border-[#D0E5E0] dark:border-white/5 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Newsletter */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="rounded-3xl p-8 sm:p-12 bg-[#0F4C45] text-white text-center space-y-5 relative overflow-hidden shadow-xl">
          <div className="max-w-xl mx-auto space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              Join 40,000+ Builders Receiving Free Weekly Tutorials
            </h2>
            <p className="text-xs sm:text-sm text-[#E7F3F0]">
              Get notified of new course releases, promo coupons, and engineering deep dives. No spam, ever.
            </p>
          </div>

          <form onSubmit={handleNewsletterSubmit} className="max-w-md mx-auto flex items-center gap-2">
            <input
              type="email"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              placeholder="Enter your email address"
              required
              className="flex-1 px-4 py-3 rounded-full text-xs sm:text-sm bg-white text-[#1E282A] border border-white/20 focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
            />
            <button
              type="submit"
              className="px-5 py-3 rounded-full bg-[#14B8A6] hover:bg-[#0D9488] text-white font-bold text-xs sm:text-sm flex items-center gap-1.5 shadow-md transition-all shrink-0"
            >
              <span>Subscribe</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      </section>
    </div>
  );
};
