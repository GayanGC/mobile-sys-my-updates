'use client';

import { useState } from 'react';
import {
  Banknote,
  TrendingUp,
  Calendar,
  Download,
  Search,
  Filter,
  ChevronDown,
  CheckCircle2,
  XCircle,
  Clock,
  Smartphone,
  Zap,
  RefreshCw,
  Save,
  Receipt,
  ArrowUpRight,
} from 'lucide-react';

// ── Types ────────────────────────────────────────────────────────────────────
type Operator = 'Dialog' | 'Mobitel' | 'Airtel' | 'Hutch' | 'Electricity' | 'Water';
type TxType = 'Reload' | 'Bill Pay' | 'Scratch Card';
type TxStatus = 'Success' | 'Failed' | 'Pending';

interface DailyRecon {
  operator: Operator;
  openingBalance: string;
  addedStock: string;
  closingBalance: string;
}

interface Transaction {
  id: string;
  dateTime: string;
  mobile: string;
  operator: Operator;
  type: TxType;
  cashier: string;
  amount: number;
  status: TxStatus;
}

// ── Mock Data ─────────────────────────────────────────────────────────────────
const mockTransactions: Transaction[] = [
  { id: 'TX-001', dateTime: '2026-08-19 08:14', mobile: '077-123-4567', operator: 'Dialog',      type: 'Reload',      cashier: 'Nimal', amount: 500,  status: 'Success' },
  { id: 'TX-002', dateTime: '2026-08-19 08:31', mobile: '071-987-6543', operator: 'Mobitel',     type: 'Reload',      cashier: 'Nimal', amount: 1000, status: 'Success' },
  { id: 'TX-003', dateTime: '2026-08-19 09:02', mobile: '076-555-1122', operator: 'Electricity', type: 'Bill Pay',    cashier: 'Kasun', amount: 3500, status: 'Success' },
  { id: 'TX-004', dateTime: '2026-08-19 09:45', mobile: '070-444-3322', operator: 'Airtel',      type: 'Scratch Card',cashier: 'Nimal', amount: 200,  status: 'Failed'  },
  { id: 'TX-005', dateTime: '2026-08-19 10:10', mobile: '075-321-0987', operator: 'Hutch',       type: 'Reload',      cashier: 'Kasun', amount: 750,  status: 'Success' },
  { id: 'TX-006', dateTime: '2026-08-19 10:55', mobile: '077-111-2233', operator: 'Dialog',      type: 'Bill Pay',    cashier: 'Nimal', amount: 6200, status: 'Success' },
  { id: 'TX-007', dateTime: '2026-08-19 11:23', mobile: '071-777-8899', operator: 'Mobitel',     type: 'Reload',      cashier: 'Kasun', amount: 500,  status: 'Pending' },
  { id: 'TX-008', dateTime: '2026-08-19 12:01', mobile: '076-990-1234', operator: 'Water',       type: 'Bill Pay',    cashier: 'Nimal', amount: 1850, status: 'Success' },
  { id: 'TX-009', dateTime: '2026-08-19 12:40', mobile: '070-660-5511', operator: 'Dialog',      type: 'Scratch Card',cashier: 'Kasun', amount: 100,  status: 'Success' },
  { id: 'TX-010', dateTime: '2026-08-19 13:15', mobile: '075-888-4455', operator: 'Airtel',      type: 'Reload',      cashier: 'Nimal', amount: 300,  status: 'Success' },
];

const OPERATORS: Operator[] = ['Dialog', 'Mobitel', 'Airtel', 'Hutch', 'Electricity', 'Water'];
const TX_TYPES: TxType[] = ['Reload', 'Bill Pay', 'Scratch Card'];

const operatorColors: Record<Operator, string> = {
  Dialog:      'bg-red-100 text-red-700',
  Mobitel:     'bg-blue-100 text-blue-700',
  Airtel:      'bg-red-50 text-red-500',
  Hutch:       'bg-yellow-100 text-yellow-700',
  Electricity: 'bg-amber-100 text-amber-700',
  Water:       'bg-cyan-100 text-cyan-700',
};

