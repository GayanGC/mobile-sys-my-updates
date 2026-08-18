'use client';

import { useState, useEffect, useRef } from 'react';
import {
  X,
  Search,
  RotateCcw,
  Barcode,
  Hash,
  CheckCircle2,
  AlertTriangle,
  FileText,
  User,
  Calendar,
  DollarSign,
  Printer,
  ArrowRight,
  ShieldCheck,
  Package,
  CreditCard,
  Banknote,
  Repeat,
} from 'lucide-react';
import { Product } from './PosPage';

export interface ReturnableInvoiceItem {
  id: string;
  name: string;
  price: number;
  qty: number;
  imei?: string;
  warrantyStatus: string;
  sku: string;
}

export interface ReturnableInvoice {
  invoiceNo: string;
  date: string;
  customerName: string;
  customerPhone: string;
  paymentMethod: string;
  items: ReturnableInvoiceItem[];
}

// Mock completed orders database for return lookups
const MOCK_INVOICE_DATABASE: ReturnableInvoice[] = [
  {
    invoiceNo: 'MOB-920580',
    date: '2026-08-18 10:30 AM',
    customerName: 'Kasun Kalhara',
    customerPhone: '077-123-4567',
    paymentMethod: 'Cash',
    items: [
      {
        id: 'ret-1',
        name: 'iPhone 16 Pro Max 256GB',
        price: 449900,
        qty: 1,
        imei: '352789101234560',
        warrantyStatus: 'Active (360 Days Remaining)',
        sku: 'APL-16PM-256',
      },
    ],
  },
  {
    invoiceNo: 'MOB-720441',
    date: '2026-08-17 02:15 PM',
    customerName: 'Dilshan Madushanka',
    customerPhone: '071-987-6543',
    paymentMethod: 'Card',
    items: [
      {
        id: 'ret-2',
        name: 'Samsung Galaxy S25 Ultra 512GB',
        price: 419900,
        qty: 1,
        imei: '358234912345670',
        warrantyStatus: 'Active (355 Days Remaining)',
        sku: 'SAM-S25U-512',
      },
      {
        id: 'ret-3',
        name: 'MagSafe Leather Case',
        price: 18900,
        qty: 1,
        warrantyStatus: '6 Months Brand Warranty',
        sku: 'APL-CASE-MAG',
      },
    ],
  },
  {
    invoiceNo: 'MOB-654120',
    date: '2026-08-16 11:45 AM',
    customerName: 'Roshan Silva',
    customerPhone: '076-888-1122',
    paymentMethod: 'Cash',
    items: [
      {
        id: 'ret-4',
        name: 'AirPods Pro 4 Active ANC',
        price: 89900,
        qty: 1,
        warrantyStatus: '1 Year Apple Care',
        sku: 'APL-APP4-ANC',
      },
      {
        id: 'ret-5',
        name: 'Anker GaN 65W Charger',
        price: 14500,
        qty: 1,
        warrantyStatus: '18 Months Replacement Warranty',
        sku: 'ANK-65W-GAN',
      },
    ],
  },
  {
    invoiceNo: 'MOB-391720',
    date: '2026-08-15 04:20 PM',
    customerName: 'Sanduni Perera',
    customerPhone: '077-333-6677',
    paymentMethod: 'Koko Pay',
    items: [
      {
        id: 'ret-6',
        name: 'Google Fitbit Air Watch',
        price: 74900,
        qty: 1,
        warrantyStatus: '1 Year Warranty',
        sku: 'GGL-FIT-AIR',
      },
    ],
  },
];

interface CustomerReturnModalProps {
  onClose: () => void;
  onApplyExchangeCredit: (creditAmount: number, returnedItemName: string) => void;
  showToast: (type: 'error' | 'success' | 'info', title: string, message: string) => void;
}

