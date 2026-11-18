import React from 'react';
import { Link } from 'react-router-dom';
import { Course } from '../../types';
import { useApp } from '../../context/AppContext';
import { getCourseAccessState } from '../../utils/platformLogic';
import { Star, Clock, BookOpen, Heart, ShoppingCart, Check } from 'lucide-react';

interface CourseCardProps {
  course: Course;
}

export const CourseCard: React.FC<CourseCardProps> = ({ course }) => {
  const {
    formatPrice,
    instructors,
    categories,
    wishlist,
    toggleWishlist,
    addToCart,
    cart,
    enrollments,
    orders,
    currentUser,
  } = useApp();

  const instructor = instructors.find((i) => i.id === course.instructorId);
  const category = categories.find((c) => c.id === course.categoryId);
  const isSaved = wishlist.includes(course.id);
  const inCart = cart.some((item) => item.courseId === course.id);
  const accessState = getCourseAccessState({
    user: currentUser,
    courseId: course.id,
    enrollments,
    orders,
  });
  const enrolled = accessState.status === 'unlocked';

  return (
    <div className="group relative flex flex-col rounded-3xl bg-[#F6F6F8] dark:bg-[#151517] border border-slate-200/80 dark:border-white/10 overflow-hidden hover:shadow-2xl hover:shadow-violet-500/10 hover:-translate-y-1.5 transition-all duration-300">
      {/* Thumbnail */}
      <div className="relative aspect-video w-full overflow-hidden bg-slate-900">
        <img
          src={course.thumbnail}
          alt={course.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
          decoding="async"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-80" />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
          <span className="px-3 py-1 rounded-full text-[11px] font-bold tracking-wide uppercase bg-white/90 dark:bg-black/80 backdrop-blur-md text-violet-700 dark:text-violet-300 shadow-sm">
            {category?.name || 'Development'}
          </span>

          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleWishlist(course.id);
            }}
            className="w-8 h-8 rounded-full bg-white/80 dark:bg-black/60 backdrop-blur-md flex items-center justify-center text-slate-700 dark:text-slate-200 hover:text-rose-500 transition-colors shadow-sm"
            aria-label="Save to wishlist"
          >
            <Heart
              className={`w-4 h-4 ${isSaved ? 'fill-rose-500 text-rose-500' : ''}`}
            />
          </button>
        </div>

        {/* Level & Duration */}
        <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-[11px] text-white/90 font-medium">
          <span className="flex items-center gap-1 bg-black/40 px-2 py-0.5 rounded-full backdrop-blur-sm">
            <Clock className="w-3 h-3 text-violet-300" /> {course.durationHours} hrs
          </span>
          <span className="flex items-center gap-1 bg-black/40 px-2 py-0.5 rounded-full backdrop-blur-sm">
            <BookOpen className="w-3 h-3 text-sky-300" /> {course.lessonsCount} lessons
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-2">
          {/* Rating & Students */}
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-1 text-amber-500 font-bold">
              <Star className="w-3.5 h-3.5 fill-current" />
              <span>{course.rating.toFixed(1)}</span>
              <span className="text-slate-400 font-normal">({course.ratingCount})</span>
            </div>
            <span className="text-slate-500 dark:text-slate-400 text-[11px]">
              {course.studentsCount.toLocaleString()} students
            </span>
          </div>

          {/* Title */}
          <Link to={`/courses/${course.slug}`}>
            <h3 className="font-bold text-base text-slate-900 dark:text-white line-clamp-2 hover:text-violet-600 dark:hover:text-violet-400 transition-colors leading-snug">
              {course.title}
            </h3>
          </Link>

          {/* Short description */}
          <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
            {course.shortDescription}
          </p>
        </div>

        {/* Instructor */}
        <div className="flex items-center gap-2.5 pt-2 border-t border-slate-200/60 dark:border-white/5">
          <img
            src={instructor?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'}
            alt={instructor?.name || 'Instructor'}
            className="w-6 h-6 rounded-full object-cover"
          />
          <div className="text-xs text-slate-700 dark:text-slate-300 font-medium truncate">
            {instructor?.name}
          </div>
        </div>

        {/* Price & Action */}
        <div className="pt-2 flex items-center justify-between gap-2">
          <div>
            <div className="text-base font-extrabold text-slate-900 dark:text-white">
              {formatPrice(course.discountPrice || course.price)}
            </div>
            {course.discountPrice && (
              <div className="text-xs text-slate-400 line-through">
                {formatPrice(course.price)}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            {enrolled ? (
              <Link
                to={`/learn/${course.id}`}
                className="px-4 py-2 rounded-full text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white transition-colors flex items-center gap-1 shadow-sm"
              >
                <Check className="w-3.5 h-3.5" /> Continue
              </Link>
            ) : accessState.status === 'pending_approval' ? (
              <Link
                to="/account?tab=orders"
                className="px-3.5 py-2 rounded-full text-xs font-bold bg-sky-600/15 text-sky-700 dark:text-sky-300 hover:bg-sky-600/25 transition-colors flex items-center gap-1"
              >
                <Clock className="w-3.5 h-3.5" /> Awaiting Approval
              </Link>
            ) : accessState.status === 'pending_payment' ? (
              <Link
                to="/account?tab=orders"
                className="px-3.5 py-2 rounded-full text-xs font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300 hover:bg-amber-500/25 transition-colors"
              >
                Upload Receipt
              </Link>
            ) : inCart ? (
              <Link
                to="/cart"
                className="px-3.5 py-2 rounded-full text-xs font-semibold bg-violet-600/15 text-violet-700 dark:text-violet-300 hover:bg-violet-600/25 transition-colors"
              >
                In Cart &rarr;
              </Link>
            ) : (
              <button
                onClick={() => addToCart(course)}
                className="px-3.5 py-2 rounded-full text-xs font-bold bg-[#6750A4] hover:bg-violet-700 dark:bg-[#D0BCFF] dark:text-[#381E72] dark:hover:bg-violet-200 text-white shadow-sm flex items-center gap-1.5 transition-all hover:scale-105"
              >
                <ShoppingCart className="w-3.5 h-3.5" />
                <span>Enroll</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