export default function ReloadsPage() {
  const [reconOperator, setReconOperator] = useState<Operator>('Dialog');
  const [reconData, setReconData] = useState<Record<Operator, DailyRecon>>({
    Dialog:      { operator: 'Dialog',      openingBalance: '25000', addedStock: '50000', closingBalance: '18500' },
    Mobitel:     { operator: 'Mobitel',     openingBalance: '15000', addedStock: '30000', closingBalance: '12000' },
    Airtel:      { operator: 'Airtel',      openingBalance: '5000',  addedStock: '10000', closingBalance: '4200'  },
    Hutch:       { operator: 'Hutch',       openingBalance: '8000',  addedStock: '15000', closingBalance: '6800'  },
    Electricity: { operator: 'Electricity', openingBalance: '30000', addedStock: '60000', closingBalance: '20000' },
    Water:       { operator: 'Water',       openingBalance: '10000', addedStock: '20000', closingBalance: '7500'  },
  });
  const [savedRecon, setSavedRecon] = useState<Operator | null>(null);

  // Filters
  const [searchQ, setSearchQ] = useState('');
  const [filterOperator, setFilterOperator] = useState<Operator | 'ALL'>('ALL');
  const [filterType, setFilterType] = useState<TxType | 'ALL'>('ALL');

  // Metric calculations
  const totalCount = mockTransactions.length;
  const totalVolume = mockTransactions.reduce((s, t) => s + t.amount, 0);
  const todayCount = mockTransactions.filter(t => t.dateTime.startsWith('2026-08-19')).length;
  const todayVolume = mockTransactions
    .filter(t => t.dateTime.startsWith('2026-08-19') && t.status === 'Success')
    .reduce((s, t) => s + t.amount, 0);

  // Current recon
  const cur = reconData[reconOperator];
  const opening = parseFloat(cur.openingBalance) || 0;
  const added   = parseFloat(cur.addedStock) || 0;
  const closing = parseFloat(cur.closingBalance) || 0;
  const sellOut = Math.max(0, (opening + added) - closing);

  const updateRecon = (field: keyof DailyRecon, value: string) => {
    setReconData(prev => ({
      ...prev,
      [reconOperator]: { ...prev[reconOperator], [field]: value.replace(/[^0-9.]/g, '') },
    }));
    setSavedRecon(null);
  };

  // Filtered transactions
  const filtered = mockTransactions.filter(t => {
    const q = searchQ.toLowerCase();
    const matchSearch = t.mobile.toLowerCase().includes(q) || t.operator.toLowerCase().includes(q) || t.cashier.toLowerCase().includes(q) || t.id.toLowerCase().includes(q);
    const matchOp = filterOperator === 'ALL' || t.operator === filterOperator;
    const matchType = filterType === 'ALL' || t.type === filterType;
    return matchSearch && matchOp && matchType;
  });

  const statusBadge = (s: TxStatus) => {
    if (s === 'Success') return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-600 text-[10px] font-extrabold border border-emerald-100"><CheckCircle2 size={11} /> Success</span>;
    if (s === 'Failed')  return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-50 text-rose-600 text-[10px] font-extrabold border border-rose-100"><XCircle size={11} /> Failed</span>;
    return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-600 text-[10px] font-extrabold border border-amber-100"><Clock size={11} /> Pending</span>;
  };

  return (
    <div className="w-full min-h-screen bg-slate-100">

      {/* ── Page Header ── */}
      <div className="w-full bg-slate-900 text-white px-6 sm:px-10 md:px-16 lg:px-24 xl:px-32 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-300 text-xs font-bold uppercase tracking-widest mb-3">
              <Zap size={13} />
              Admin · Reloads & Payments
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold leading-none">Reloads & Bill Payments</h1>
            <p className="text-slate-400 text-sm mt-2">Daily operator reconciliation and live transaction log.</p>
          </div>
          <button className="inline-flex items-center gap-2 px-5 py-3 bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-sm rounded-2xl shadow-lg shadow-blue-900/30 transition-all">
            <Download size={16} /> Export CSV
          </button>
        </div>
      </div>

      <div className="w-full px-6 sm:px-10 md:px-16 lg:px-24 xl:px-32 py-8 space-y-8">

        {/* ── METRIC CARDS ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            { icon: Receipt,    label: 'Total Reloads',        value: totalCount.toString(),                           sub: 'All-time transactions',     color: 'bg-blue-50 text-blue-600'    },
            { icon: Banknote,   label: 'Total Volume',         value: `Rs. ${totalVolume.toLocaleString()}`,           sub: 'All-time sell-out',         color: 'bg-emerald-50 text-emerald-600' },
            { icon: Calendar,   label: "Today's Transactions", value: todayCount.toString(),                           sub: 'Processed today',           color: 'bg-amber-50 text-amber-600'  },
            { icon: TrendingUp, label: "Today's Volume",       value: `Rs. ${todayVolume.toLocaleString()}`,           sub: 'Successful sell-out today', color: 'bg-purple-50 text-purple-600' },
          ].map(({ icon: Icon, label, value, sub, color }) => (
            <div key={label} className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex items-center gap-4">
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${color}`}>
                <Icon size={28} />
              </div>
              <div>
                <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">{label}</p>
                <p className="text-2xl font-extrabold text-slate-900 mt-0.5 leading-none">{value}</p>
                <p className="text-[11px] text-slate-400 mt-0.5">{sub}</p>
              </div>
            </div>
          ))}
        </div>

        {/* ── DAILY RECONCILIATION PANEL ── */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">Daily Operator Reconciliation</h2>
              <p className="text-xs text-slate-500 mt-0.5">Enter today's opening, added stock, and closing balance to auto-calculate sell-out.</p>
            </div>

            {/* Operator selector */}
            <div className="flex flex-wrap gap-2">
              {OPERATORS.map((op) => (
                <button
                  key={op}
                  onClick={() => { setReconOperator(op); setSavedRecon(null); }}
                  className={`px-4 py-2 rounded-2xl text-xs font-extrabold transition-all duration-150
                    ${reconOperator === op
                      ? 'bg-blue-600 text-white shadow-md'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                >
                  {op}
                </button>
              ))}
            </div>
          </div>

          <div className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Opening Balance */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Opening Stock Balance (Rs.)</label>
              <input
                type="text"
                inputMode="numeric"
                value={cur.openingBalance}
                onChange={e => updateRecon('openingBalance', e.target.value)}
                className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-slate-900 font-extrabold text-lg outline-none focus:border-blue-500 focus:bg-white transition-all"
              />
            </div>

            {/* Added Stock */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Daily Stock Added / Purchased (Rs.)</label>
              <input
                type="text"
                inputMode="numeric"
                value={cur.addedStock}
                onChange={e => updateRecon('addedStock', e.target.value)}
                className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-slate-900 font-extrabold text-lg outline-none focus:border-blue-500 focus:bg-white transition-all"
              />
            </div>

            {/* Closing Balance */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Closing Stock Balance (Rs.)</label>
              <input
                type="text"
                inputMode="numeric"
                value={cur.closingBalance}
                onChange={e => updateRecon('closingBalance', e.target.value)}
                className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-slate-900 font-extrabold text-lg outline-none focus:border-blue-500 focus:bg-white transition-all"
              />
            </div>

            {/* Auto-Calculated Sell-Out */}
            <div>
              <label className="block text-xs font-bold text-blue-600 uppercase tracking-wider mb-2">
                Auto-Calculated Sell-Out (Rs.) <ArrowUpRight size={12} className="inline" />
              </label>
              <div className="w-full px-4 py-3 rounded-2xl border-2 border-blue-200 bg-blue-50 text-blue-700 font-extrabold text-xl select-none">
                Rs. {sellOut.toLocaleString()}
              </div>
              <p className="text-[11px] text-slate-400 mt-1">(Opening + Added) − Closing</p>
            </div>
          </div>

          <div className="px-6 pb-6">
            <button
              onClick={() => setSavedRecon(reconOperator)}
              className="inline-flex items-center gap-2 px-6 py-3 bg-slate-900 hover:bg-blue-600 text-white font-extrabold text-sm rounded-2xl transition-all duration-200 shadow-sm"
            >
              <Save size={16} />
              Save Daily Reconciliation — {reconOperator}
            </button>
            {savedRecon === reconOperator && (
              <span className="ml-4 inline-flex items-center gap-1.5 text-emerald-600 text-sm font-bold">
                <CheckCircle2 size={16} /> Saved successfully!
              </span>
            )}
          </div>
        </div>

        {/* ── TRANSACTION LOG ── */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          {/* Filter Toolbar */}
          <div className="px-6 py-5 border-b border-slate-100 flex flex-wrap items-center gap-4">
            <h2 className="text-lg font-extrabold text-slate-900 mr-auto">Transaction Log</h2>

            {/* Search */}
            <div className="flex items-center gap-2 px-4 py-2.5 rounded-2xl border border-slate-200 bg-slate-50 focus-within:border-blue-400 focus-within:bg-white transition-all min-w-64">
              <Search size={15} className="text-slate-400 shrink-0" />
              <input
                type="text"
                placeholder="Mobile, operator, cashier..."
                value={searchQ}
                onChange={e => setSearchQ(e.target.value)}
                className="flex-1 bg-transparent text-sm text-slate-800 placeholder-slate-400 outline-none"
              />
            </div>

            {/* Operator Filter */}
            <div className="relative">
              <select
                value={filterOperator}
                onChange={e => setFilterOperator(e.target.value as any)}
                className="appearance-none pl-4 pr-8 py-2.5 rounded-2xl border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-700 outline-none cursor-pointer hover:border-blue-300 focus:border-blue-400"
              >
                <option value="ALL">All Operators</option>
                {OPERATORS.map(o => <option key={o} value={o}>{o}</option>)}
              </select>
              <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>

            {/* Type Filter */}
            <div className="relative">
              <select
                value={filterType}
                onChange={e => setFilterType(e.target.value as any)}
                className="appearance-none pl-4 pr-8 py-2.5 rounded-2xl border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-700 outline-none cursor-pointer hover:border-blue-300 focus:border-blue-400"
              >
                <option value="ALL">All Types</option>
                {TX_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
              <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">
                  <th className="py-4 px-5">Date & Time</th>
                  <th className="py-4 px-5">Mobile Number</th>
                  <th className="py-4 px-5">Operator</th>
                  <th className="py-4 px-5">Type</th>
                  <th className="py-4 px-5">Cashier</th>
                  <th className="py-4 px-5 text-right">Amount (Rs.)</th>
                  <th className="py-4 px-5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map(tx => (
                  <tr key={tx.id} className="hover:bg-slate-50/80 transition-colors text-sm text-slate-700">
                    <td className="py-3.5 px-5 font-mono text-xs text-slate-500">{tx.dateTime}</td>
                    <td className="py-3.5 px-5 font-bold text-slate-900">{tx.mobile}</td>
                    <td className="py-3.5 px-5">
                      <span className={`inline-block px-2.5 py-1 rounded-full text-[11px] font-extrabold ${operatorColors[tx.operator]}`}>
                        {tx.operator}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-slate-600 font-semibold">{tx.type}</td>
                    <td className="py-3.5 px-5 text-slate-600">{tx.cashier}</td>
                    <td className="py-3.5 px-5 text-right font-extrabold text-slate-900">Rs. {tx.amount.toLocaleString()}</td>
                    <td className="py-3.5 px-5 text-right">{statusBadge(tx.status)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filtered.length === 0 && (
              <div className="flex flex-col items-center py-14 text-slate-400">
                <Smartphone size={36} className="mb-2 text-slate-300" />
                <p className="font-bold text-slate-500">No transactions match your filters.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
