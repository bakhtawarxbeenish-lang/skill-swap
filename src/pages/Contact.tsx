import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Mail, Phone, MapPin, MessageCircle, Send, CheckCircle2, Clock } from 'lucide-react';

export const Contact: React.FC = () => {
  const { siteSettings, showToast } = useApp();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [preparedMailto, setPreparedMailto] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;

    const mailSubject = encodeURIComponent(
      `[SkillSwap Support] ${subject.trim() || 'Student Inquiry'} — ${name.trim()}`
    );
    const mailBody = encodeURIComponent(
      `Name: ${name.trim()}\nEmail: ${email.trim()}\n\nMessage:\n${message.trim()}`
    );
    const mailtoHref = `mailto:${siteSettings.supportEmail}?subject=${mailSubject}&body=${mailBody}`;
    setPreparedMailto(mailtoHref);
    showToast('Email draft ready! Click Open Email Client or chat via WhatsApp.', 'success');
  };

  const whatsappUrl = `https://wa.me/${(siteSettings.whatsappNumber || '+923008472910').replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
    siteSettings.whatsappMessage || 'Hello SkillSwap Support!'
  )}`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-12">
      <div className="text-center max-w-2xl mx-auto space-y-3 pt-4">
        <span className="px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#E7F3F0] dark:bg-[#0F4C45]/30 text-[#0F4C45] dark:text-[#2DD4BF]">
          We Are Here to Help
        </span>
        <h1 className="text-3xl sm:text-4xl font-black text-[#1E282A] dark:text-white tracking-tight">
          Get in Touch with Admissions &amp; Support
        </h1>
        <p className="text-xs sm:text-sm text-[#4B5B5E] dark:text-slate-400">
          Have questions about bank transfer confirmation, course curriculum, or corporate billing? Reach out directly via WhatsApp, email, or telephone.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
        {/* Contact Info Cards */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-6 rounded-3xl bg-[#E7F3F0]/65 dark:bg-[#132220] border border-[#D0E5E0] dark:border-white/10 space-y-4">
            <h3 className="font-extrabold text-base text-[#1E282A] dark:text-white">
              Direct Contact Channels
            </h3>

            <div className="space-y-4 text-xs">
              <div className="flex items-start gap-3 text-[#4B5B5E] dark:text-slate-300">
                <div className="w-9 h-9 rounded-xl bg-[#0F4C45] text-white flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4 text-[#2DD4BF]" />
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] text-slate-400 font-bold uppercase">Official Support Email</div>
                  <a
                    href={`mailto:${siteSettings.supportEmail}`}
                    className="font-bold text-[#1E282A] dark:text-white text-sm hover:text-[#0F4C45] dark:hover:text-[#2DD4BF] break-all"
                  >
                    {siteSettings.supportEmail}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3 text-slate-600 dark:text-slate-300">
                <div className="w-9 h-9 rounded-xl bg-emerald-600/10 text-emerald-600 flex items-center justify-center shrink-0">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-[10px] text-slate-400 font-bold uppercase">Telephone & Inquiries</div>
                  <a
                    href={`tel:${siteSettings.supportPhone}`}
                    className="font-bold text-slate-900 dark:text-white text-sm hover:text-emerald-600"
                  >
                    {siteSettings.supportPhone}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3 text-slate-600 dark:text-slate-300">
                <div className="w-9 h-9 rounded-xl bg-sky-600/10 text-sky-600 flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-[10px] text-slate-400 font-bold uppercase">Campus Headquarters</div>
                  <div className="font-bold text-slate-900 dark:text-white">
                    Main Boulevard, Gulberg III, Lahore, Pakistan
                  </div>
                </div>
              </div>
            </div>

            {/* Direct WhatsApp Action */}
            <div className="pt-4 border-t border-slate-200/60 dark:border-white/5">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 rounded-full text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center gap-2 shadow-md transition-all"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Chat Instantly on WhatsApp</span>
              </a>
            </div>
          </div>

          <div className="p-6 rounded-3xl bg-[#E7F3F0]/65 dark:bg-[#132220] border border-[#14B8A6]/30 text-xs text-[#4B5B5E] dark:text-slate-300 space-y-2">
            <div className="flex items-center gap-2 font-bold text-[#1E282A] dark:text-white">
              <Clock className="w-4 h-4 text-[#14B8A6]" />
              <span>Verification Desk Hours</span>
            </div>
            <p>
              Monday to Sunday: 9:00 AM – 11:00 PM PKT. Manual bank slips uploaded after hours are queued for priority verification next morning.
            </p>
          </div>
        </div>

        {/* Direct Email Dispatch Composer */}
        <div className="lg:col-span-7">
          <div className="p-6 sm:p-8 rounded-3xl bg-[#E7F3F0]/65 dark:bg-[#132220] border border-[#D0E5E0] dark:border-white/10 shadow-sm space-y-6">
            <h3 className="font-extrabold text-lg text-[#1E282A] dark:text-white">
              Compose Direct Email Inquiry
            </h3>

            {preparedMailto ? (
              <div className="p-6 rounded-2xl bg-white dark:bg-emerald-950/40 border border-[#14B8A6]/30 text-center space-y-4">
                <CheckCircle2 className="w-10 h-10 text-[#14B8A6] mx-auto" />
                <div className="font-bold text-sm text-[#1E282A] dark:text-emerald-100">
                  Inquiry Prepared for {siteSettings.supportEmail}
                </div>
                <p className="text-xs text-[#4B5B5E] dark:text-emerald-200 max-w-md mx-auto">
                  Click below to open your email app with everything filled in, or message us directly on WhatsApp for fastest verification support.
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                  <a
                    href={preparedMailto}
                    className="w-full sm:w-auto px-5 py-2.5 rounded-full text-xs font-bold bg-[#0F4C45] hover:bg-[#0B3B36] text-white shadow-sm"
                  >
                    Open Email Client
                  </a>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full sm:w-auto px-5 py-2.5 rounded-full text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm"
                  >
                    Chat on WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setPreparedMailto(null);
                      setName('');
                      setEmail('');
                      setSubject('');
                      setMessage('');
                    }}
                    className="px-4 py-2 rounded-full text-xs font-semibold text-slate-600 dark:text-slate-300 hover:underline"
                  >
                    Write Another
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-500 font-bold mb-1">Your Full Name *</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your full name"
                      required
                      className="w-full p-3 rounded-xl bg-white dark:bg-black/40 border border-slate-300 dark:border-white/10"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 font-bold mb-1">Your Email Address *</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      required
                      className="w-full p-3 rounded-xl bg-white dark:bg-black/40 border border-slate-300 dark:border-white/10"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-500 font-bold mb-1">Subject</label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="e.g. Course enrollment, corporate training, bank payment inquiry"
                    className="w-full p-3 rounded-xl bg-white dark:bg-black/40 border border-slate-300 dark:border-white/10"
                  />
                </div>

                <div>
                  <label className="block text-slate-500 font-bold mb-1">Message *</label>
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    rows={4}
                    placeholder="Write your questions or notes here..."
                    required
                    className="w-full p-3 rounded-xl bg-white dark:bg-black/40 border border-slate-300 dark:border-white/10"
                  />
                </div>

                <button
                  type="submit"
                  className="px-6 py-3 rounded-full text-xs font-bold bg-[#0F4C45] hover:bg-[#0B3B36] text-white shadow-md flex items-center gap-2 transition-all hover:scale-105"
                >
                  <Send className="w-4 h-4" />
                  <span>Prepare Support Email</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
