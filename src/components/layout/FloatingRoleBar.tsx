import React from 'react';
import { Sparkles } from 'lucide-react';

export const FloatingRoleBar: React.FC = () => {
  return (
    <div className="w-full bg-[#1E282A] text-slate-200 border-b border-white/10 text-[11px] py-1.5 px-4 sticky top-0 z-50 backdrop-blur-md">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#0F4C45] text-[#2DD4BF] font-semibold border border-[#14B8A6]/30">
            <Sparkles className="w-3 h-3 text-[#2DD4BF]" />
            SkillSwap Platform
          </span>
          <span className="hidden sm:inline text-slate-400">
            Direct 1-Link Bank Transfer, JazzCash & EasyPaisa enrollment with rapid human verification.
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-[10px] text-emerald-400 font-medium flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            24/7 Verified Bank Verification Online
          </span>
        </div>
      </div>
    </div>
  );
};
