import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { filterCustomLinks } from '../../utils/platformLogic';
import {
  GraduationCap,
  Mail,
  Phone,
  MessageCircle,
  ArrowUp,
  Github,
  Twitter,
  Linkedin,
  Youtube,
  Instagram,
  CheckCircle,
  ExternalLink,
} from 'lucide-react';

export const Footer: React.FC = () => {
  const { siteSettings, categories } = useApp();
  const footerCustomLinks = filterCustomLinks(siteSettings.customLinks, 'footer');

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="max-w-7xl mx-auto px-4 sm:px-6 pt-16 pb-12 mt-20">
      <div className="relative rounded-3xl p-8 sm:p-12 glass-panel overflow-hidden border border-slate-200/80 dark:border-white/10 shadow-xl">
        {/* Soft atmospheric gradient accents */}
        <div className="absolute -top-24 -left-24 w-80 h-80 bg-violet-500/10 dark:bg-violet-600/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-80 h-80 bg-sky-500/10 dark:bg-sky-600/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Col 1: Brand & Intro */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#6750A4] to-violet-400 flex items-center justify-center text-white shadow-md">
                <GraduationCap className="w-5 h-5" />
              </div>
              <span className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                Skill<span className="text-violet-600 dark:text-violet-400">Swap</span>
              </span>
            </Link>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-sm">
              {siteSettings.footerDescription ||
                'SkillSwap empowers next-generation software engineers, AI developers, and product designers with production-grade curriculum, verifiable certifications, and direct mentor support.'}
            </p>
            <div className="flex items-center gap-3 pt-2">
              {siteSettings.twitterUrl && (
                <a
                  href={siteSettings.twitterUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="w-9 h-9 rounded-full bg-slate-100 dark:bg-white/5 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-violet-600 dark:hover:text-violet-300 hover:scale-110 transition-all"
                  aria-label="Twitter"
                >
                  <Twitter className="w-4 h-4" />
                </a>
              )}
              {siteSettings.linkedinUrl && (
                <a
                  href={siteSettings.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="w-9 h-9 rounded-full bg-slate-100 dark:bg-white/5 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-violet-600 dark:hover:text-violet-300 hover:scale-110 transition-all"
                  aria-label="LinkedIn"
                >
                  <Linkedin className="w-4 h-4" />
                </a>
              )}
              {siteSettings.githubUrl && (
                <a
                  href={siteSettings.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="w-9 h-9 rounded-full bg-slate-100 dark:bg-white/5 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-violet-600 dark:hover:text-violet-300 hover:scale-110 transition-all"
                  aria-label="GitHub"
                >
                  <Github className="w-4 h-4" />
                </a>
              )}
              {siteSettings.youtubeUrl && (
                <a
                  href={siteSettings.youtubeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="w-9 h-9 rounded-full bg-slate-100 dark:bg-white/5 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-rose-500 hover:scale-110 transition-all"
                  aria-label="YouTube"
                >
                  <Youtube className="w-4 h-4" />
                </a>
              )}
              {siteSettings.instagramUrl && (
                <a
                  href={siteSettings.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="w-9 h-9 rounded-full bg-slate-100 dark:bg-white/5 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-pink-500 hover:scale-110 transition-all"
                  aria-label="Instagram"
                >
                  <Instagram className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>

          {/* Col 2: Quick Links + Admin Dynamic Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-400">
              Quick Links
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/" className="text-slate-600 dark:text-slate-300 hover:text-violet-600 dark:hover:text-violet-300 transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/courses" className="text-slate-600 dark:text-slate-300 hover:text-violet-600 dark:hover:text-violet-300 transition-colors">
                  All Courses
                </Link>
              </li>
              <li>
                <Link to="/about" className="text-slate-600 dark:text-slate-300 hover:text-violet-600 dark:hover:text-violet-300 transition-colors">
                  About Us & Team
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-slate-600 dark:text-slate-300 hover:text-violet-600 dark:hover:text-violet-300 transition-colors">
                  Contact Support
                </Link>
              </li>
              <li>
                <Link to="/account" className="text-slate-600 dark:text-slate-300 hover:text-violet-600 dark:hover:text-violet-300 transition-colors">
                  Student Portal
                </Link>
              </li>
              {footerCustomLinks.map((cl) => (
                <li key={cl.id}>
                  {cl.url.startsWith('http') ? (
                    <a
                      href={cl.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300 hover:text-violet-600 dark:hover:text-violet-300 transition-colors"
                    >
                      <span>{cl.label}</span>
                      <ExternalLink className="w-3 h-3 opacity-70" />
                    </a>
                  ) : (
                    <Link
                      to={cl.url}
                      className="text-slate-600 dark:text-slate-300 hover:text-violet-600 dark:hover:text-violet-300 transition-colors"
                    >
                      {cl.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Categories */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-400">
              Top Categories
            </h4>
            <ul className="space-y-2 text-sm">
              {categories.slice(0, 5).map((c) => (
                <li key={c.id}>
                  <Link
                    to={`/courses?category=${c.id}`}
                    className="text-slate-600 dark:text-slate-300 hover:text-violet-600 dark:hover:text-violet-300 transition-colors"
                  >
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 4: Trust & Bank Support */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-400">
              Payment & Support
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
              <li className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>{siteSettings.paymentAssurance1 || 'Bank Alfalah 1-Link IBFT'}</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>{siteSettings.paymentAssurance2 || 'JazzCash & EasyPaisa Wallets'}</span>
              </li>
              {siteSettings.whatsappNumber && (
                <li className="flex items-center gap-2">
                  <MessageCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                  <a
                    href={`https://wa.me/${siteSettings.whatsappNumber.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                      siteSettings.whatsappMessage || 'Hello SkillSwap Support!'
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-emerald-500 transition-colors"
                  >
                    WhatsApp: {siteSettings.whatsappNumber}
                  </a>
                </li>
              )}
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-violet-500 shrink-0" />
                <a href={`mailto:${siteSettings.supportEmail}`} className="hover:text-violet-600 transition-colors">
                  {siteSettings.supportEmail}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-violet-500 shrink-0" />
                <a href={`tel:${siteSettings.supportPhone}`} className="hover:text-violet-600 transition-colors">
                  {siteSettings.supportPhone}
                </a>
              </li>
              <li className="pt-2">
                <Link
                  to="/privacy"
                  className="hover:underline text-slate-500 mr-2"
                >
                  Privacy
                </Link>
                •
                <Link
                  to="/terms"
                  className="hover:underline text-slate-500 mx-2"
                >
                  Terms
                </Link>
                •
                <Link
                  to="/refund"
                  className="hover:underline text-slate-500 ml-2"
                >
                  Refund Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-6 border-t border-slate-200/80 dark:border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <p>© {new Date().getFullYear()} {siteSettings.copyrightText || 'SkillSwap EdTech Ltd. All Rights Reserved.'}</p>
          <button
            onClick={scrollToTop}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-slate-100 dark:bg-white/5 hover:bg-violet-600 hover:text-white dark:hover:bg-violet-600 text-slate-700 dark:text-slate-300 transition-all font-medium"
          >
            <span>Back to top</span>
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
};
