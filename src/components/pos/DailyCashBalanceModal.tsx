'use client';

import { useState, useEffect } from 'react';
import {
  X,
  DollarSign,
  TrendingUp,
  CreditCard,
  Banknote,
  ShoppingBag,
  Clock,
  Printer,
  Save,
  CheckCircle2,
  Calendar,
  Layers,
  ArrowUpRight,
  ShieldAlert,
} from 'lucide-react';

export interface ShiftSaleItem {
  name: string;
  qty: number;
  price: number;
  costPrice?: number;
}

export interface ShiftSale {
  id: string;
  orderId: string;
  time: string;
  customerName: string;
  customerPhone?: string;
  items: ShiftSaleItem[];
  paymentMethod: 'cash' | 'card' | 'installment' | 'bank' | 'koko_cheque';
  total: number;
  profit: number;
}

// Initial mock sales for the current shift
export const DEFAULT_SHIFT_SALES: ShiftSale[] = [
  {
    id: 's-1',
    orderId: 'MOB-920580',
    time: '09:15 AM',
    customerName: 'Kasun Kalhara',
    customerPhone: '077-123-4567',
    items: [{ name: 'iPhone 16 Pro Max 256GB', qty: 1, price: 449900, costPrice: 380000 }],
    paymentMethod: 'cash',
    total: 449900,
    profit: 69900,
  },
  {
    id: 's-2',
    orderId: 'MOB-720441',
    time: '10:05 AM',
    customerName: 'Dilshan Madushanka',
    customerPhone: '071-987-6543',
    items: [
      { name: 'Samsung Galaxy S25 Ultra', qty: 1, price: 419900, costPrice: 350000 },
      { name: 'MagSafe Leather Case', qty: 1, price: 18900, costPrice: 12000 },
    ],
    paymentMethod: 'card',
    total: 438800,
    profit: 76800,
  },
  {
    id: 's-3',
    orderId: 'MOB-654120',
    time: '11:20 AM',
    customerName: 'Roshan Silva',
    customerPhone: '076-888-1122',
    items: [
      { name: 'AirPods Pro 4 Active ANC', qty: 2, price: 89900, costPrice: 65000 },
      { name: 'Anker GaN 65W Charger', qty: 1, price: 14500, costPrice: 9000 },
    ],
    paymentMethod: 'cash',
    total: 194300,
    profit: 55300,
  },
  {
    id: 's-4',
    orderId: 'MOB-391720',
    time: '12:45 PM',
    customerName: 'Sanduni Perera',
    customerPhone: '077-333-6677',
    items: [{ name: 'Google Fitbit Air Watch', qty: 1, price: 74900, costPrice: 52000 }],
    paymentMethod: 'koko_cheque',
    total: 74900,
    profit: 22900,
  },
];

interface DailyCashBalanceModalProps {
  salesList?: ShiftSale[];
  onClose: () => void;
}

