'use client';

import { useState, useEffect, useRef } from 'react';
import {
  X,
  Search,
  CreditCard,
  Banknote,
  Building2,
  CheckCircle2,
  Calendar,
  User,
  Phone,
  FileText,
  DollarSign,
  Printer,
  AlertTriangle,
  ChevronRight,
  ShieldCheck,
  Hash,
} from 'lucide-react';

export interface HPRecord {
  agreementNo: string;
  invoiceNo: string;
  customerName: string;
  phone: string;
  nic: string;
  item: string;
  originalPrice: number;
  downPayment: number;
  totalPayable: number;
  totalPaid: number;
  remainingBalance: number;
  monthlyAmount: number;
  paidMonths: number;
  durationMonths: number;
  nextDueDate: string;
  status: 'ACTIVE' | 'OVERDUE' | 'COMPLETED';
}

const MOCK_HP_DATABASE: HPRecord[] = [
  {
    agreementNo: 'HP-2026-0089',
    invoiceNo: 'MOB-720441',
    customerName: 'Dilshan Madushanka',
    phone: '071-987-6543',
    nic: '199583726190',
    item: 'Samsung Galaxy S25 Ultra 512GB',
    originalPrice: 419900,
    downPayment: 50000,
    totalPayable: 388395,
    totalPaid: 179720,
    remainingBalance: 208675,
    monthlyAmount: 32366,
    paidMonths: 4,
    durationMonths: 12,
    nextDueDate: '2026-08-25',
    status: 'ACTIVE',
  },
  {
    agreementNo: 'HP-2026-0092',
    invoiceNo: 'MOB-920580',
    customerName: 'Kasun Kalhara',
    phone: '077-123-4567',
    nic: '19928374928V',
    item: 'iPhone 16 Pro Max 256GB',
    originalPrice: 449900,
    downPayment: 75000,
    totalPayable: 393645,
    totalPaid: 131215,
    remainingBalance: 262430,
    monthlyAmount: 32803,
    paidMonths: 2,
    durationMonths: 12,
    nextDueDate: '2026-08-20',
    status: 'OVERDUE',
  },
  {
    agreementNo: 'HP-2026-0074',
    invoiceNo: 'MOB-500881',
    customerName: 'Thilina Jayasinghe',
    phone: '070-555-9900',
    nic: '199028374619',
    item: 'PlayStation 5 Pro 2TB',
    originalPrice: 319900,
    downPayment: 40000,
    totalPayable: 293895,
    totalPaid: 244910,
    remainingBalance: 48985,
    monthlyAmount: 24491,
    paidMonths: 10,
    durationMonths: 12,
    nextDueDate: '2026-08-28',
    status: 'ACTIVE',
  },
  {
    agreementNo: 'HP-2026-0061',
    invoiceNo: 'MOB-298450',
    customerName: 'Isuru Bandara',
    phone: '071-222-5588',
    nic: '199738291048',
    item: 'Apple Watch Series 10 + Accessories',
    originalPrice: 148800,
    downPayment: 30000,
    totalPayable: 124740,
    totalPaid: 62370,
    remainingBalance: 62370,
    monthlyAmount: 20790,
    paidMonths: 3,
    durationMonths: 6,
    nextDueDate: '2026-08-22',
    status: 'ACTIVE',
  },
];

interface InstallmentPaymentReceipt {
  receiptNo: string;
  agreementNo: string;
  customerName: string;
  item: string;
  previousBalance: number;
  amountPaid: number;
  newRemainingBalance: number;
  paymentMethod: 'Cash' | 'Card' | 'Bank Transfer';
  date: string;
  installmentNo: number;
  totalMonths: number;
}

interface InstallmentCollectionModalProps {
  onClose: () => void;
  onPaymentCollected: (amount: number, customerName: string, agreementNo: string, method: 'cash' | 'card' | 'bank') => void;
  showToast: (type: 'error' | 'success' | 'info', title: string, message: string) => void;
}

