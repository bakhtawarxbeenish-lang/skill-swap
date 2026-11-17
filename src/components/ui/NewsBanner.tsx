import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { sortAndFilterActiveNews } from '../../utils/platformLogic';
import { Megaphone, ArrowUpRight, ChevronLeft, ChevronRight, X } from 'lucide-react';

export const NewsBanner: React.FC = () => {
  const { newsUpdates } = useApp();
  const activeNews = sortAndFilterActiveNews(newsUpdates);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [dismissed, setDismissed] = useState(false);

  if (dismissed || activeNews.length === 0) return null;

  const safeIndex = currentIndex % activeNews.length;
  const current = activeNews[safeIndex];
  const isExternal = current.linkUrl?.startsWith('http');

  return (
    <div
      role="region"
      aria-label="Latest News and Updates"
      className="w-full bg-gradient-to-r from-[#583CA3] via-violet-600 to-indigo-600 text-white border-b border-white/15 px-3 sm:px-6 py-2 transition-all duration-300"
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-4 text-xs">
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-x-2.5 gap-y-1.5 min-w-0 flex-1">
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/15 border border-white/20 text-[10px] font-extrabold uppercase tracking-wider shrink-0">
            <Megaphone className="w-3 h-3 text-amber-300" />
            <span>{current.badge || 'Update'}</span>
          </span>

          <div className="min-w-0 basis-full order-last sm:order-none sm:basis-auto sm:flex-1 flex flex-col sm:flex-row sm:items-center sm:gap-2">
            <span className="font-bold leading-snug sm:truncate">{current.title}</span>
            <span className="hidden md:inline text-white/60">•</span>
            <span className="hidden sm:inline text-[11px] sm:text-xs text-violet-100 truncate">{current.message}</span>
          </div>

          {current.linkUrl && (
            isExternal ? (
              <a
                href={current.linkUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white text-violet-800 hover:bg-violet-50 font-bold text-[10px] sm:text-[11px] shrink-0 transition-transform hover:scale-105"
              >
                <span>{current.linkLabel || 'View'}</span>
                <ArrowUpRight className="w-3 h-3" />
              </a>
            ) : (
              <Link
                to={current.linkUrl}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white text-violet-800 hover:bg-violet-50 font-bold text-[10px] sm:text-[11px] shrink-0 transition-transform hover:scale-105"
              >
                <span>{current.linkLabel || 'Explore'}</span>
                <ArrowUpRight className="w-3 h-3" />
              </Link>
            )
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {activeNews.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => setCurrentIndex((prev) => (prev - 1 + activeNews.length) % activeNews.length)}
                className="w-6 h-6 rounded-full hover:bg-white/15 flex items-center justify-center transition-colors"
                aria-label="Previous announcement"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <span className="text-[10px] font-mono text-white/80 px-0.5">
                {safeIndex + 1}/{activeNews.length}
              </span>
              <button
                type="button"
                onClick={() => setCurrentIndex((prev) => (prev + 1) % activeNews.length)}
                className="w-6 h-6 rounded-full hover:bg-white/15 flex items-center justify-center transition-colors"
                aria-label="Next announcement"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => setDismissed(true)}
            className="w-6 h-6 rounded-full hover:bg-white/15 flex items-center justify-center text-white/80 hover:text-white transition-colors ml-1"
            aria-label="Dismiss announcement banner"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
