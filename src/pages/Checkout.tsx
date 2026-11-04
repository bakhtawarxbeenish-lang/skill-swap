import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  ShieldCheck,
  Copy,
  Check,
  UploadCloud,
  FileCheck,
  AlertCircle,
  Building,
  Smartphone,
  CreditCard,
  ArrowRight,
  Clock,
  Sparkles,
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
    loginAsStudent,
    siteSettings,
    createOrder,
    submitPaymentProof,
    showToast,
  } = useApp();

  const navigate = useNavigate();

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
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Fallback demo student name/email
  const [studentName, setStudentName] = useState(currentUser?.name || 'Aisha Tariq');
  const [studentEmail, setStudentEmail] = useState(currentUser?.email || 'aisha.tariq@gmail.com');
  const [studentPhone, setStudentPhone] = useState(currentUser?.phone || '+92 321 4455667');

  const selectedAccount = enabledBankAccounts.find((b) => b.id === selectedMethodId) || enabledBankAccounts[0];

  const handleCopy = (text: string, fieldName: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    showToast(`Copied ${fieldName} to clipboard!`, 'info');
    setTimeout(() => setCopiedField(null), 2500);
  };

  const handleCreateOrder = () => {
    if (!currentUser) {
      loginAsStudent();
    }
    const order = createOrder(selectedAccount?.method || 'Bank Transfer');
    if (order) {
      setActiveCreatedOrder(order);
      showToast(`Order #${order.orderNumber} created! Please transfer fee and upload screenshot.`, 'info');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      showToast('File size exceeds 5MB limit. Please upload a smaller image/PDF.', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setReceiptImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleUseDemoReceipt = () => {
    // High-quality mock bank slip
    setReceiptImage('https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=600&auto=format&fit=crop&q=80');
    setTransactionId(`TXN-${Math.floor(1000000000 + Math.random() * 9000000000)}`);
    showToast('Loaded demo verified bank receipt and TID!', 'info');
  };

  const handleSubmitProof = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCreatedOrder) return;
    if (!receiptImage) {
      showToast('Please upload your payment screenshot/slip.', 'error');
      return;
    }
    if (!transactionId.trim()) {
      showToast('Please enter your 10-12 digit Transaction ID.', 'error');
      return;
    }

    setIsUploading(true);
    setTimeout(() => {
      submitPaymentProof(activeCreatedOrder.id, receiptImage, transactionId.trim());
      setIsUploading(false);
      setIsSubmitted(true);
    }, 600);
  };

  if (cart.length === 0 && !activeCreatedOrder && !isSubmitted) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">No Items to Checkout</h2>
        <p className="text-sm text-slate-500">Your cart is empty. Please select a course to enroll.</p>
        <Link to="/courses" className="px-5 py-2.5 rounded-full bg-violet-600 text-white text-xs font-semibold inline-block">
          Explore Courses
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Page Title */}
      <div className="pb-4 border-b border-slate-200/80 dark:border-white/10">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Secure Enrollment Checkout
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Manual Bank Transfer & Mobile Wallet Verification (No credit card required).
        </p>
      </div>

      {isSubmitted ? (
        /* Order Submitted Success View */
        <div className="max-w-2xl mx-auto p-8 sm:p-12 rounded-3xl glass-panel border border-emerald-500/30 text-center space-y-6 shadow-2xl animate-in fade-in">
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
              Your payment receipt and Transaction ID ({transactionId}) have been dispatched to our 6-member admin verification desk.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[#F6F6F8] dark:bg-[#151517] border border-slate-200/80 dark:border-white/10 text-xs text-left space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-500">Student Account:</span>
              <span className="font-semibold text-slate-900 dark:text-white">{studentName} ({studentEmail})</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Total Transferred:</span>
              <span className="font-bold text-slate-900 dark:text-white">{formatPrice(activeCreatedOrder?.total || cartTotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Selected Method:</span>
              <span className="font-medium text-slate-900 dark:text-white">{selectedAccount?.method}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Status:</span>
              <span className="font-bold text-sky-600 dark:text-sky-400">under_review</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              to="/account?tab=orders"
              className="w-full sm:w-auto px-6 py-3 rounded-full text-xs font-bold bg-violet-600 hover:bg-violet-700 text-white shadow-md transition-all flex items-center justify-center gap-2"
            >
              <span>Track Orders in Account</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              to="/admin"
              className="w-full sm:w-auto px-6 py-3 rounded-full text-xs font-bold bg-amber-500 hover:bg-amber-600 text-slate-950 shadow-md transition-all flex items-center justify-center gap-1.5"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Review as Admin in Panel</span>
            </Link>
          </div>
        </div>
      ) : (
        /* Main 2-Column Checkout Layout */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left Column: Account Details & Proof Upload */}
          <div className="lg:col-span-7 space-y-8">
            {/* Step 1: Student Information */}
            <div className="p-6 rounded-3xl bg-[#F6F6F8] dark:bg-[#151517] border border-slate-200/80 dark:border-white/10 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-violet-600 text-white text-xs flex items-center justify-center font-bold">1</span>
                  <span>Student & Enrollment Information</span>
                </h3>
                {!currentUser && (
                  <button
                    onClick={loginAsStudent}
                    className="text-xs text-violet-600 dark:text-violet-400 font-semibold hover:underline"
                  >
                    Quick fill as Aisha (Student)
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-slate-500 font-medium mb-1">Full Legal Name</label>
                  <input
                    type="text"
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-white dark:bg-black/40 border border-slate-300 dark:border-white/10 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 font-medium mb-1">Email Address</label>
                  <input
                    type="email"
                    value={studentEmail}
                    onChange={(e) => setStudentEmail(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-white dark:bg-black/40 border border-slate-300 dark:border-white/10 text-slate-900 dark:text-white"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-slate-500 font-medium mb-1">WhatsApp / Phone Number</label>
                  <input
                    type="text"
                    value={studentPhone}
                    onChange={(e) => setStudentPhone(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-white dark:bg-black/40 border border-slate-300 dark:border-white/10 text-slate-900 dark:text-white"
                  />
                </div>
              </div>
            </div>

            {/* Step 2: Select Payment Method & View Bank Accounts (PRD Section 5) */}
            <div className="p-6 rounded-3xl bg-[#F6F6F8] dark:bg-[#151517] border border-slate-200/80 dark:border-white/10 space-y-5">
              <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-violet-600 text-white text-xs flex items-center justify-center font-bold">2</span>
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
                          ? 'border-violet-600 bg-violet-600/10 text-violet-950 dark:text-violet-200 ring-2 ring-violet-500/30'
                          : 'border-slate-200 dark:border-white/10 bg-white/60 dark:bg-black/20 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                      }`}
                    >
                      <div className="font-bold text-xs truncate">{acc.method}</div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">{acc.bankName || acc.accountTitle}</div>
                      {acc.badge && (
                        <span className="inline-block mt-2 px-2 py-0.5 rounded-full text-[9px] font-bold bg-violet-600/15 text-violet-700 dark:text-violet-300">
                          {acc.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Dynamic Account Details Card with Copy Buttons */}
              {selectedAccount && (
                <div className="p-5 rounded-2xl bg-white dark:bg-black/40 border border-slate-200/80 dark:border-white/10 space-y-4 text-xs">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-200/60 dark:border-white/5">
                    <span className="font-bold text-sm text-slate-900 dark:text-white">
                      {selectedAccount.bankName || selectedAccount.method}
                    </span>
                    <span className="text-[10px] uppercase font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full">
                      Official Account
                    </span>
                  </div>

                  {/* Account Title */}
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-[10px] uppercase text-slate-400 font-bold">Account Title</div>
                      <div className="font-semibold text-slate-900 dark:text-white text-sm">{selectedAccount.accountTitle}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(selectedAccount.accountTitle, 'Account Title')}
                      className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-white/10 hover:bg-violet-600 hover:text-white text-slate-700 dark:text-slate-300 flex items-center gap-1 transition-colors"
                    >
                      {copiedField === 'Account Title' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>Copy Title</span>
                    </button>
                  </div>

                  {/* Account Number */}
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-[10px] uppercase text-slate-400 font-bold">Account / Wallet Number</div>
                      <div className="font-mono font-bold text-slate-900 dark:text-white text-sm">{selectedAccount.accountNumber}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(selectedAccount.accountNumber.replace(/\s+/g, ''), 'Account Number')}
                      className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-white/10 hover:bg-violet-600 hover:text-white text-slate-700 dark:text-slate-300 flex items-center gap-1 transition-colors"
                    >
                      {copiedField === 'Account Number' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>Copy Number</span>
                    </button>
                  </div>

                  {/* IBAN (if available) */}
                  {selectedAccount.iban && (
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-[10px] uppercase text-slate-400 font-bold">IBAN (1-Link IBFT)</div>
                        <div className="font-mono font-bold text-slate-900 dark:text-white text-xs">{selectedAccount.iban}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy(selectedAccount.iban || '', 'IBAN')}
                        className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-white/10 hover:bg-violet-600 hover:text-white text-slate-700 dark:text-slate-300 flex items-center gap-1 transition-colors"
                      >
                        {copiedField === 'IBAN' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>Copy IBAN</span>
                      </button>
                    </div>
                  )}

                  {/* Instructions */}
                  <div className="pt-2 text-[11px] text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-white/5">
                    <strong>Instructions:</strong> {selectedAccount.instructions}
                  </div>
                </div>
              )}
            </div>

            {/* Step 3: Order Initialization & Screenshot Upload */}
            <div className="p-6 rounded-3xl bg-[#F6F6F8] dark:bg-[#151517] border border-slate-200/80 dark:border-white/10 space-y-5">
              <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-violet-600 text-white text-xs flex items-center justify-center font-bold">3</span>
                <span>Upload Payment Proof & Transaction ID</span>
              </h3>

              {!activeCreatedOrder ? (
                <div className="p-6 rounded-2xl bg-white dark:bg-black/30 border border-slate-200/80 dark:border-white/10 text-center space-y-3">
                  <div className="text-sm font-semibold text-slate-800 dark:text-white">
                    Step 3A: Generate Your Official Order ID
                  </div>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto">
                    Click below to lock in your coupon discounts and generate an official order number for this transfer.
                  </p>
                  <button
                    onClick={handleCreateOrder}
                    className="px-6 py-3 rounded-full text-xs font-bold bg-[#6750A4] hover:bg-violet-700 dark:bg-[#D0BCFF] dark:text-[#381E72] dark:hover:bg-violet-200 text-white shadow-md transition-all hover:scale-105"
                  >
                    Generate Order (#{formatPrice(cartTotal)})
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmitProof} className="space-y-4 text-xs">
                  <div className="p-3 rounded-xl bg-violet-600/10 text-violet-800 dark:text-violet-200 font-medium flex items-center justify-between">
                    <span>Order Active: <strong>{activeCreatedOrder.orderNumber}</strong></span>
                    <span className="font-bold">{formatPrice(activeCreatedOrder.total)}</span>
                  </div>

                  {/* Transaction ID */}
                  <div>
                    <label className="block text-slate-600 dark:text-slate-300 font-bold mb-1">
                      Transaction ID / Reference Number (TID) *
                    </label>
                    <input
                      type="text"
                      value={transactionId}
                      onChange={(e) => setTransactionId(e.target.value)}
                      placeholder="e.g. 1048291048 or TXN-9842"
                      required
                      className="w-full p-3 rounded-xl bg-white dark:bg-black/40 border border-slate-300 dark:border-white/10 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                    />
                    <p className="text-[10px] text-slate-400 mt-1">
                      Enter the transaction ID received in SMS or displayed on your bank slip.
                    </p>
                  </div>

                  {/* Screenshot Upload Dropzone */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-slate-600 dark:text-slate-300 font-bold">
                        Upload Screenshot or Receipt (JPG, PNG, PDF up to 5MB) *
                      </label>
                      <button
                        type="button"
                        onClick={handleUseDemoReceipt}
                        className="text-[11px] text-violet-600 dark:text-violet-400 hover:underline font-bold flex items-center gap-1"
                      >
                        <Sparkles className="w-3 h-3" /> Auto-fill Demo Receipt
                      </button>
                    </div>

                    <div className="border-2 border-dashed border-slate-300 dark:border-white/20 rounded-2xl p-6 text-center hover:border-violet-500 transition-colors bg-white dark:bg-black/20">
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
                              Remove & Change
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <UploadCloud className="w-10 h-10 text-slate-400 mx-auto" />
                          <div className="text-slate-700 dark:text-slate-300 font-medium">
                            Drag & drop or browse from device
                          </div>
                          <p className="text-[10px] text-slate-400">
                            Clear screenshots expedite admin review to under 20 minutes.
                          </p>
                          <input
                            type="file"
                            accept="image/png, image/jpeg, application/pdf"
                            onChange={handleFileChange}
                            className="text-xs text-slate-500 file:mr-2 file:py-1 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-violet-600 file:text-white hover:file:bg-violet-700 cursor-pointer"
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
                <div className="border-t border-slate-200/80 dark:border-white/10 pt-2 flex justify-between items-baseline text-sm font-extrabold text-slate-900 dark:text-white">
                  <span>Total Due:</span>
                  <span className="text-xl text-violet-700 dark:text-violet-300">
                    {formatPrice(cartTotal)}
                  </span>
                </div>
              </div>

              {/* Safety notice */}
              <div className="p-3.5 rounded-2xl bg-slate-100 dark:bg-white/5 space-y-2 text-[11px] text-slate-600 dark:text-slate-400">
                <div className="flex items-center gap-2 font-bold text-slate-800 dark:text-white">
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />
                  <span>Manual Verification Protection</span>
                </div>
                <p>
                  Our 6 administrators review transactions directly against 1-Link bank logs. Once approved, course access is granted permanently to your account.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
