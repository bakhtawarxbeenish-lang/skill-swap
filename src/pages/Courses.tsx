import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { CourseCard } from '../components/courses/CourseCard';
import { Search, X, BookOpen } from 'lucide-react';

export const Courses: React.FC = () => {
  const { courses, categories } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  const selectedCategory = searchParams.get('category') || 'all';
  const urlSearch = searchParams.get('search') || '';
  const [searchQuery, setSearchQuery] = useState(urlSearch);
  const [selectedLevel, setSelectedLevel] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating'>('featured');

  useEffect(() => {
    setSearchQuery(urlSearch);
  }, [urlSearch]);

  // Filter courses
  const filteredCourses = useMemo(() => {
    return courses.filter((c) => {
      if (c.status !== 'published') return false;

      if (selectedCategory !== 'all' && c.categoryId !== selectedCategory) {
        return false;
      }

      if (selectedLevel !== 'all' && c.level !== selectedLevel) {
        return false;
      }

      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesTitle = c.title.toLowerCase().includes(query);
        const matchesDesc = c.shortDescription.toLowerCase().includes(query);
        const matchesTags = c.tags?.some((t) => t.toLowerCase().includes(query));
        if (!matchesTitle && !matchesDesc && !matchesTags) return false;
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'price-asc') {
        const priceA = a.discountPrice || a.price;
        const priceB = b.discountPrice || b.price;
        return priceA - priceB;
      }
      if (sortBy === 'price-desc') {
        const priceA = a.discountPrice || a.price;
        const priceB = b.discountPrice || b.price;
        return priceB - priceA;
      }
      if (sortBy === 'rating') {
        return b.rating - a.rating;
      }
      return (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0);
    });
  }, [courses, selectedCategory, selectedLevel, searchQuery, sortBy]);

  const handleCategoryChange = (catId: string) => {
    if (catId === 'all') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', catId);
    }
    setSearchParams(searchParams);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Page Title & Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-4 border-b border-[#0F4C45]/15 dark:border-white/10">
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0F4C45] dark:text-[#FAF8F5] tracking-tight">
            Explore Masterclasses & Bootcamps
          </h1>
          <p className="text-sm text-[#1E282A]/75 dark:text-[#E7F3F0]/75 mt-1">
            Real-world practical curricula taught in Urdu & English with verifiable certifications.
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-[#0F4C45]/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search React, Figma, AI..."
            className="w-full pl-10 pr-4 py-2.5 rounded-full text-xs sm:text-sm bg-[#E7F3F0]/60 dark:bg-[#121B1A] border border-[#0F4C45]/15 dark:border-white/10 text-[#1E282A] dark:text-[#FAF8F5] focus:outline-none focus:ring-2 focus:ring-[#0F4C45]"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#0F4C45]"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Filters & Sorting Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-3xl bg-[#E7F3F0]/60 dark:bg-[#121B1A] border border-[#0F4C45]/15 dark:border-white/10">
        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          <button
            onClick={() => handleCategoryChange('all')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
              selectedCategory === 'all'
                ? 'bg-[#0F4C45] text-white shadow-sm'
                : 'text-[#0F4C45] dark:text-[#E7F3F0] hover:bg-white/70 dark:hover:bg-white/10'
            }`}
          >
            All Tracks
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => handleCategoryChange(cat.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                selectedCategory === cat.id
                  ? 'bg-[#0F4C45] text-white shadow-sm'
                  : 'text-[#0F4C45] dark:text-[#E7F3F0] hover:bg-white/70 dark:hover:bg-white/10'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Level and Sort Dropdowns */}
        <div className="flex items-center gap-2">
          <select
            value={selectedLevel}
            onChange={(e) => setSelectedLevel(e.target.value)}
            className="px-3 py-1.5 rounded-full text-xs font-medium bg-white dark:bg-black/40 border border-[#0F4C45]/15 dark:border-white/10 text-[#1E282A] dark:text-[#FAF8F5] focus:outline-none focus:ring-1 focus:ring-[#0F4C45]"
          >
            <option value="all">All Levels</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'featured' | 'price-asc' | 'price-desc' | 'rating')}
            className="px-3 py-1.5 rounded-full text-xs font-medium bg-white dark:bg-black/40 border border-[#0F4C45]/15 dark:border-white/10 text-[#1E282A] dark:text-[#FAF8F5] focus:outline-none focus:ring-1 focus:ring-[#0F4C45]"
          >
            <option value="featured">Featured First</option>
            <option value="rating">Highest Rated</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Courses Grid */}
      {filteredCourses.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCourses.map((c) => (
            <CourseCard key={c.id} course={c} />
          ))}
        </div>
      ) : (
        <div className="p-16 text-center rounded-3xl bg-[#E7F3F0]/50 dark:bg-[#121B1A] border border-dashed border-[#0F4C45]/25 space-y-3">
          <BookOpen className="w-12 h-12 text-[#0F4C45] mx-auto opacity-70" />
          <h3 className="text-lg font-bold text-[#0F4C45] dark:text-[#FAF8F5]">
            No courses found
          </h3>
          <p className="text-xs text-[#1E282A]/70 dark:text-[#E7F3F0]/70 max-w-sm mx-auto">
            Try adjusting your search query or reset the track filter to see all masterclasses.
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedLevel('all');
              handleCategoryChange('all');
            }}
            className="px-4 py-2 rounded-full text-xs font-semibold bg-[#0F4C45] text-white"
          >
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );
};
