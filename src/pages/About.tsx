import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  GraduationCap,
  Award,
  Users,
  ShieldCheck,
  CheckCircle2,
  Video,
  Sparkles,
  ArrowRight,
  Target,
  Compass,
  MessageCircle,
} from 'lucide-react';

export const About: React.FC = () => {
  const { adminTeam, siteSettings } = useApp();
  const visibleTeam = adminTeam.filter((m) => m.active !== false);

  const values = [
    {
      title: 'Practical Project Execution',
      desc: 'No theoretical filler. Every curriculum is built around real enterprise codebases that you can deploy and showcase on your portfolio.',
      icon: Video,
    },
    {
      title: 'Bilingual Urdu & English Pacing',
      desc: 'Master advanced distributed systems, state machines, and modern design principles in natural language with industry English standards.',
      icon: Sparkles,
    },
    {
      title: 'Manual Bank Transfer Simplicity',
      desc: 'Eliminating credit card barriers. Transfer via 1-Link, Bank Alfalah, JazzCash, or EasyPaisa with instant human verification.',
      icon: ShieldCheck,
    },
    {
      title: 'Official Verifiable Accreditation',
      desc: 'Every certificate is backed by unique verification hashes and academic director endorsement.',
      icon: Award,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-20">
      {/* Hero Section */}
      <section className="text-center max-w-3xl mx-auto space-y-4 pt-6">
        <span className="px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-violet-600/10 text-violet-700 dark:text-violet-300">
          Our Vision & Heritage
        </span>
        <h1 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
          Pioneering World-Class Online Tech Education in Pakistan
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          SkillSwap was founded to bridge the gap between traditional academic curricula and modern high-paying global software engineering, product design, and AI development careers.
        </p>
      </section>

      {/* Mission & Vision (2 Rounded Cards per PRD Page 12) */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="p-8 rounded-3xl bg-[#F6F6F8] dark:bg-[#151517] border border-slate-200/80 dark:border-white/10 space-y-4 relative overflow-hidden">
          <div className="w-12 h-12 rounded-2xl bg-violet-600/10 text-violet-600 flex items-center justify-center">
            <Target className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
            Our Mission
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            To provide practical, rigorous, project-driven software masterclasses instructed in Urdu & English with zero barrier to entry, empowering every aspiring builder to master modern web, mobile, and AI architectures.
          </p>
        </div>

        <div className="p-8 rounded-3xl bg-[#F6F6F8] dark:bg-[#151517] border border-slate-200/80 dark:border-white/10 space-y-4 relative overflow-hidden">
          <div className="w-12 h-12 rounded-2xl bg-sky-600/10 text-sky-600 flex items-center justify-center">
            <Compass className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
            Our Vision
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            A thriving ecosystem where developers and designers possess the exact skills required by leading global tech companies, backed by transparent local payment methods and dedicated mentorship.
          </p>
        </div>
      </section>

      {/* Stats Numbers */}
      <section className="rounded-3xl p-8 sm:p-12 glass-panel border border-slate-200/80 dark:border-white/10 shadow-xl grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
        <div>
          <div className="text-3xl sm:text-5xl font-black text-violet-600 dark:text-violet-400">18K+</div>
          <div className="text-xs sm:text-sm font-semibold text-slate-500 mt-1">Students Taught</div>
        </div>
        <div>
          <div className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white">4.95</div>
          <div className="text-xs sm:text-sm font-semibold text-slate-500 mt-1">Average Student Rating</div>
        </div>
        <div>
          <div className="text-3xl sm:text-5xl font-black text-emerald-600 dark:text-emerald-400">95%</div>
          <div className="text-xs sm:text-sm font-semibold text-slate-500 mt-1">Curriculum Completion</div>
        </div>
        <div>
          <div className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white">{visibleTeam.length}</div>
          <div className="text-xs sm:text-sm font-semibold text-slate-500 mt-1">Core Leadership Team</div>
        </div>
      </section>

      {/* Why Choose Us: 4 Cards */}
      <section className="space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-violet-600">The SkillSwap Difference</span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            Why Thousands of Developers Choose Our Platform
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {values.map((v, i) => {
            const Icon = v.icon;
            return (
              <div
                key={i}
                className="p-6 rounded-3xl bg-[#F6F6F8] dark:bg-[#151517] border border-slate-200/80 dark:border-white/10 space-y-3"
              >
                <div className="w-10 h-10 rounded-2xl bg-violet-600/10 text-violet-600 flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">{v.title}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{v.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Core Leadership Team */}
      <section className="space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-violet-600">Core Leadership</span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            Meet the Core Team Behind SkillSwap
          </h2>
          <p className="text-xs text-slate-500">
            Our operational, academic, and student support excellence is led directly by our dedicated core leadership team.
          </p>
        </div>

        <div
          className={`grid gap-6 ${
            visibleTeam.length === 1
              ? 'grid-cols-1 max-w-md mx-auto'
              : visibleTeam.length === 2
              ? 'grid-cols-1 sm:grid-cols-2 max-w-3xl mx-auto'
              : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
          }`}
        >
          {visibleTeam.map((m) => (
            <div
              key={m.id}
              className="p-6 rounded-3xl bg-[#F6F6F8] dark:bg-[#151517] border border-slate-200/80 dark:border-white/10 flex items-start gap-4 hover:shadow-lg transition-all"
            >
              <img
                src={m.avatar}
                alt={m.name}
                className="w-16 h-16 rounded-2xl object-cover ring-2 ring-violet-500/30 shrink-0"
              />
              <div className="space-y-1.5 min-w-0">
                <div className="font-bold text-sm text-slate-900 dark:text-white">{m.name}</div>
                <div className="text-xs text-violet-600 dark:text-violet-400 font-semibold">{m.roleTitle}</div>
                {m.specialty && (
                  <div className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-violet-600/10 text-violet-700 dark:text-violet-300">
                    {m.specialty}
                  </div>
                )}
                {m.bio && (
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {m.bio}
                  </p>
                )}
                {m.email && (
                  <div className="text-[11px] text-slate-400 font-mono truncate">{m.email}</div>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Dedicated WhatsApp Mentor & Student Support Section */}
      <section className="rounded-3xl p-8 sm:p-10 glass-panel border border-emerald-500/30 dark:border-emerald-500/20 shadow-xl relative overflow-hidden bg-gradient-to-r from-emerald-500/5 via-transparent to-violet-500/5">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4 text-center lg:text-left flex-col lg:flex-row">
            <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-emerald-600 to-green-500 text-white flex items-center justify-center shadow-lg shadow-emerald-500/30 ring-8 ring-emerald-500/10 shrink-0">
              <MessageCircle className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <div className="flex items-center justify-center lg:justify-start gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[11px] uppercase tracking-wider font-extrabold text-emerald-600 dark:text-emerald-400">
                  Instant Admissions & Mentor Help
                </span>
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                Chat Directly with Our Academic Team on WhatsApp
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-xl">
                Have questions about bank transfer verification, course prerequisites, or roadmap guidance? Connect instantly with our dedicated WhatsApp advisor desk ({siteSettings.whatsappNumber || '+92 300 8472910'}).
              </p>
            </div>
          </div>

          <a
            href={`https://wa.me/${(siteSettings.whatsappNumber || '+923008472910').replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
              siteSettings.whatsappMessage || 'Hi SkillSwap! I would like to inquire about course enrollment and bank payment confirmation.'
            )}`}
            target="_blank"
            rel="noreferrer"
            className="px-7 py-3.5 rounded-full text-xs sm:text-sm font-extrabold bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-600 text-white shadow-xl shadow-emerald-600/25 flex items-center gap-2 hover:scale-105 transition-all shrink-0"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Open WhatsApp Chat</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </section>

      {/* CTA Box */}
      <section className="rounded-3xl p-8 sm:p-12 bg-gradient-to-tr from-violet-600 to-indigo-700 text-white text-center space-y-6 shadow-2xl">
        <div className="max-w-xl mx-auto space-y-2">
          <h2 className="text-2xl sm:text-4xl font-extrabold">Ready to Elevate Your Engineering Career?</h2>
          <p className="text-xs sm:text-sm text-violet-100">
            Enroll today via local bank transfer or JazzCash and get verified access within minutes.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            to="/courses"
            className="w-full sm:w-auto px-7 py-3 rounded-full font-bold text-xs sm:text-sm bg-white text-violet-900 hover:bg-violet-50 shadow-md transition-all"
          >
            Browse Masterclasses &rarr;
          </Link>
          <Link
            to="/contact"
            className="w-full sm:w-auto px-6 py-3 rounded-full font-semibold text-xs sm:text-sm bg-white/10 hover:bg-white/20 text-white transition-all"
          >
            Contact Admissions
          </Link>
        </div>
      </section>
    </div>
  );
};