export default function InstallmentCollectionModal({
  onClose,
  onPaymentCollected,
  showToast,
}: InstallmentCollectionModalProps) {
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [matchedRecord, setMatchedRecord] = useState<HPRecord | null>(null);
  const [paymentAmountStr, setPaymentAmountStr] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'Cash' | 'Card' | 'Bank Transfer'>('Cash');
  const [receipt, setReceipt] = useState<InstallmentPaymentReceipt | null>(null);

  // Auto-focus lookup input on mount
  useEffect(() => {
    searchInputRef.current?.focus();
  }, []);

  // Keyboard Escape listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleSearch = () => {
    const query = searchQuery.trim().toUpperCase();
    if (!query) {
      showToast('error', 'Search Query Required', 'Enter an Agreement #, Customer Phone, or NIC.');
      return;
    }

    const found = MOCK_HP_DATABASE.find(
      (r) =>
        r.agreementNo.toUpperCase() === query ||
        r.invoiceNo.toUpperCase() === query ||
        r.phone.includes(query) ||
        r.nic.toUpperCase() === query ||
        r.customerName.toUpperCase().includes(query)
    );

    if (found) {
      setMatchedRecord(found);
      setPaymentAmountStr(found.monthlyAmount.toString());
      showToast('success', 'Agreement Loaded', `Found agreement for ${found.customerName}`);
    } else {
      setMatchedRecord(null);
      showToast('error', 'No Record Found', `No active agreement found for "${searchQuery}".`);
    }
  };

  const handleCollectPayment = () => {
    if (!matchedRecord) return;

    const amount = parseFloat(paymentAmountStr.replace(/[^0-9.]/g, '')) || 0;
    if (amount <= 0) {
      showToast('error', 'Invalid Amount', 'Please enter a valid payment amount.');
      return;
    }

    if (amount > matchedRecord.remainingBalance) {
      showToast('error', 'Amount Exceeds Balance', `Amount cannot exceed remaining balance (Rs. ${matchedRecord.remainingBalance.toLocaleString()}).`);
      return;
    }

    const newBalance = Math.max(0, matchedRecord.remainingBalance - amount);
    const receiptNo = 'HP-REC-' + Math.floor(100000 + Math.random() * 900000);

    const generatedReceipt: InstallmentPaymentReceipt = {
      receiptNo,
      agreementNo: matchedRecord.agreementNo,
      customerName: matchedRecord.customerName,
      item: matchedRecord.item,
      previousBalance: matchedRecord.remainingBalance,
      amountPaid: amount,
      newRemainingBalance: newBalance,
      paymentMethod,
      date: new Date().toLocaleString('en-LK', { dateStyle: 'medium', timeStyle: 'short' }),
      installmentNo: matchedRecord.paidMonths + 1,
      totalMonths: matchedRecord.durationMonths,
    };

    setReceipt(generatedReceipt);

    // Convert method to pos lower-case type
    const methodMapped = paymentMethod === 'Cash' ? 'cash' : paymentMethod === 'Card' ? 'card' : 'bank';
    onPaymentCollected(amount, matchedRecord.customerName, matchedRecord.agreementNo, methodMapped);

    showToast(
      'success',
      'Payment Recorded Successfully',
      `Rs. ${amount.toLocaleString()} collected for Agreement #${matchedRecord.agreementNo}`
    );
  };

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-3xl max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200 my-4">

        {/* ── Modal Header ── */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-900 text-white shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-600 flex items-center justify-center shadow-md">
              <CreditCard size={22} className="text-white" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-white leading-none">
                POS Quick Installment (HP) Collection
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Collect monthly customer installment dues and print instant payment slips
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* ── Modal Scrollable Body ── */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">

          {/* 1. LOOKUP TOOLBAR */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Search Agreement #, Invoice #, Customer Phone, or NIC
            </label>
            <div className="flex gap-2">
              <div className="flex-1 flex items-center gap-3 bg-slate-50 border-2 border-slate-200 focus-within:border-blue-500 focus-within:bg-white rounded-2xl px-4 py-3 transition-all">
                <Search size={20} className="text-slate-400 shrink-0" />
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="e.g. HP-2026-0089 / 071-987-6543 / 19928374928V..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleSearch();
                    }
                  }}
                  className="flex-1 bg-transparent text-sm font-mono font-bold text-slate-900 placeholder-slate-400 outline-none min-w-0"
                />
                {searchQuery && (
                  <button onClick={() => setSearchQuery('')} className="text-slate-400 hover:text-slate-600">
                    <X size={16} />
                  </button>
                )}
              </div>
              <button
                onClick={handleSearch}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs rounded-2xl shadow-md transition-all flex items-center gap-2 shrink-0 active:scale-95"
              >
                <Search size={16} />
                <span>Search</span>
              </button>
            </div>

            {/* Quick preset links */}
            <p className="text-[11px] text-slate-400 mt-1.5 flex items-center gap-1.5">
              <span>💡 Quick Demo:</span>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('HP-2026-0089');
                  setTimeout(() => handleSearch(), 50);
                }}
                className="font-mono text-blue-600 hover:underline font-bold"
              >
                HP-2026-0089
              </button>
              <span>·</span>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('077-123-4567');
                  setTimeout(() => handleSearch(), 50);
                }}
                className="font-mono text-blue-600 hover:underline font-bold"
              >
                077-123-4567 (Overdue)
              </button>
              <span>·</span>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('HP-2026-0074');
                  setTimeout(() => handleSearch(), 50);
                }}
                className="font-mono text-blue-600 hover:underline font-bold"
              >
                HP-2026-0074
              </button>
            </p>
          </div>

          {/* 2. MATCHED AGREEMENT & PAYMENT FORM */}
          {matchedRecord && !receipt && (
            <div className="bg-slate-50 rounded-3xl p-5 border border-slate-200 space-y-5 animate-in fade-in duration-200">
              {/* Header Info */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-extrabold text-blue-600 text-sm">{matchedRecord.agreementNo}</span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                        matchedRecord.status === 'OVERDUE'
                          ? 'bg-rose-100 text-rose-700 border border-rose-200'
                          : 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                      }`}
                    >
                      {matchedRecord.status}
                    </span>
                  </div>
                  <h3 className="font-extrabold text-slate-900 text-base mt-0.5">{matchedRecord.customerName}</h3>
                  <p className="text-xs text-slate-500 font-medium">NIC: {matchedRecord.nic} · Phone: {matchedRecord.phone}</p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Remaining Balance</span>
                  <p className="text-2xl font-extrabold text-slate-900 font-mono">
                    Rs. {matchedRecord.remainingBalance.toLocaleString()}
                  </p>
                  <p className="text-[10px] text-blue-600 font-bold">
                    Next Due: {matchedRecord.nextDueDate} (Rs. {matchedRecord.monthlyAmount.toLocaleString()})
                  </p>
                </div>
              </div>

              {/* Terms Overview Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                <div className="bg-white p-3 rounded-2xl border border-slate-200">
                  <span className="text-[10px] text-slate-400 uppercase font-bold">Purchased Hardware</span>
                  <p className="font-bold text-slate-900 mt-0.5 truncate">{matchedRecord.item}</p>
                </div>
                <div className="bg-white p-3 rounded-2xl border border-slate-200">
                  <span className="text-[10px] text-slate-400 uppercase font-bold">Original Price</span>
                  <p className="font-bold text-slate-900 mt-0.5 font-mono">Rs. {matchedRecord.originalPrice.toLocaleString()}</p>
                </div>
                <div className="bg-white p-3 rounded-2xl border border-slate-200">
                  <span className="text-[10px] text-slate-400 uppercase font-bold">Total Paid so Far</span>
                  <p className="font-bold text-emerald-600 mt-0.5 font-mono">Rs. {matchedRecord.totalPaid.toLocaleString()}</p>
                </div>
                <div className="bg-white p-3 rounded-2xl border border-slate-200">
                  <span className="text-[10px] text-slate-400 uppercase font-bold">Progress</span>
                  <p className="font-bold text-blue-600 mt-0.5 font-mono">{matchedRecord.paidMonths} / {matchedRecord.durationMonths} Months</p>
                </div>
              </div>

              {/* Collection Form */}
              <div className="pt-2 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Payment Amount Input */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Collection Amount (Rs.) *
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-bold text-slate-400 text-sm">Rs.</span>
                      <input
                        type="text"
                        value={paymentAmountStr}
                        onChange={(e) => setPaymentAmountStr(e.target.value.replace(/[^0-9.]/g, ''))}
                        className="w-full pl-10 pr-4 py-3 bg-white border border-slate-300 rounded-2xl font-mono font-extrabold text-base text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                      />
                    </div>
                    {/* Quick Amount Pills */}
                    <div className="flex gap-1.5 mt-2">
                      <button
                        type="button"
                        onClick={() => setPaymentAmountStr(matchedRecord.monthlyAmount.toString())}
                        className="px-2.5 py-1 rounded-lg bg-blue-100 text-blue-700 text-[10px] font-bold hover:bg-blue-200 transition-colors"
                      >
                        1 Month (Rs. {matchedRecord.monthlyAmount.toLocaleString()})
                      </button>
                      <button
                        type="button"
                        onClick={() => setPaymentAmountStr((matchedRecord.monthlyAmount * 2).toString())}
                        className="px-2.5 py-1 rounded-lg bg-slate-200 text-slate-700 text-[10px] font-bold hover:bg-slate-300 transition-colors"
                      >
                        2 Months
                      </button>
                      <button
                        type="button"
                        onClick={() => setPaymentAmountStr(matchedRecord.remainingBalance.toString())}
                        className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 text-[10px] font-bold hover:bg-emerald-200 transition-colors"
                      >
                        Full Balance
                      </button>
                    </div>
                  </div>

                  {/* Payment Method Selector */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Payment Method
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: 'Cash', icon: Banknote },
                        { id: 'Card', icon: CreditCard },
                        { id: 'Bank Transfer', icon: Building2 },
                      ].map(({ id, icon: Icon }) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setPaymentMethod(id as any)}
                          className={`py-3 px-1 rounded-2xl border text-xs font-bold flex flex-col items-center justify-center gap-1 transition-all
                            ${
                              paymentMethod === id
                                ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-200'
                                : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                            }`}
                        >
                          <Icon size={16} />
                          <span className="text-[10px] truncate w-full text-center">{id}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Confirm CTA */}
                <button
                  type="button"
                  onClick={handleCollectPayment}
                  className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm rounded-2xl shadow-lg shadow-blue-200 hover:shadow-blue-300 transition-all flex items-center justify-center gap-2"
                >
                  <CheckCircle2 size={18} />
                  <span>Collect Payment &amp; Print HP Receipt</span>
                </button>
              </div>
            </div>
          )}

          {/* 3. ITEMISED PRINTABLE HP PAYMENT SLIP */}
          {receipt && (
            <div className="bg-emerald-50 border-2 border-emerald-300 rounded-3xl p-6 space-y-4 animate-in zoom-in-95 duration-200">
              <div className="text-center pb-4 border-b border-dashed border-emerald-200">
                <div className="w-12 h-12 bg-emerald-600 text-white rounded-full flex items-center justify-center mx-auto mb-2 shadow-md">
                  <CheckCircle2 size={28} />
                </div>
                <h3 className="font-extrabold text-slate-900 text-lg">Mobixa Installment Receipt</h3>
                <p className="text-xs text-emerald-800 font-mono">Slip #{receipt.receiptNo} · {receipt.date}</p>
              </div>

              <div className="bg-white rounded-2xl p-4 border border-emerald-200 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Agreement No:</span>
                  <span className="font-mono font-bold text-blue-600">{receipt.agreementNo}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Customer:</span>
                  <span className="font-bold text-slate-900">{receipt.customerName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Hardware Item:</span>
                  <span className="font-semibold text-slate-800">{receipt.item}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Installment Period:</span>
                  <span className="font-bold">Installment #{receipt.installmentNo} of {receipt.totalMonths}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Payment Channel:</span>
                  <span className="font-bold uppercase text-blue-600">{receipt.paymentMethod}</span>
                </div>
                <div className="pt-2 border-t border-slate-100 flex justify-between items-center text-sm font-extrabold text-emerald-600">
                  <span>Amount Collected:</span>
                  <span className="font-mono">Rs. {receipt.amountPaid.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-600 font-medium">
                  <span>Previous Balance:</span>
                  <span className="font-mono">Rs. {receipt.previousBalance.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-900 font-extrabold text-xs">
                  <span>New Outstanding Balance:</span>
                  <span className="font-mono text-blue-600">Rs. {receipt.newRemainingBalance.toLocaleString()}</span>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="flex-1 py-3 bg-white text-slate-800 border border-slate-300 hover:bg-slate-100 font-extrabold text-xs rounded-2xl flex items-center justify-center gap-2 transition-colors shadow-sm"
                >
                  <Printer size={15} />
                  <span>Print Receipt</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-2xl transition-colors shadow-md"
                >
                  Done (Esc)
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ── Modal Footer ── */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-between items-center shrink-0">
          <p className="text-xs text-slate-500">
            Cash collected through this modal logs automatically into the Shift Cash Drawer.
          </p>
          <button
            onClick={onClose}
            className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs rounded-2xl shadow-sm transition-all"
          >
            Close (Esc)
          </button>
        </div>
      </div>
    </div>
  );
}
