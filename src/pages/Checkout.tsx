import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { compressReceiptFile } from '../utils/imageCompressor';
import {
  ShieldCheck,
  Copy,
  Check,
  UploadCloud,
  FileCheck,
  ArrowRight,
  Clock,
  Lock,
} from 'lucide-react';
import { Order } from '../types';

export const Checkout: React.FC = () => {
  const {
    cart,
    cartSubtotal,
    cartDiscount,
    cartTotal,
    appliedCoupon,
    formatPrice,
    currentUser,
    loginWithGoogle,
    siteSettings,
    createOrder,
    submitPaymentProof,
    showToast,
  } = useApp();

  // Active payment method selection
  const enabledBankAccounts = siteSettings.bankAccounts.filter((b) => b.enabled);
  const [selectedMethodId, setSelectedMethodId] = useState<string>(
    enabledBankAccounts[0]?.id || 'bank_alfalah'
  );

  // Copy state
  const [copiedField, setCopiedField] = useState<string | null>(null);

  // Active Order workflow state
  const [activeCreatedOrder, setActiveCreatedOrder] = useState<Order | null>(null);
  const [transactionId, setTransactionId] = useState('');
  const [receiptImage, setReceiptImage] = useState<string | null>(null);
  const [isCreatingOrder, setIsCreatingOrder] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Customer info initialized strictly from authenticated user
  const [studentName, setStudentName] = useState(currentUser?.name || '');
  const [studentEmail, setStudentEmail] = useState(currentUser?.email || '');
  const [studentPhone, setStudentPhone] = useState(currentUser?.phone || '');

  useEffect(() => {
    if (currentUser) {
      setStudentName((prev) => prev || currentUser.name || '');
      setStudentEmail((prev) => prev || currentUser.email || '');
      setStudentPhone((prev) => prev || currentUser.phone || '');
    }
  }, [currentUser]);

  const selectedAccount =
    enabledBankAccounts.find((b) => b.id === selectedMethodId) || enabledBankAccounts[0];

  const handleCopy = (text: string, fieldName: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    showToast(`Copied ${fieldName} to clipboard!`, 'info');
    setTimeout(() => setCopiedField(null), 2500);
  };

  const handleCreateOrder = async () => {
    if (!currentUser) {
      showToast('Please sign in first to generate an official order.', 'error');
      return;
    }
    if (!studentName.trim() || !studentEmail.trim()) {
      showToast('Please enter your full name and email address.', 'error');
      return;
    }
    setIsCreatingOrder(true);
    try {
      const order = await createOrder(selectedAccount?.method || 'Bank Transfer', {
        name: studentName.trim(),
        email: studentEmail.trim(),
        phone: studentPhone.trim(),
      });
      if (order) {
        setActiveCreatedOrder(order);
        showToast(
          `Order #${order.orderNumber} created! Please transfer fee and upload screenshot.`,
          'info'
        );
      }
    } finally {
      setIsCreatingOrder(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const compressed = await compressReceiptFile(file);
      setReceiptImage(compressed);
      showToast('Payment slip attached cleanly.', 'info');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to attach file.', 'error');
    }
  };

  const handleSubmitProof = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCreatedOrder) return;
    if (!receiptImage) {
      showToast('Please upload your payment screenshot or receipt.', 'error');
      return;
    }
    if (!transactionId.trim()) {
      showToast('Please enter your 10-12 digit Transaction ID.', 'error');
      return;
    }

    setIsUploading(true);
    try {
      await submitPaymentProof(activeCreatedOrder.id, receiptImage, transactionId.trim());
      setIsSubmitted(true);
    } finally {
      setIsUploading(false);
    }
  };

  if (cart.length === 0 && !activeCreatedOrder && !isSubmitted) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">No Items to Checkout</h2>
        <p className="text-sm text-slate-500">Your cart is empty. Please select a course to enroll.</p>
        <Link
          to="/services"
          className="px-5 py-2.5 rounded-full bg-[#0F4C45] text-white text-xs font-semibold inline-block"
        >
          Explore Services
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Page Title */}
      <div className="pb-4 border-b border-slate-200/80 dark:border-white/10">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Secure Enrollment Checkout
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Manual Bank Transfer & Mobile Wallet Verification (No credit card required).
        </p>
      </div>

      {isSubmitted ? (
        /* Order Submitted Success View */
        <div className="max-w-2xl mx-auto p-6 sm:p-12 rounded-3xl glass-panel border border-emerald-500/30 text-center space-y-6 shadow-2xl animate-in fade-in">
          <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto ring-8 ring-emerald-500/10">
            <Check className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <span className="px-3 py-1 rounded-full text-xs font-bold uppercase bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              Payment Under Review
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              Order #{activeCreatedOrder?.orderNumber} Received!
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto leading-relaxed">
              Your payment receipt and Transaction ID ({transactionId}) have been dispatched to our verification desk in real time.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[#E7F3F0]/65 dark:bg-[#132220] border border-[#D0E5E0] dark:border-white/10 text-xs text-left space-y-2">
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">Customer Account:</span>
              <span className="font-semibold text-[#1E282A] dark:text-white text-right break-all">
                {studentName} ({studentEmail})
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Total Transferred:</span>
              <span className="font-bold text-[#1E282A] dark:text-white">
                {formatPrice(activeCreatedOrder?.total || cartTotal)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Selected Method:</span>
              <span className="font-medium text-[#1E282A] dark:text-white">{selectedAccount?.method}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Status:</span>
              <span className="font-bold text-[#0F4C45] dark:text-[#2DD4BF]">under_review</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              to="/account?tab=orders"
              className="w-full sm:w-auto px-6 py-3 rounded-full text-xs font-bold bg-[#0F4C45] hover:bg-[#0B3B36] text-white shadow-md transition-all flex items-center justify-center gap-2"
            >
              <span>Track Orders in Student Portal</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/services"
              className="w-full sm:w-auto px-6 py-3 rounded-full text-xs font-semibold bg-[#E7F3F0] dark:bg-white/10 text-[#0F4C45] dark:text-slate-200 hover:bg-[#D5ECE6] transition-all"
            >
              Browse More Services
            </Link>
          </div>
        </div>
      ) : (
        /* Main 2-Column Checkout Layout */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Left Column: Account Details & Proof Upload */}
          <div className="lg:col-span-7 space-y-8">
            {/* Step 1: Customer Information */}
            <div className="p-5 sm:p-6 rounded-3xl bg-[#E7F3F0]/65 dark:bg-[#132220] border border-[#D0E5E0] dark:border-white/10 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-bold text-base text-[#1E282A] dark:text-white flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-[#0F4C45] text-white text-xs flex items-center justify-center font-bold">
                    1
                  </span>
                  <span>Student &amp; Enrollment Information</span>
                </h3>
                {!currentUser && (
                  <button
                    type="button"
                    onClick={() => loginWithGoogle()}
                    className="px-3.5 py-1.5 rounded-full bg-[#0F4C45] text-white text-xs font-bold hover:bg-[#0B3B36] transition-colors flex items-center gap-1.5"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Sign In with Google</span>
                  </button>
                )}
              </div>

              {!currentUser && (
                <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-800 dark:text-amber-300 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <span>Please sign in to tie your enrollment and official receipt to your account.</span>
                  <Link to="/account" className="font-bold underline shrink-0">
                    Sign In / Register &rarr;
                  </Link>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-slate-500 font-medium mb-1">Full Legal Name</label>
                  <input
                    type="text"
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full p-2.5 rounded-xl bg-white dark:bg-black/40 border border-slate-300 dark:border-white/10 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 font-medium mb-1">Email Address</label>
                  <input
                    type="email"
                    value={studentEmail}
                    onChange={(e) => setStudentEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full p-2.5 rounded-xl bg-white dark:bg-black/40 border border-slate-300 dark:border-white/10 text-slate-900 dark:text-white"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-slate-500 font-medium mb-1">WhatsApp / Phone Number</label>
                  <input
                    type="text"
                    value={studentPhone}
                    onChange={(e) => setStudentPhone(e.target.value)}
                    placeholder="+92 3XX XXXXXXX"
                    className="w-full p-2.5 rounded-xl bg-white dark:bg-black/40 border border-slate-300 dark:border-white/10 text-slate-900 dark:text-white"
                  />
                </div>
              </div>
            </div>

            {/* Step 2: Select Payment Method & View Bank Accounts */}
            <div className="p-6 rounded-3xl bg-[#E7F3F0]/65 dark:bg-[#132220] border border-[#D0E5E0] dark:border-white/10 space-y-5">
              <h3 className="font-bold text-base text-[#1E282A] dark:text-white flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[#0F4C45] text-white text-xs flex items-center justify-center font-bold">2</span>
                <span>Select Bank or Mobile Wallet</span>
              </h3>

              {/* Method Selection Tabs */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {enabledBankAccounts.map((acc) => {
                  const isSelected = selectedMethodId === acc.id;
                  return (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => setSelectedMethodId(acc.id)}
                      className={`p-3.5 rounded-2xl border text-left transition-all relative ${
                        isSelected
                          ? 'border-[#0F4C45] bg-[#0F4C45]/10 text-[#0F4C45] dark:text-[#2DD4BF] ring-2 ring-[#14B8A6]/35'
                          : 'border-[#D0E5E0] dark:border-white/10 bg-white dark:bg-black/20 text-[#1E282A] dark:text-slate-300 hover:border-[#0F4C45]/40'
                      }`}
                    >
                      <div className="font-bold text-xs truncate">{acc.method}</div>
                      <div className="text-[10px] text-[#4B5B5E] dark:text-slate-400 mt-0.5 truncate">{acc.bankName || acc.accountTitle}</div>
                      {acc.badge && (
                        <span className="inline-block mt-2 px-2 py-0.5 rounded-full text-[9px] font-bold bg-[#0F4C45]/15 text-[#0F4C45] dark:text-[#2DD4BF]">
                          {acc.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Dynamic Account Details Card with Copy Buttons */}
              {selectedAccount && (
                <div className="p-5 rounded-2xl bg-white dark:bg-black/40 border border-[#D0E5E0] dark:border-white/10 space-y-4 text-xs">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-200/60 dark:border-white/5">
                    <span className="font-bold text-sm text-[#1E282A] dark:text-white">
                      {selectedAccount.bankName || selectedAccount.method}
                    </span>
                    <span className="text-[10px] uppercase font-bold text-[#0F4C45] dark:text-[#2DD4BF] bg-[#E7F3F0] dark:bg-[#0F4C45]/30 px-2.5 py-0.5 rounded-full">
                      Official Account
                    </span>
                  </div>

                  {/* Account Title */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[10px] uppercase text-slate-400 font-bold">Account Title</div>
                      <div className="font-semibold text-[#1E282A] dark:text-white text-sm break-words">{selectedAccount.accountTitle}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(selectedAccount.accountTitle, 'Account Title')}
                      className="px-2.5 py-1 rounded-full bg-[#E7F3F0] dark:bg-white/10 hover:bg-[#0F4C45] hover:text-white text-[#0F4C45] dark:text-slate-300 flex items-center gap-1 transition-colors shrink-0"
                    >
                      {copiedField === 'Account Title' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>Copy Title</span>
                    </button>
                  </div>

                  {/* Account Number */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[10px] uppercase text-slate-400 font-bold">Account / Wallet Number</div>
                      <div className="font-mono font-bold text-[#1E282A] dark:text-white text-sm break-all">{selectedAccount.accountNumber}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(selectedAccount.accountNumber.replace(/\s+/g, ''), 'Account Number')}
                      className="px-2.5 py-1 rounded-full bg-[#E7F3F0] dark:bg-white/10 hover:bg-[#0F4C45] hover:text-white text-[#0F4C45] dark:text-slate-300 flex items-center gap-1 transition-colors shrink-0"
                    >
                      {copiedField === 'Account Number' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>Copy Number</span>
                    </button>
                  </div>

                  {/* IBAN (if available) */}
                  {selectedAccount.iban && (
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-[10px] uppercase text-slate-400 font-bold">IBAN (1-Link IBFT)</div>
                        <div className="font-mono font-bold text-[#1E282A] dark:text-white text-xs break-all">{selectedAccount.iban}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy(selectedAccount.iban || '', 'IBAN')}
                        className="px-2.5 py-1 rounded-full bg-[#E7F3F0] dark:bg-white/10 hover:bg-[#0F4C45] hover:text-white text-[#0F4C45] dark:text-slate-300 flex items-center gap-1 transition-colors shrink-0"
                      >
                        {copiedField === 'IBAN' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>Copy IBAN</span>
                      </button>
                    </div>
                  )}

                  {/* Instructions */}
                  <div className="pt-2 text-[11px] text-[#4B5B5E] dark:text-slate-400 border-t border-slate-100 dark:border-white/5">
                    <strong>Instructions:</strong> {selectedAccount.instructions}
                  </div>
                </div>
              )}
            </div>

            {/* Step 3: Order Initialization & Screenshot Upload */}
            <div className="p-6 rounded-3xl bg-[#E7F3F0]/65 dark:bg-[#132220] border border-[#D0E5E0] dark:border-white/10 space-y-5">
              <h3 className="font-bold text-base text-[#1E282A] dark:text-white flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[#0F4C45] text-white text-xs flex items-center justify-center font-bold">3</span>
                <span>Upload Payment Proof &amp; Transaction ID</span>
              </h3>

              {!activeCreatedOrder ? (
                <div className="p-6 rounded-2xl bg-white dark:bg-black/30 border border-[#D0E5E0] dark:border-white/10 text-center space-y-3">
                  <div className="text-sm font-semibold text-[#1E282A] dark:text-white">
                    Step 3A: Generate Your Official Order ID
                  </div>
                  <p className="text-xs text-[#4B5B5E] dark:text-slate-400 max-w-sm mx-auto">
                    Click below to lock in your coupon discounts and generate an official order number for this manual transfer.
                  </p>
                  <button
                    type="button"
                    onClick={handleCreateOrder}
                    disabled={isCreatingOrder || !currentUser}
                    className="px-6 py-3 rounded-full text-xs font-bold bg-[#0F4C45] hover:bg-[#0B3B36] disabled:opacity-50 disabled:cursor-not-allowed dark:bg-[#14B8A6] dark:text-[#042F2C] dark:hover:bg-[#2DD4BF] text-white shadow-md transition-all hover:scale-105"
                  >
                    {isCreatingOrder
                      ? 'Creating Order...'
                      : !currentUser
                      ? 'Sign In Above to Generate Order'
                      : `Generate Order (#${formatPrice(cartTotal)})`}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmitProof} className="space-y-4 text-xs">
                  <div className="p-3 rounded-xl bg-[#0F4C45]/10 text-[#0F4C45] dark:text-[#2DD4BF] font-medium flex items-center justify-between">
                    <span>Order Active: <strong>{activeCreatedOrder.orderNumber}</strong></span>
                    <span className="font-bold">{formatPrice(activeCreatedOrder.total)}</span>
                  </div>

                  {/* Transaction ID */}
                  <div>
                    <label className="block text-[#1E282A] dark:text-slate-300 font-bold mb-1">
                      Transaction ID / Reference Number (TID) *
                    </label>
                    <input
                      type="text"
                      value={transactionId}
                      onChange={(e) => setTransactionId(e.target.value)}
                      placeholder="e.g. 1048291048 or TXN-9842"
                      required
                      className="w-full p-3 rounded-xl bg-white dark:bg-black/40 border border-slate-300 dark:border-white/10 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-[#0F4C45]"
                    />
                    <p className="text-[10px] text-slate-400 mt-1">
                      Enter the transaction ID received in SMS or displayed on your bank slip.
                    </p>
                  </div>

                  {/* Screenshot Upload Dropzone */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[#1E282A] dark:text-slate-300 font-bold">
                        Upload Screenshot or Receipt (JPG, PNG, WEBP up to 5MB) *
                      </label>
                    </div>

                    <div className="border-2 border-dashed border-[#D0E5E0] dark:border-white/20 rounded-2xl p-6 text-center hover:border-[#0F4C45] transition-colors bg-white dark:bg-black/20">
                      {receiptImage ? (
                        <div className="space-y-3">
                          <img
                            src={receiptImage}
                            alt="Payment Receipt Preview"
                            className="max-h-48 rounded-xl mx-auto object-contain border border-slate-200 dark:border-white/10 shadow-sm"
                          />
                          <div className="flex items-center justify-center gap-3">
                            <span className="text-emerald-600 font-bold flex items-center gap-1">
                              <FileCheck className="w-4 h-4" /> Slip Attached
                            </span>
                            <button
                              type="button"
                              onClick={() => setReceiptImage(null)}
                              className="text-xs text-rose-500 hover:underline font-semibold"
                            >
                              Remove &amp; Change
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <UploadCloud className="w-10 h-10 text-[#0F4C45]/50 dark:text-[#2DD4BF]/50 mx-auto" />
                          <div className="text-[#1E282A] dark:text-slate-300 font-medium">
                            Drag &amp; drop or browse from device
                          </div>
                          <p className="text-[10px] text-slate-400">
                            Clear screenshots expedite admin review to under 20 minutes.
                          </p>
                          <input
                            type="file"
                            accept="image/png, image/jpeg, application/pdf"
                            onChange={handleFileChange}
                            className="text-xs text-slate-500 file:mr-2 file:py-1 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-[#0F4C45] file:text-white hover:file:bg-[#0B3B36] cursor-pointer"
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Submit Proof CTA */}
                  <button
                    type="submit"
                    disabled={isUploading}
                    className="w-full py-4 rounded-full font-bold text-sm bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white shadow-lg transition-all flex items-center justify-center gap-2"
                  >
                    {isUploading ? (
                      <>
                        <Clock className="w-4 h-4 animate-spin" />
                        <span>Verifying & Uploading Proof...</span>
                      </>
                    ) : (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Submit Payment Proof for Verification</span>
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Right Column: Order Summary & Reassurance */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-3xl glass-panel p-6 border border-slate-200/80 dark:border-white/10 shadow-xl space-y-5">
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white border-b pb-3 border-slate-200/80 dark:border-white/10">
                Order Items ({cart.length})
              </h3>

              <div className="space-y-3">
                {cart.map((item) => (
                  <div key={item.courseId} className="flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-3">
                      <img
                        src={item.thumbnail}
                        alt={item.title}
                        className="w-12 h-10 rounded-xl object-cover"
                      />
                      <div className="font-semibold text-slate-900 dark:text-white line-clamp-1">
                        {item.title}
                      </div>
                    </div>
                    <div className="font-bold text-slate-900 dark:text-white shrink-0">
                      {formatPrice(item.price)}
                    </div>
                  </div>
                ))}
              </div>

              {/* Price calculations */}
              <div className="border-t border-slate-200/80 dark:border-white/10 pt-4 space-y-2 text-xs">
                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                  <span>Subtotal:</span>
                  <span>{formatPrice(cartSubtotal)}</span>
                </div>
                {cartDiscount > 0 && (
                  <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-semibold">
                    <span>Discount ({appliedCoupon?.code}):</span>
                    <span>-{formatPrice(cartDiscount)}</span>
                  </div>
                )}
                <div className="border-t border-[#D0E5E0] dark:border-white/10 pt-2 flex justify-between items-baseline text-sm font-extrabold text-[#1E282A] dark:text-white">
                  <span>Total Due:</span>
                  <span className="text-xl text-[#0F4C45] dark:text-[#2DD4BF]">
                    {formatPrice(cartTotal)}
                  </span>
                </div>
              </div>

              {/* Safety notice */}
              <div className="p-3.5 rounded-2xl bg-[#E7F3F0] dark:bg-white/5 space-y-2 text-[11px] text-[#4B5B5E] dark:text-slate-400">
                <div className="flex items-center gap-2 font-bold text-[#1E282A] dark:text-white">
                  <ShieldCheck className="w-4 h-4 text-[#14B8A6]" />
                  <span>Manual Verification Protection (Status Notice)</span>
                </div>
                <p>
                  An online automated card gateway is not connected. Our 5 authorized administrators verify your 1-Link / wallet proof directly before marking payment approved.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
