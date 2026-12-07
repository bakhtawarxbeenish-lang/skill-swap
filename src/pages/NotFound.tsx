import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, ArrowRight } from 'lucide-react';

export const NotFound: React.FC = () => {
  return (
    <div className="max-w-md mx-auto px-4 py-24 text-center space-y-6">
      <div className="w-20 h-20 rounded-3xl bg-[#E7F3F0] dark:bg-[#0F4C45]/30 text-[#0F4C45] dark:text-[#2DD4BF] flex items-center justify-center mx-auto shadow-inner">
        <Compass className="w-10 h-10 animate-spin-slow" />
      </div>

      <div className="space-y-2">
        <h1 className="text-4xl font-black text-[#1E282A] dark:text-white">404</h1>
        <h2 className="text-lg font-bold text-[#1E282A] dark:text-slate-200">Page Not Found</h2>
        <p className="text-xs text-[#4B5B5E] dark:text-slate-400 max-w-xs mx-auto">
          The curriculum or resource you are looking for does not exist or has been relocated.
        </p>
      </div>

      <Link
        to="/"
        className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs font-bold bg-[#0F4C45] hover:bg-[#0B3B36] text-white shadow-md transition-all"
      >
        <span>Back to Homepage</span>
        <ArrowRight className="w-4 h-4" />
      </Link>
    </div>
  );
};
