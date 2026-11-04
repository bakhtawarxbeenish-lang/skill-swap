import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Mail, Phone, MapPin, MessageCircle, Send, CheckCircle2, Clock } from 'lucide-react';

export const Contact: React.FC = () => {
  const { siteSettings, sendMessage, showToast } = useApp();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;

    sendMessage(name.trim(), email.trim(), subject.trim() || 'General Inquiry', message.trim());
    setSubmitted(true);
    setName('');
    setEmail('');
    setSubject('');
    setMessage('');
  };

  const whatsappUrl = `https://wa.me/${siteSettings.whatsappNumber.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
    siteSettings.whatsappMessage
  )}`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-12">
      <div className="text-center max-w-2xl mx-auto space-y-3 pt-4">
        <span className="px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-violet-600/10 text-violet-700 dark:text-violet-300">
          We Are Here to Help
        </span>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
          Get in Touch with Admissions & Support
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
          Have questions about bank transfer confirmation, course curriculum, or corporate billing? Reach out to our academic team.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Contact Info Cards */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-6 rounded-3xl bg-[#F6F6F8] dark:bg-[#151517] border border-slate-200/80 dark:border-white/10 space-y-4">
            <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
              Direct Contact Channels
            </h3>

            <div className="space-y-4 text-xs">
              <div className="flex items-start gap-3 text-slate-600 dark:text-slate-300">
                <div className="w-9 h-9 rounded-xl bg-violet-600/10 text-violet-600 flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-[10px] text-slate-400 font-bold uppercase">Official Support Email</div>
                  <div className="font-bold text-slate-900 dark:text-white text-sm">{siteSettings.supportEmail}</div>
                </div>
              </div>

              <div className="flex items-start gap-3 text-slate-600 dark:text-slate-300">
                <div className="w-9 h-9 rounded-xl bg-emerald-600/10 text-emerald-600 flex items-center justify-center shrink-0">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-[10px] text-slate-400 font-bold uppercase">Telephone & Inquiries</div>
                  <div className="font-bold text-slate-900 dark:text-white text-sm">{siteSettings.supportPhone}</div>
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

          <div className="p-6 rounded-3xl glass-panel border border-violet-500/20 text-xs text-slate-600 dark:text-slate-300 space-y-2">
            <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
              <Clock className="w-4 h-4 text-violet-500" />
              <span>Verification Desk Hours</span>
            </div>
            <p>
              Monday to Sunday: 9:00 AM – 11:00 PM PKT. Manual bank slips uploaded after hours are queued for priority verification next morning.
            </p>
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-7">
          <div className="p-8 rounded-3xl bg-[#F6F6F8] dark:bg-[#151517] border border-slate-200/80 dark:border-white/10 shadow-sm space-y-6">
            <h3 className="font-extrabold text-lg text-slate-900 dark:text-white">
              Send an Inquiry to the Academic Team
            </h3>

            {submitted ? (
              <div className="p-6 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-500/30 text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
                <div className="font-bold text-sm text-emerald-900 dark:text-emerald-100">
                  Message Dispatched Successfully!
                </div>
                <p className="text-xs text-emerald-800 dark:text-emerald-200 max-w-sm mx-auto">
                  Our admissions coordinator has received your inquiry. You will receive an email response shortly.
                </p>
                <button
                  onClick={() => setSubmitted(false)}
                  className="px-4 py-2 rounded-full text-xs font-semibold bg-emerald-600 text-white"
                >
                  Send Another Message
                </button>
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
                      placeholder="e.g. Farhan Ali"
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
                      placeholder="e.g. farhan@gmail.com"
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
                  className="px-6 py-3 rounded-full text-xs font-bold bg-[#6750A4] hover:bg-violet-700 text-white shadow-md flex items-center gap-2 transition-all hover:scale-105"
                >
                  <Send className="w-4 h-4" />
                  <span>Send Message to Support</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
