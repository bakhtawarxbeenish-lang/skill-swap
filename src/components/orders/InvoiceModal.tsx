import React from 'react';
import { Order } from '../../types';
import { useApp } from '../../context/AppContext';
import { FileText, Printer, X, CheckCircle } from 'lucide-react';

interface InvoiceModalProps {
  order: Order;
  onClose: () => void;
}

export const InvoiceModal: React.FC<InvoiceModalProps> = ({ order, onClose }) => {
  const { formatPrice, siteSettings } = useApp();

  const handlePrint = () => {
    window.print();
  };

  const statusColors = {
    pending_payment: 'bg-amber-100 text-amber-800 border-amber-300',
    under_review: 'bg-sky-100 text-sky-800 border-sky-300',
    approved: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    rejected: 'bg-rose-100 text-rose-800 border-rose-300',
    cancelled: 'bg-slate-100 text-slate-800 border-slate-300',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-white/10 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Top Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-[#0F4C45] dark:text-[#2DD4BF]" />
            <span className="font-bold text-sm text-[#1E282A] dark:text-white">
              Official Order Receipt / Invoice
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#0F4C45] hover:bg-[#0B3B36] text-white shadow-sm transition-all"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / PDF</span>
            </button>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Invoice Printable Sheet */}
        <div className="p-8 overflow-y-auto space-y-6 text-[#1E282A] dark:text-slate-100 text-xs sm:text-sm">
          {/* Brand header */}
          <div className="flex items-start justify-between border-b pb-6 border-slate-200 dark:border-slate-800">
            <div>
              <div className="text-xl font-extrabold text-[#0F4C45] dark:text-[#2DD4BF]">
                {siteSettings.siteName}
              </div>
              <p className="text-xs text-slate-500">Official Educational Course Receipt</p>
              <p className="text-xs text-slate-500">Lahore, Pakistan • {siteSettings.supportEmail}</p>
            </div>
            <div className="text-right">
              <span className={`px-2.5 py-1 rounded-full text-xs font-bold border uppercase ${statusColors[order.status]}`}>
                {order.status.replace('_', ' ')}
              </span>
              <div className="font-mono font-bold text-slate-900 dark:text-white mt-2">
                {order.orderNumber}
              </div>
              <div className="text-xs text-slate-500">
                Date: {new Date(order.createdAt).toLocaleDateString()}
              </div>
            </div>
          </div>

          {/* Student Billing Info */}
          <div className="grid grid-cols-2 gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200/60 dark:border-white/5">
            <div>
              <div className="text-[10px] uppercase font-bold text-slate-400 mb-1">Billed To (Student)</div>
              <div className="font-bold text-slate-900 dark:text-white">{order.userName}</div>
              <div className="text-slate-600 dark:text-slate-300">{order.userEmail}</div>
              <div className="text-slate-600 dark:text-slate-300">{order.userPhone}</div>
            </div>
            <div>
              <div className="text-[10px] uppercase font-bold text-slate-400 mb-1">Payment Method & Reference</div>
              <div className="font-semibold text-slate-900 dark:text-white">{order.paymentMethod}</div>
              <div className="text-slate-600 dark:text-slate-300 font-mono text-xs">
                TID: {order.transactionId || 'Pending verification'}
              </div>
              {order.reviewedBy && (
                <div className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-1">
                  ✓ Verified by {order.reviewedBy}
                </div>
              )}
            </div>
          </div>

          {/* Items Table */}
          <div>
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                  <th className="py-2">Course Description</th>
                  <th className="py-2 text-right">Price</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                {order.items.map((item, idx) => (
                  <tr key={idx} className="py-3">
                    <td className="py-3 pr-4">
                      <div className="font-bold text-slate-900 dark:text-white">{item.title}</div>
                      <div className="text-xs text-slate-500">Lifetime course access & mentor reviews</div>
                    </td>
                    <td className="py-3 text-right font-medium">
                      {formatPrice(item.price)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-1.5 text-right">
            <div className="flex justify-between text-slate-500">
              <span>Subtotal:</span>
              <span>{formatPrice(order.subtotal)}</span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-medium">
                <span>Discount ({order.couponCode || 'Promo'}):</span>
                <span>-{formatPrice(order.discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-base font-extrabold text-slate-900 dark:text-white pt-2 border-t border-slate-200 dark:border-slate-800">
              <span>Grand Total:</span>
              <span>{formatPrice(order.total)}</span>
            </div>
          </div>

          {/* Verification note */}
          <div className="p-3 rounded-xl bg-[#E7F3F0] dark:bg-[#0F4C45]/30 text-[#0F4C45] dark:text-[#2DD4BF] text-xs flex items-center gap-2">
            <CheckCircle className="w-4 h-4 shrink-0 text-[#0F4C45] dark:text-[#2DD4BF]" />
            <span>
              This is a computer-generated tax receipt from {siteSettings.siteName || 'SkillSwap'} for manual bank transfer enrollment.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
