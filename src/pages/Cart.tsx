import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  Trash2,
  ArrowRight,
  ShoppingBag,
  Tag,
  ShieldCheck,
  CheckCircle,
  HelpCircle,
} from 'lucide-react';

export const Cart: React.FC = () => {
  const {
    cart,
    removeFromCart,
    clearCart,
    cartSubtotal,
    cartDiscount,
    cartTotal,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
    formatPrice,
    showToast,
  } = useApp();

  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');
  const navigate = useNavigate();

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError('');
    if (!couponInput.trim()) return;

    const res = applyCoupon(couponInput.trim());
    if (res.success) {
      showToast(res.message, 'success');
      setCouponInput('');
    } else {
      setCouponError(res.message);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-5">
        <div className="w-20 h-20 rounded-full bg-violet-100 dark:bg-violet-950/50 text-violet-600 dark:text-violet-400 flex items-center justify-center mx-auto">
          <ShoppingBag className="w-10 h-10" />
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
          Your Cart is Empty
        </h2>
        <p className="text-sm text-slate-500 max-w-md mx-auto">
          You haven't selected any courses yet. Browse our cutting-edge catalog and start learning today!
        </p>
        <Link
          to="/courses"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs font-bold bg-violet-600 hover:bg-violet-700 text-white shadow-md transition-all"
        >
          <span>Browse Masterclasses</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="flex items-center justify-between pb-4 border-b border-slate-200/80 dark:border-white/10">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Shopping Cart ({cart.length})
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Manual bank transfer & mobile wallet payment available at checkout.
          </p>
        </div>

        <button
          onClick={clearCart}
          className="text-xs text-rose-500 hover:underline font-semibold"
        >
          Clear Cart
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Cart items list */}
        <div className="lg:col-span-8 space-y-4">
          {cart.map((item) => (
            <div
              key={item.courseId}
              className="p-5 rounded-3xl bg-[#F6F6F8] dark:bg-[#151517] border border-slate-200/80 dark:border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all"
            >
              <div className="flex items-center gap-4">
                <img
                  src={item.thumbnail}
                  alt={item.title}
                  className="w-20 h-14 sm:w-24 sm:h-16 rounded-2xl object-cover shrink-0 shadow-sm"
                />
                <div>
                  <Link
                    to={`/courses/${item.slug}`}
                    className="font-bold text-sm sm:text-base text-slate-900 dark:text-white hover:text-violet-600 line-clamp-1"
                  >
                    {item.title}
                  </Link>
                  <div className="text-xs text-slate-500 mt-0.5">
                    By {item.instructorName} • Lifetime Access
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between w-full sm:w-auto sm:justify-end gap-5">
                <div className="text-right">
                  <div className="text-base font-extrabold text-slate-900 dark:text-white">
                    {formatPrice(item.price)}
                  </div>
                  {item.discountPrice && (
                    <div className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
                      Discounted
                    </div>
                  )}
                </div>

                <button
                  onClick={() => removeFromCart(item.courseId)}
                  className="w-9 h-9 rounded-full bg-slate-200/60 dark:bg-white/5 flex items-center justify-center text-slate-500 hover:text-rose-500 transition-colors"
                  aria-label="Remove item"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}

          {/* Bank Transfer Assurance banner */}
          <div className="p-4 rounded-2xl bg-violet-500/10 border border-violet-500/20 text-xs text-violet-900 dark:text-violet-200 flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-violet-600 shrink-0" />
            <span>
              Supports Bank Alfalah 1-Link, JazzCash, and EasyPaisa. You will receive official receipt verification within 30 minutes!
            </span>
          </div>
        </div>

        {/* Order Summary & Coupon box */}
        <div className="lg:col-span-4">
          <div className="rounded-3xl glass-panel p-6 border border-slate-200/80 dark:border-white/10 shadow-xl space-y-6">
            <h3 className="font-extrabold text-lg text-slate-900 dark:text-white border-b pb-3 border-slate-200/80 dark:border-white/10">
              Order Summary
            </h3>

            {/* Subtotal, discount & total */}
            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-slate-600 dark:text-slate-300">
                <span>Subtotal ({cart.length} item{cart.length > 1 ? 's' : ''}):</span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  {formatPrice(cartSubtotal)}
                </span>
              </div>

              {cartDiscount > 0 && (
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-semibold">
                  <span>Coupon Discount ({appliedCoupon?.code}):</span>
                  <span>-{formatPrice(cartDiscount)}</span>
                </div>
              )}

              <div className="pt-3 border-t border-slate-200/80 dark:border-white/10 flex justify-between items-baseline">
                <span className="text-base font-bold text-slate-900 dark:text-white">Total Amount:</span>
                <span className="text-2xl font-black text-slate-900 dark:text-white">
                  {formatPrice(cartTotal)}
                </span>
              </div>
            </div>

            {/* Coupon input */}
            <div className="pt-2">
              <div className="text-xs font-bold text-slate-500 mb-2 flex items-center justify-between">
                <span>Apply Promo Code:</span>
                <span className="text-[10px] text-violet-600 dark:text-violet-400 font-mono">
                  Try: WELCOME20 or LUMINA1000
                </span>
              </div>

              {appliedCoupon ? (
                <div className="flex items-center justify-between p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs">
                  <div className="flex items-center gap-2 font-mono font-bold">
                    <Tag className="w-4 h-4" />
                    <span>{appliedCoupon.code}</span>
                  </div>
                  <button
                    onClick={removeCoupon}
                    className="text-xs text-rose-500 hover:underline font-semibold"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      placeholder="e.g. WELCOME20"
                      className="flex-1 px-3.5 py-2.5 rounded-full text-xs font-mono bg-white dark:bg-black/40 border border-slate-300 dark:border-white/10 text-slate-900 dark:text-white uppercase focus:outline-none focus:ring-2 focus:ring-violet-500"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2.5 rounded-full text-xs font-bold bg-violet-600 hover:bg-violet-700 text-white transition-colors"
                    >
                      Apply
                    </button>
                  </div>
                  {couponError && (
                    <div className="text-[11px] text-rose-500 pl-2">{couponError}</div>
                  )}
                </form>
              )}
            </div>

            {/* Checkout CTA */}
            <button
              onClick={() => navigate('/checkout')}
              className="w-full py-3.5 rounded-full font-bold text-sm bg-[#6750A4] hover:bg-violet-700 dark:bg-[#D0BCFF] dark:text-[#381E72] dark:hover:bg-violet-200 text-white shadow-lg shadow-violet-600/25 flex items-center justify-center gap-2 transition-all hover:scale-[1.02]"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
