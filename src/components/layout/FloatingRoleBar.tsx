import React from 'react';
import { Sparkles, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

export const FloatingRoleBar: React.FC = () => {
  return (
    <div className="w-full bg-slate-900 text-slate-200 border-b border-slate-800 text-[11px] py-1.5 px-4 sticky top-0 z-50 backdrop-blur-md">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-violet-500/20 text-violet-300 font-semibold border border-violet-500/30">
            <Sparkles className="w-3 h-3 text-violet-400" />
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