export default function CustomerReturnModal({
  onClose,
  onApplyExchangeCredit,
  showToast,
}: CustomerReturnModalProps) {
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [matchedInvoice, setMatchedInvoice] = useState<ReturnableInvoice | null>(null);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [returnType, setReturnType] = useState<'refund' | 'exchange'>('refund');
  const [refundMethod, setRefundMethod] = useState<'cash' | 'card'>('cash');
  const [returnReason, setReturnReason] = useState('Defective / Hardware Fault');
  const [customReason, setCustomReason] = useState('');
  const [processedSlip, setProcessedSlip] = useState<{
    returnSlipNo: string;
    invoiceNo: string;
    customerName: string;
    itemName: string;
    imei?: string;
    returnType: 'refund' | 'exchange';
    amount: number;
    reason: string;
    date: string;
  } | null>(null);

  // Auto-focus search input on mount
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

  // Lookup invoice by invoice number, IMEI, or SKU
  const handleSearch = () => {
    const query = searchQuery.trim().toUpperCase();
    if (!query) {
      showToast('error', 'Search Query Required', 'Enter an invoice #, IMEI, or SKU barcode.');
      return;
    }

    const found = MOCK_INVOICE_DATABASE.find((inv) => {
      if (inv.invoiceNo.toUpperCase() === query) return true;
      return inv.items.some(
        (item) =>
          item.imei?.toUpperCase() === query ||
          item.sku.toUpperCase() === query ||
          item.name.toUpperCase().includes(query)
      );
    });

    if (found) {
      setMatchedInvoice(found);
      setSelectedItemId(found.items[0]?.id ?? null);
      showToast('success', 'Invoice Found', `Loaded record #${found.invoiceNo} for ${found.customerName}`);
    } else {
      setMatchedInvoice(null);
      setSelectedItemId(null);
      showToast('error', 'No Record Found', `No past transaction matches "${searchQuery}".`);
    }
  };

  const selectedItem = matchedInvoice?.items.find((i) => i.id === selectedItemId);

  const handleProcessReturn = () => {
    if (!matchedInvoice || !selectedItem) {
      showToast('error', 'Selection Required', 'Please select an item to return.');
      return;
    }

    const returnSlipNo = 'RET-' + Math.floor(100000 + Math.random() * 900000);
    const slipData = {
      returnSlipNo,
      invoiceNo: matchedInvoice.invoiceNo,
      customerName: matchedInvoice.customerName,
      itemName: selectedItem.name,
      imei: selectedItem.imei,
      returnType,
      amount: selectedItem.price,
      reason: returnReason === 'Other' ? customReason || 'Other' : returnReason,
      date: new Date().toLocaleString('en-LK', { dateStyle: 'medium', timeStyle: 'short' }),
    };

    setProcessedSlip(slipData);

    if (returnType === 'exchange') {
      onApplyExchangeCredit(selectedItem.price, selectedItem.name);
      showToast(
        'success',
        'Return & Exchange Processed',
        `Rs. ${selectedItem.price.toLocaleString()} credit applied to current POS sale!`
      );
    } else {
      showToast(
        'success',
        'Refund Processed',
        `Rs. ${selectedItem.price.toLocaleString()} refunded via ${refundMethod.toUpperCase()}.`
      );
    }
  };

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-3xl max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200 my-4">

        {/* ── Modal Header ── */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-900 text-white shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-rose-600 flex items-center justify-center shadow-md">
              <RotateCcw size={22} className="text-white" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-white leading-none">
                Process Customer Return / Exchange
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Lookup past sales by Invoice #, 15-digit IMEI, or SKU barcode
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

          {/* 1. MULTI-IDENTIFIER SEARCH BAR */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Scan Barcode, IMEI or Enter Invoice Number
            </label>
            <div className="flex gap-2">
              <div className="flex-1 flex items-center gap-3 bg-slate-50 border-2 border-slate-200 focus-within:border-blue-500 focus-within:bg-white rounded-2xl px-4 py-3 transition-all">
                <Barcode size={22} className="text-slate-400 shrink-0" />
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="e.g. MOB-920580 / 352789101234560 / APL-16PM-256..."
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
            <p className="text-[11px] text-slate-400 mt-1.5 flex items-center gap-1">
              <span>💡 Quick Demo Invoices:</span>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('MOB-920580');
                  setTimeout(() => handleSearch(), 50);
                }}
                className="font-mono text-blue-600 hover:underline font-bold"
              >
                MOB-920580
              </button>
              <span>·</span>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('358234912345670');
                  setTimeout(() => handleSearch(), 50);
                }}
                className="font-mono text-blue-600 hover:underline font-bold"
              >
                358234912345670
              </button>
              <span>·</span>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('MOB-654120');
                  setTimeout(() => handleSearch(), 50);
                }}
                className="font-mono text-blue-600 hover:underline font-bold"
              >
                MOB-654120
              </button>
            </p>
          </div>

          {/* 2. SEARCH RESULT & RESOLUTION PANEL */}
          {matchedInvoice && (
            <div className="bg-slate-50 rounded-3xl p-5 border border-slate-200 space-y-5 animate-in fade-in duration-200">
              {/* Invoice Meta Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center font-extrabold text-sm">
                    <FileText size={20} />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
                      <span>Invoice #{matchedInvoice.invoiceNo}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold">
                        Paid via {matchedInvoice.paymentMethod}
                      </span>
                    </h3>
                    <p className="text-xs text-slate-500 font-medium">
                      Sold to <strong className="text-slate-700">{matchedInvoice.customerName}</strong> ({matchedInvoice.customerPhone}) on {matchedInvoice.date}
                    </p>
                  </div>
                </div>
              </div>

              {/* Items in this invoice */}
              <div>
                <p className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">
                  Select Item to Return / Exchange
                </p>
                <div className="space-y-2">
                  {matchedInvoice.items.map((item) => {
                    const isSelected = selectedItemId === item.id;
                    return (
                      <div
                        key={item.id}
                        onClick={() => setSelectedItemId(item.id)}
                        className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex flex-wrap items-center justify-between gap-3
                          ${
                            isSelected
                              ? 'bg-white border-blue-600 shadow-md ring-2 ring-blue-500/20'
                              : 'bg-white/80 border-slate-200 hover:border-slate-300'
                          }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                              isSelected ? 'border-blue-600 bg-blue-600' : 'border-slate-300'
                            }`}
                          >
                            {isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
                          </div>
                          <div>
                            <p className="font-extrabold text-slate-900 text-sm">{item.name}</p>
                            <div className="flex flex-wrap items-center gap-2 mt-0.5 text-xs text-slate-500">
                              <span className="font-mono">SKU: {item.sku}</span>
                              {item.imei && (
                                <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-200 font-mono font-bold text-[10px]">
                                  <Hash size={10} /> {item.imei}
                                </span>
                              )}
                              <span className="inline-flex items-center gap-0.5 text-emerald-600 font-semibold">
                                <ShieldCheck size={13} /> {item.warrantyStatus}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-extrabold text-slate-900 text-sm font-mono">
                            Rs. {item.price.toLocaleString()}
                          </p>
                          <p className="text-[10px] text-slate-400">Qty: {item.qty}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Return Resolution Options */}
              {selectedItem && (
                <div className="pt-3 border-t border-slate-200 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Return Action: Refund vs Exchange */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                        Resolution Type
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setReturnType('refund')}
                          className={`p-3 rounded-2xl border text-xs font-extrabold flex items-center justify-center gap-2 transition-all
                            ${
                              returnType === 'refund'
                                ? 'bg-rose-600 text-white border-rose-600 shadow-md shadow-rose-200'
                                : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                            }`}
                        >
                          <Banknote size={16} />
                          <span>Full Refund</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setReturnType('exchange')}
                          className={`p-3 rounded-2xl border text-xs font-extrabold flex items-center justify-center gap-2 transition-all
                            ${
                              returnType === 'exchange'
                                ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-200'
                                : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                            }`}
                        >
                          <Repeat size={16} />
                          <span>Exchange Credit</span>
                        </button>
                      </div>
                    </div>

                    {/* Refund Channel or Exchange Note */}
                    <div>
                      {returnType === 'refund' ? (
                        <div>
                          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                            Refund Payout Channel
                          </label>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => setRefundMethod('cash')}
                              className={`py-3 px-2 rounded-2xl border text-xs font-bold transition-all ${
                                refundMethod === 'cash'
                                  ? 'bg-slate-900 text-white border-slate-900'
                                  : 'bg-white text-slate-700 border-slate-200'
                              }`}
                            >
                              💵 Cash Out
                            </button>
                            <button
                              type="button"
                              onClick={() => setRefundMethod('card')}
                              className={`py-3 px-2 rounded-2xl border text-xs font-bold transition-all ${
                                refundMethod === 'card'
                                  ? 'bg-slate-900 text-white border-slate-900'
                                  : 'bg-white text-slate-700 border-slate-200'
                              }`}
                            >
                              💳 Card Gateway Refund
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div>
                          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                            Exchange Credit Applied
                          </label>
                          <div className="p-3 bg-blue-100/70 border border-blue-200 rounded-2xl text-xs text-blue-900 font-medium">
                            <span className="font-bold font-mono">Rs. {selectedItem.price.toLocaleString()}</span> will be credited to current POS cart for replacement item billing.
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Return Reason Dropdown */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Reason for Return / Claim
                    </label>
                    <select
                      value={returnReason}
                      onChange={(e) => setReturnReason(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-2xl border border-slate-300 bg-white text-xs font-bold text-slate-900 outline-none focus:border-blue-500 cursor-pointer"
                    >
                      <option>Defective / Hardware Fault</option>
                      <option>Wrong Item Supplied</option>
                      <option>Customer Choice / Upgrade</option>
                      <option>Dead on Arrival (DOA)</option>
                      <option>Cosmetic / Packaging Damage</option>
                      <option>Other</option>
                    </select>
                    {returnReason === 'Other' && (
                      <input
                        type="text"
                        placeholder="Specify return reason..."
                        value={customReason}
                        onChange={(e) => setCustomReason(e.target.value)}
                        className="w-full mt-2 px-4 py-2 text-xs rounded-xl border border-slate-300 bg-white outline-none focus:border-blue-500"
                      />
                    )}
                  </div>

                  {/* Process CTA Button */}
                  <button
                    type="button"
                    onClick={handleProcessReturn}
                    className="w-full py-4 bg-slate-900 hover:bg-blue-600 text-white font-extrabold text-sm rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2"
                  >
                    <CheckCircle2 size={18} />
                    <span>
                      Confirm {returnType === 'exchange' ? 'Exchange Credit' : 'Refund'} (Rs.{' '}
                      {selectedItem.price.toLocaleString()}) &amp; Print Slip
                    </span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* 3. RETURN PROCESSED CONFIRMATION SLIP */}
          {processedSlip && (
            <div className="bg-emerald-50 border-2 border-emerald-300 rounded-3xl p-5 space-y-4 animate-in zoom-in-95 duration-200">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center">
                  <CheckCircle2 size={24} />
                </div>
                <div>
                  <h4 className="font-extrabold text-emerald-900 text-base">Return Voucher Slip Generated</h4>
                  <p className="text-xs font-mono text-emerald-700">Slip #{processedSlip.returnSlipNo} · {processedSlip.date}</p>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-4 border border-emerald-200 space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Original Invoice:</span>
                  <span className="font-mono font-bold text-slate-800">{processedSlip.invoiceNo}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Customer:</span>
                  <span className="font-bold text-slate-900">{processedSlip.customerName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Item Returned:</span>
                  <span className="font-semibold text-slate-900">{processedSlip.itemName}</span>
                </div>
                {processedSlip.imei && (
                  <div className="flex justify-between font-mono text-purple-700">
                    <span>IMEI Recorded:</span>
                    <span className="font-bold">{processedSlip.imei}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-slate-500">Reason:</span>
                  <span className="font-medium text-slate-700">{processedSlip.reason}</span>
                </div>
                <div className="pt-2 border-t border-slate-100 flex justify-between items-center text-sm font-extrabold text-emerald-700">
                  <span>{processedSlip.returnType === 'exchange' ? 'Exchange Credit Amount:' : 'Refunded Amount:'}</span>
                  <span className="font-mono">Rs. {processedSlip.amount.toLocaleString()}</span>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="flex-1 py-3 bg-white text-slate-800 border border-slate-300 hover:bg-slate-100 font-extrabold text-xs rounded-2xl flex items-center justify-center gap-2 transition-colors shadow-sm"
                >
                  <Printer size={15} />
                  <span>Print Slip</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-2xl transition-colors shadow-md"
                >
                  Done &amp; Return to POS (Esc)
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ── Modal Footer ── */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-between items-center shrink-0">
          <p className="text-xs text-slate-500">
            Returned stock is automatically re-entered into inventory quarantine.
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
