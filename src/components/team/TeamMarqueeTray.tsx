import React from 'react';
import { useApp } from '../../context/AppContext';

export const TeamMarqueeTray: React.FC = () => {
  const { adminTeam } = useApp();
  const visibleTeam = adminTeam.filter((m) => m.active !== false);

  if (visibleTeam.length === 0) return null;

  // Duplicate team items to ensure seamless infinite marquee scrolling
  const marqueeItems = [...visibleTeam, ...visibleTeam, ...visibleTeam];

  return (
    <div className="w-full overflow-hidden py-4 relative">
      {/* Soft gradient edge fade */}
      <div className="absolute left-0 top-0 bottom-0 w-24 bg-gradient-to-r from-white dark:from-[#121214] to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-l from-white dark:from-[#121214] to-transparent z-10 pointer-events-none" />

      <div className="flex animate-marquee gap-5 py-2">
        {marqueeItems.map((m, idx) => (
          <div
            key={`${m.id}-${idx}`}
            className="w-72 sm:w-80 shrink-0 p-4 sm:p-5 rounded-2xl bg-[#F6F6F8] dark:bg-[#151517] border border-slate-200/80 dark:border-white/10 shadow-sm hover:shadow-xl hover:border-violet-500/40 transition-all flex items-center gap-3.5 group"
          >
            <img
              src={m.avatar}
              alt={m.name}
              loading="lazy"
              decoding="async"
              className="w-14 h-14 rounded-2xl object-cover ring-2 ring-violet-500/25 shrink-0 group-hover:scale-105 transition-transform"
            />
            <div className="min-w-0 space-y-1">
              <div className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white truncate">
                {m.name}
              </div>
              <div className="text-[11px] text-violet-600 dark:text-violet-400 font-semibold truncate">
                {m.roleTitle}
              </div>
              {m.specialty && (
                <div className="inline-block px-2 py-0.5 rounded-full text-[9px] font-bold bg-violet-600/10 text-violet-700 dark:text-violet-300 truncate max-w-full">
                  {m.specialty}
                </div>
              )}
              {m.bio && (
                <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug line-clamp-2 pt-0.5">
                  {m.bio}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
