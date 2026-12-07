import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { TeamMarqueeTray } from '../components/team/TeamMarqueeTray';
import {
  Award,
  ShieldCheck,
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
        <span className="px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#E7F3F0] dark:bg-[#0F4C45]/30 text-[#0F4C45] dark:text-[#2DD4BF]">
          Our Vision &amp; Heritage
        </span>
        <h1 className="text-3xl sm:text-5xl font-black text-[#1E282A] dark:text-white tracking-tight">
          Pioneering World-Class Online Tech Education in Pakistan
        </h1>
        <p className="text-sm sm:text-base text-[#4B5B5E] dark:text-slate-300 leading-relaxed">
          SkillSwap was founded to bridge the gap between traditional academic curricula and modern high-paying global software engineering, product design, and AI development careers.
        </p>
      </section>

      {/* Mission & Vision */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="p-8 rounded-3xl bg-[#E7F3F0]/65 dark:bg-[#132220] border border-[#D0E5E0] dark:border-white/10 space-y-4 relative overflow-hidden">
          <div className="w-12 h-12 rounded-2xl bg-[#0F4C45] text-white flex items-center justify-center shadow-sm">
            <Target className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-extrabold text-[#1E282A] dark:text-white">
            Our Mission
          </h2>
          <p className="text-xs sm:text-sm text-[#4B5B5E] dark:text-slate-300 leading-relaxed">
            To provide practical, rigorous, project-driven software masterclasses instructed in Urdu &amp; English with zero barrier to entry, empowering every aspiring builder to master modern web, mobile, and AI architectures.
          </p>
        </div>

        <div className="p-8 rounded-3xl bg-[#E7F3F0]/65 dark:bg-[#132220] border border-[#D0E5E0] dark:border-white/10 space-y-4 relative overflow-hidden">
          <div className="w-12 h-12 rounded-2xl bg-[#14B8A6] text-white flex items-center justify-center shadow-sm">
            <Compass className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-extrabold text-[#1E282A] dark:text-white">
            Our Vision
          </h2>
          <p className="text-xs sm:text-sm text-[#4B5B5E] dark:text-slate-300 leading-relaxed">
            A thriving ecosystem where developers and designers possess the exact skills required by leading global tech companies, backed by transparent local payment methods and dedicated mentorship.
          </p>
        </div>
      </section>

      {/* Stats Numbers */}
      <section className="rounded-3xl p-8 sm:p-12 bg-[#0F4C45] text-white shadow-xl grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
        <div>
          <div className="text-3xl sm:text-5xl font-black text-[#2DD4BF]">18K+</div>
          <div className="text-xs sm:text-sm font-semibold text-[#E7F3F0] mt-1">Students Taught</div>
        </div>
        <div>
          <div className="text-3xl sm:text-5xl font-black text-white">4.95</div>
          <div className="text-xs sm:text-sm font-semibold text-[#E7F3F0] mt-1">Average Student Rating</div>
        </div>
        <div>
          <div className="text-3xl sm:text-5xl font-black text-[#2DD4BF]">95%</div>
          <div className="text-xs sm:text-sm font-semibold text-[#E7F3F0] mt-1">Curriculum Completion</div>
        </div>
        <div>
          <div className="text-3xl sm:text-5xl font-black text-white">{visibleTeam.length}</div>
          <div className="text-xs sm:text-sm font-semibold text-[#E7F3F0] mt-1">Core Leadership Team</div>
        </div>
      </section>

      {/* Why Choose Us: 4 Cards */}
      <section className="space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-[#14B8A6] dark:text-[#2DD4BF]">
            The SkillSwap Difference
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1E282A] dark:text-white">
            Why Thousands of Developers Choose Our Platform
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {values.map((v, i) => {
            const Icon = v.icon;
            return (
              <div
                key={i}
                className="p-6 rounded-3xl bg-[#E7F3F0]/65 dark:bg-[#132220] border border-[#D0E5E0] dark:border-white/10 space-y-3"
              >
                <div className="w-10 h-10 rounded-2xl bg-[#0F4C45]/10 dark:bg-[#0F4C45]/40 text-[#0F4C45] dark:text-[#2DD4BF] flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-sm text-[#1E282A] dark:text-white">{v.title}</h3>
                <p className="text-xs text-[#4B5B5E] dark:text-slate-400 leading-relaxed">{v.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Core Leadership Team */}
      <section className="space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-[#14B8A6] dark:text-[#2DD4BF]">
            Core Leadership
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1E282A] dark:text-white">
            Meet the Core Team Behind SkillSwap
          </h2>
          <p className="text-xs text-[#4B5B5E] dark:text-slate-400">
            Our operational, academic, and student support excellence is led directly by our dedicated core leadership team.
          </p>
        </div>

        <TeamMarqueeTray />
      </section>

      {/* Dedicated WhatsApp Mentor & Student Support Section */}
      <section className="rounded-3xl p-8 sm:p-10 bg-[#E7F3F0]/80 dark:bg-[#132220] border border-[#14B8A6]/30 shadow-xl relative overflow-hidden">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4 text-center lg:text-left flex-col lg:flex-row">
            <div className="w-16 h-16 rounded-3xl bg-[#0F4C45] text-white flex items-center justify-center shadow-lg ring-8 ring-[#14B8A6]/15 shrink-0">
              <MessageCircle className="w-8 h-8 text-[#2DD4BF]" />
            </div>
            <div className="space-y-1">
              <div className="flex items-center justify-center lg:justify-start gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#14B8A6] animate-pulse" />
                <span className="text-[11px] uppercase tracking-wider font-extrabold text-[#0F4C45] dark:text-[#2DD4BF]">
                  Instant Admissions &amp; Mentor Help
                </span>
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-[#1E282A] dark:text-white">
                Chat Directly with Our Academic Team on WhatsApp
              </h3>
              <p className="text-xs sm:text-sm text-[#4B5B5E] dark:text-slate-300 max-w-xl">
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
            className="px-7 py-3.5 rounded-full text-xs sm:text-sm font-extrabold bg-[#0F4C45] hover:bg-[#0B3B36] text-white shadow-xl flex items-center gap-2 hover:scale-105 transition-all shrink-0"
          >
            <MessageCircle className="w-4 h-4 text-[#2DD4BF]" />
            <span>Open WhatsApp Chat</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </section>

      {/* CTA Box */}
      <section className="rounded-3xl p-8 sm:p-12 bg-[#0F4C45] text-white text-center space-y-6 shadow-2xl">
        <div className="max-w-xl mx-auto space-y-2">
          <h2 className="text-2xl sm:text-4xl font-extrabold">Ready to Elevate Your Engineering Career?</h2>
          <p className="text-xs sm:text-sm text-[#E7F3F0]">
            Enroll today via local bank transfer or JazzCash and get verified access within minutes.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            to="/services"
            className="w-full sm:w-auto px-7 py-3 rounded-full font-bold text-xs sm:text-sm bg-white text-[#0F4C45] hover:bg-[#E7F3F0] shadow-md transition-all"
          >
            Explore Courses &amp; Services &rarr;
          </Link>
          <Link
            to="/contact"
            className="w-full sm:w-auto px-6 py-3 rounded-full font-semibold text-xs sm:text-sm bg-white/15 hover:bg-white/25 text-white transition-all"
          >
            Contact Admissions
          </Link>
        </div>
      </section>
    </div>
  );
};
