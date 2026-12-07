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
      <div className="absolute left-0 top-0 bottom-0 w-24 bg-gradient-to-r from-[#FAF8F5] dark:from-[#0D1514] to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-l from-[#FAF8F5] dark:from-[#0D1514] to-transparent z-10 pointer-events-none" />

      <div className="flex animate-marquee gap-5 py-2">
        {marqueeItems.map((m, idx) => (
          <div
            key={`${m.id}-${idx}`}
            className="w-72 sm:w-80 shrink-0 p-4 sm:p-5 rounded-2xl bg-[#E7F3F0]/65 dark:bg-[#132220] border border-[#D0E5E0] dark:border-white/10 shadow-sm hover:shadow-xl hover:border-[#0F4C45]/40 transition-all flex items-center gap-3.5 group"
          >
            <img
              src={m.avatar}
              alt={m.name}
              loading="lazy"
              decoding="async"
              className="w-14 h-14 rounded-2xl object-cover ring-2 ring-[#14B8A6]/35 shrink-0 group-hover:scale-105 transition-transform"
            />
            <div className="min-w-0 space-y-1">
              <div className="font-bold text-xs sm:text-sm text-[#1E282A] dark:text-white truncate">
                {m.name}
              </div>
              <div className="text-[11px] text-[#0F4C45] dark:text-[#2DD4BF] font-semibold truncate">
                {m.roleTitle}
              </div>
              {m.specialty && (
                <div className="inline-block px-2 py-0.5 rounded-full text-[9px] font-bold bg-[#0F4C45]/10 text-[#0F4C45] dark:text-[#2DD4BF] truncate max-w-full">
                  {m.specialty}
                </div>
              )}
              {m.bio && (
                <p className="text-[11px] text-[#4B5B5E] dark:text-slate-400 leading-snug line-clamp-2 pt-0.5">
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
