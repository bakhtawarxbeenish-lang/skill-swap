import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { NewsBanner } from './components/ui/NewsBanner';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { Toast } from './components/ui/Toast';

// Eagerly loaded for instant homepage paint
import { Home } from './pages/Home';

// Lazy-loaded routes for reduced initial bundle and rapid loading
const Courses = lazy(() => import('./pages/Courses').then((m) => ({ default: m.Courses })));
const CourseDetail = lazy(() => import('./pages/CourseDetail').then((m) => ({ default: m.CourseDetail })));
const Cart = lazy(() => import('./pages/Cart').then((m) => ({ default: m.Cart })));
const Checkout = lazy(() => import('./pages/Checkout').then((m) => ({ default: m.Checkout })));
const Account = lazy(() => import('./pages/Account').then((m) => ({ default: m.Account })));
const Learn = lazy(() => import('./pages/Learn').then((m) => ({ default: m.Learn })));
const Admin = lazy(() => import('./pages/Admin').then((m) => ({ default: m.Admin })));
const About = lazy(() => import('./pages/About').then((m) => ({ default: m.About })));
const Contact = lazy(() => import('./pages/Contact').then((m) => ({ default: m.Contact })));
const Legal = lazy(() => import('./pages/Legal').then((m) => ({ default: m.Legal })));
const NotFound = lazy(() => import('./pages/NotFound').then((m) => ({ default: m.NotFound })));

const RouteLoadingFallback: React.FC = () => (
  <div className="min-h-[50vh] flex flex-col items-center justify-center p-8 space-y-3">
    <div className="w-9 h-9 rounded-full border-3 border-violet-600/30 border-t-violet-600 animate-spin" />
    <span className="text-xs font-semibold text-slate-500 animate-pulse">Loading experience...</span>
  </div>
);

const AppContent: React.FC = () => {
  const location = useLocation();
  const isLearnPage = location.pathname.startsWith('/learn/');
  const isAdminPage = location.pathname.startsWith('/admin');

  return (
    <div className="flex flex-col min-h-screen bg-white dark:bg-[#0A0A0A] text-[#111111] dark:text-[#F2F2F2] transition-colors duration-200 overflow-x-hidden">
      {/* Top Latest News & Announcement Bar (Hidden on admin and learn pages) */}
      {!isLearnPage && !isAdminPage && <NewsBanner />}

      {/* Main Floating Glass Navbar (Hidden on full-screen /learn page) */}
      {!isLearnPage && <Navbar />}

      {/* Main Content Viewport */}
      <main className="flex-1">
        <Suspense fallback={<RouteLoadingFallback />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/courses" element={<Courses />} />
            <Route path="/courses/:slug" element={<CourseDetail />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/account" element={<Account />} />
            <Route path="/learn/:courseId" element={<Learn />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/privacy" element={<Legal />} />
            <Route path="/terms" element={<Legal />} />
            <Route path="/refund" element={<Legal />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>

      {/* Main Footer (Hidden on learn and admin pages) */}
      {!isLearnPage && !isAdminPage && <Footer />}

      {/* Notification Toast */}
      <Toast />
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <BrowserRouter>
          <AppContent />
        </BrowserRouter>
      </AppProvider>
    </ErrorBoundary>
  );
}