export default function DailyCashBalanceModal({
  salesList = DEFAULT_SHIFT_SALES,
  onClose,
}: DailyCashBalanceModalProps) {
  const [openingCashStr, setOpeningCashStr] = useState('25000');
  const [isSaved, setIsSaved] = useState(false);

  const openingCash = parseFloat(openingCashStr.replace(/[^0-9.]/g, '')) || 0;

  // Real-time calculations from salesList
  const totalSales = salesList.reduce((acc, s) => acc + s.total, 0);
  const cashSales = salesList
    .filter((s) => s.paymentMethod === 'cash')
    .reduce((acc, s) => acc + s.total, 0);
  const cardSales = salesList
    .filter((s) => s.paymentMethod === 'card')
    .reduce((acc, s) => acc + s.total, 0);
  const kokoSales = salesList
    .filter((s) => s.paymentMethod === 'koko_cheque')
    .reduce((acc, s) => acc + s.total, 0);
  const bankSales = salesList
    .filter((s) => s.paymentMethod === 'bank' || s.paymentMethod === 'installment')
    .reduce((acc, s) => acc + s.total, 0);

  const itemsSold = salesList.reduce(
    (acc, s) => acc + s.items.reduce((iAcc, item) => iAcc + item.qty, 0),
    0
  );

  const profitOfDay = salesList.reduce((acc, s) => acc + s.profit, 0);
  const systemRevenue = totalSales;

  // Formula: Expected Physical Cash = Opening Cash + Cash Sales
  const expectedPhysicalCash = openingCash + cashSales;

  const handleSaveOpening = () => {
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  // Keyboard Escape listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const paymentLabel: Record<string, { label: string; color: string }> = {
    cash: { label: 'Cash', color: 'bg-blue-50 text-blue-700 border-blue-200' },
    card: { label: 'Card', color: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
    installment: { label: 'HP Installment', color: 'bg-purple-50 text-purple-700 border-purple-200' },
    bank: { label: 'Bank', color: 'bg-teal-50 text-teal-700 border-teal-200' },
    koko_cheque: { label: 'Koko / Cheque', color: 'bg-amber-50 text-amber-700 border-amber-200' },
  };

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200 my-4">

        {/* ── Modal Header ── */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-900 text-white shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-600 flex items-center justify-center shadow-md">
              <Banknote size={22} className="text-white" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-white leading-none">
                Daily Cash Balance &amp; Drawer Reconciliation
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Register 01 · Current Shift · Colombo Flagship Boutique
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

          {/* 1. TOP METRIC TILES (2-column responsive grid) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            {/* Tile 1: Opening Cash (Editable) */}
            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 col-span-2 sm:col-span-1 flex flex-col justify-between">
              <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">
                Opening Cash (Float)
              </span>
              <div className="flex items-center gap-2 mt-2">
                <input
                  type="text"
                  value={openingCashStr}
                  onChange={(e) => setOpeningCashStr(e.target.value.replace(/[^0-9.]/g, ''))}
                  className="w-full bg-white border border-slate-300 rounded-xl px-2.5 py-1.5 font-mono font-extrabold text-slate-900 text-base outline-none focus:border-blue-500"
                />
                <button
                  onClick={handleSaveOpening}
                  title="Save Float"
                  className="px-2.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all shrink-0 shadow-sm"
                >
                  {isSaved ? <CheckCircle2 size={15} className="text-emerald-300" /> : <Save size={15} />}
                </button>
              </div>
              <p className="text-[10px] text-slate-400 mt-1">Initial drawer cash</p>
            </div>

            {/* Tile 2: Total Sales */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex flex-col justify-between">
              <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">
                Total Sales
              </span>
              <p className="text-xl font-extrabold text-slate-900 font-mono mt-1">
                Rs. {totalSales.toLocaleString()}
              </p>
              <p className="text-[10px] text-blue-600 font-bold">{salesList.length} invoices generated</p>
            </div>

            {/* Tile 3: Cash Sales */}
            <div className="bg-blue-50/70 rounded-2xl p-4 border border-blue-200 flex flex-col justify-between">
              <span className="text-[10px] font-extrabold text-blue-800 uppercase tracking-wider flex items-center justify-between">
                <span>Cash Sales</span>
                <Banknote size={14} className="text-blue-600" />
              </span>
              <p className="text-xl font-extrabold text-blue-900 font-mono mt-1">
                Rs. {cashSales.toLocaleString()}
              </p>
              <p className="text-[10px] text-blue-600 font-medium">Physical cash collected</p>
            </div>

            {/* Tile 4: Card Sales */}
            <div className="bg-indigo-50/70 rounded-2xl p-4 border border-indigo-200 flex flex-col justify-between">
              <span className="text-[10px] font-extrabold text-indigo-800 uppercase tracking-wider flex items-center justify-between">
                <span>Card Sales</span>
                <CreditCard size={14} className="text-indigo-600" />
              </span>
              <p className="text-xl font-extrabold text-indigo-900 font-mono mt-1">
                Rs. {cardSales.toLocaleString()}
              </p>
              <p className="text-[10px] text-indigo-600 font-medium">POS Terminal gateway</p>
            </div>

            {/* Tile 5: Koko Sales */}
            <div className="bg-amber-50/70 rounded-2xl p-4 border border-amber-200 flex flex-col justify-between">
              <span className="text-[10px] font-extrabold text-amber-800 uppercase tracking-wider">
                Koko / Cheque Sales
              </span>
              <p className="text-xl font-extrabold text-amber-900 font-mono mt-1">
                Rs. {kokoSales.toLocaleString()}
              </p>
              <p className="text-[10px] text-amber-600 font-medium">Installment / Cheques</p>
            </div>

            {/* Tile 6: Items Sold */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex flex-col justify-between">
              <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">
                Items Sold
              </span>
              <p className="text-xl font-extrabold text-slate-900 font-mono mt-1">
                {itemsSold} Units
              </p>
              <p className="text-[10px] text-slate-500 font-medium">Hardware volume</p>
            </div>

            {/* Tile 7: System Revenue */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex flex-col justify-between">
              <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">
                System Revenue
              </span>
              <p className="text-xl font-extrabold text-slate-900 font-mono mt-1">
                Rs. {systemRevenue.toLocaleString()}
              </p>
              <p className="text-[10px] text-slate-500 font-medium">Gross shift turnover</p>
            </div>

            {/* Tile 8: Profit of Day */}
            <div className="bg-emerald-50 rounded-2xl p-4 border border-emerald-200 flex flex-col justify-between">
              <span className="text-[10px] font-extrabold text-emerald-800 uppercase tracking-wider flex items-center justify-between">
                <span>Profit of Day</span>
                <TrendingUp size={14} className="text-emerald-600" />
              </span>
              <p className="text-xl font-extrabold text-emerald-700 font-mono mt-1">
                + Rs. {profitOfDay.toLocaleString()}
              </p>
              <p className="text-[10px] text-emerald-600 font-bold">Net gross margin</p>
            </div>
          </div>

          {/* 2. HIGHLIGHT FORMULA BANNER */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-3xl p-5 shadow-lg shadow-blue-500/20 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-extrabold uppercase tracking-widest text-blue-200">
                  Drawer Reconciliation
                </span>
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              </div>
              <h3 className="text-2xl sm:text-3xl font-extrabold font-mono mt-1">
                Expected Physical Cash: Rs. {expectedPhysicalCash.toLocaleString()}
              </h3>
              <p className="text-xs text-blue-100 font-medium mt-1">
                Formula: Opening cash (Rs. {openingCash.toLocaleString()}) + Cash sales (Rs. {cashSales.toLocaleString()})
              </p>
            </div>
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-5 py-3 bg-white text-blue-600 hover:bg-blue-50 rounded-2xl font-extrabold text-xs shadow-md transition-all shrink-0 active:scale-95"
            >
              <Printer size={15} />
              Print Shift Report
            </button>
          </div>

          {/* 3. LIVE SALES HISTORY LOG TABLE */}
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock size={16} className="text-blue-600" />
                <h4 className="font-extrabold text-slate-900 text-sm">Live Shift Sales History</h4>
              </div>
              <span className="text-xs font-bold text-slate-500">{salesList.length} Transactions</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100/70 border-b border-slate-200 text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">
                    <th className="py-3 px-4">Time</th>
                    <th className="py-3 px-4">Customer</th>
                    <th className="py-3 px-4">Items &amp; Details</th>
                    <th className="py-3 px-4">Payment</th>
                    <th className="py-3 px-4 text-right">Total (Rs.)</th>
                    <th className="py-3 px-4 text-right">Profit (Rs.)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {salesList.map((sale) => (
                    <tr key={sale.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4 font-mono font-medium text-slate-500 whitespace-nowrap">
                        {sale.time}
                        <p className="text-[10px] text-slate-400">{sale.orderId}</p>
                      </td>
                      <td className="py-3 px-4 font-bold text-slate-900">
                        {sale.customerName}
                        {sale.customerPhone && (
                          <p className="text-[10px] text-slate-400 font-normal">{sale.customerPhone}</p>
                        )}
                      </td>
                      <td className="py-3 px-4 text-slate-700 max-w-xs">
                        {sale.items.map((item, idx) => (
                          <div key={idx} className="truncate">
                            <span className="font-semibold">{item.qty}×</span> {item.name}
                          </div>
                        ))}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${
                            paymentLabel[sale.paymentMethod]?.color ?? 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {paymentLabel[sale.paymentMethod]?.label ?? sale.paymentMethod}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-extrabold text-slate-900 font-mono">
                        Rs. {sale.total.toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-right font-extrabold text-emerald-600 font-mono">
                        + Rs. {sale.profit.toLocaleString()}
                      </td>
                    </tr>
                  ))}

                  {salesList.length === 0 && (
                    <tr>
                      <td colSpan={6} className="text-center py-10 text-slate-400 font-medium">
                        No sales recorded yet during this shift.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* ── Modal Footer ── */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-between items-center shrink-0">
          <p className="text-xs text-slate-500">
            Shift balance updates dynamically with every processed sale.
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
