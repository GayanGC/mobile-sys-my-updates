'use client';

import { useState, useMemo, useEffect } from 'react';
import {
  Calendar,
  Search,
  ClipboardList,
  Download,
  Save,
  RefreshCw,
  Sparkles,
  Smartphone,
  Headphones,
  Truck,
  Wrench,
  CreditCard,
  Banknote,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Scale,
  CheckCircle2,
  Printer,
  FileSpreadsheet,
} from 'lucide-react';

interface IncomeStreams {
  mobileIncome: number;
  accessoriesIncome: number;
  wholesaleIncome: number;
  advanceIncome: number;
  repairNormalIncome: number;
  repairCompanyIncome: number;
  phoneCardIncome: number;
  simCardIncome: number;
  reloadIncome: number;
}

interface CostStreams {
  serviceCost: number;
  supplierCost: number;
}

export default function ReportsPage() {
  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });

  const [isSaved, setIsSaved] = useState(false);
  const [isAutoPopulated, setIsAutoPopulated] = useState(false);

  // Income Streams State (Numeric)
  const [income, setIncome] = useState<IncomeStreams>({
    mobileIncome: 449900,
    accessoriesIncome: 84300,
    wholesaleIncome: 125000,
    advanceIncome: 45000,
    repairNormalIncome: 18500,
    repairCompanyIncome: 32000,
    phoneCardIncome: 12500,
    simCardIncome: 8500,
    reloadIncome: 76500,
  });

  // Cost Streams State (Numeric)
  const [costs, setCosts] = useState<CostStreams>({
    serviceCost: 28500,
    supplierCost: 380000,
  });

  // Auto-calculated Aggregates with React useMemo
  const totalIncome = useMemo(() => {
    return (
      income.mobileIncome +
      income.accessoriesIncome +
      income.wholesaleIncome +
      income.advanceIncome +
      income.repairNormalIncome +
      income.repairCompanyIncome +
      income.phoneCardIncome +
      income.simCardIncome +
      income.reloadIncome
    );
  }, [income]);

  const totalCost = useMemo(() => {
    return costs.serviceCost + costs.supplierCost;
  }, [costs]);

  const balanceAmount = useMemo(() => {
    return totalIncome - totalCost;
  }, [totalIncome, totalCost]);

  // Handler to update specific income stream
  const handleIncomeChange = (key: keyof IncomeStreams, val: string) => {
    const parsed = parseFloat(val.replace(/[^0-9.]/g, '')) || 0;
    setIncome((prev) => ({ ...prev, [key]: parsed }));
    setIsSaved(false);
  };

  // Handler to update specific cost stream
  const handleCostChange = (key: keyof CostStreams, val: string) => {
    const parsed = parseFloat(val.replace(/[^0-9.]/g, '')) || 0;
    setCosts((prev) => ({ ...prev, [key]: parsed }));
    setIsSaved(false);
  };

  // Auto-Populate from system modules
  const handleAutoPopulate = () => {
    setIncome({
      mobileIncome: 869800,
      accessoriesIncome: 122600,
      wholesaleIncome: 150000,
      advanceIncome: 50000,
      repairNormalIncome: 24500,
      repairCompanyIncome: 48000,
      phoneCardIncome: 16000,
      simCardIncome: 11000,
      reloadIncome: 94250,
    });
    setCosts({
      serviceCost: 34000,
      supplierCost: 730000,
    });
    setIsAutoPopulated(true);
    setTimeout(() => setIsAutoPopulated(false), 2500);
  };

  const handleSaveReport = () => {
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2500);
  };

  return (
    <div className="w-full min-h-screen bg-[#090D16] text-white selection:bg-yellow-500 selection:text-black">

      {/* ── TOP BANNER & TITLE BAR (Exact Yellow Heading from image_2.png) ── */}
      <div className="w-full border-b border-slate-800 bg-[#0B101D] px-6 sm:px-10 md:px-16 lg:px-24 xl:px-32 py-6">
        <div className="flex flex-wrap items-center justify-between gap-4">

          {/* Left Title */}
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-yellow-500/20 border border-yellow-500/40 flex items-center justify-center text-yellow-400 shadow-lg shadow-yellow-500/10">
              <Scale size={26} />
            </div>
            <div>
              <h1 className="text-3xl sm:text-4xl font-black tracking-widest text-[#FACC15] drop-shadow-sm uppercase font-sans">
                BALANCE REPORT
              </h1>
              <p className="text-xs text-slate-400 font-medium">
                Comprehensive Daily Revenue, Income Streams &amp; Cost Reconciliation
              </p>
            </div>
          </div>

          {/* Right Controls: Date Picker & Export Action */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Date Filter Box matching image_2: DATE: YYYY/MM/DD */}
            <div className="flex items-center gap-2 bg-[#131B2E] border-2 border-slate-700/80 focus-within:border-yellow-400 rounded-2xl px-4 py-2 text-xs transition-all shadow-inner">
              <Calendar size={16} className="text-yellow-400 shrink-0" />
              <span className="font-bold text-slate-400 text-[11px] uppercase tracking-wider">DATE:</span>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="bg-transparent text-white font-mono font-bold outline-none cursor-pointer text-xs"
              />
              <Search size={14} className="text-slate-400 shrink-0" />
            </div>

            {/* Print & Clipboard Action */}
            <button
              onClick={() => window.print()}
              title="Print & Copy Report"
              className="p-3 rounded-2xl bg-[#131B2E] hover:bg-yellow-500 hover:text-black border border-slate-700 text-yellow-400 font-bold transition-all shadow-sm active:scale-95"
            >
              <ClipboardList size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* ── MAIN CONTENT CONTAINER ── */}
      <div className="w-full px-6 sm:px-10 md:px-16 lg:px-24 xl:px-32 py-8 space-y-6">

        {/* ── TOOLBAR ACTION ROW ── */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-[#0F1626] border border-slate-800 p-4 rounded-3xl">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={handleAutoPopulate}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600/20 hover:bg-blue-600 text-blue-300 hover:text-white border border-blue-500/40 rounded-2xl text-xs font-extrabold transition-all"
            >
              <Sparkles size={14} className="text-yellow-400" />
              <span>{isAutoPopulated ? '✓ Populated from Live System' : 'Auto-Populate from Today\'s Sales'}</span>
            </button>
            <span className="text-xs text-slate-500 hidden md:inline">· Real-time sync with POS, Reloads, and Repairs</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-2xl text-xs font-bold transition-all"
            >
              <Download size={14} />
              <span>Export PDF / CSV</span>
            </button>
            <button
              onClick={handleSaveReport}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl text-xs font-extrabold shadow-lg shadow-emerald-900/30 transition-all active:scale-95"
            >
              {isSaved ? <CheckCircle2 size={15} /> : <Save size={15} />}
              <span>{isSaved ? 'Report Saved!' : 'Save Daily Report'}</span>
            </button>
          </div>
        </div>

        {/* ── FINANCIAL STREAMS 2-COLUMN GRID (Matching image_2.png) ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

          {/* ════════ LEFT COLUMN: INCOME STREAMS (7 Cols) ════════ */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-sm font-extrabold uppercase tracking-widest text-emerald-400 flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400" />
                <span>INCOME STREAMS</span>
              </h2>
              <span className="text-xs text-slate-500 font-mono">Currency: LKR (Rs.)</span>
            </div>

            {/* 1. MOBILE INCOME */}
            <div className="bg-[#0F1626] border-2 border-emerald-500/40 hover:border-emerald-500 rounded-3xl p-5 transition-all shadow-md">
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-extrabold uppercase tracking-wider text-emerald-300 flex items-center gap-2">
                  <Smartphone size={16} className="text-emerald-400" />
                  <span>MOBILE INCOME</span>
                </label>
                <span className="text-[10px] text-slate-400">Smartphones &amp; Tablets</span>
              </div>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 font-mono font-bold text-slate-500 text-base">Rs.</span>
                <input
                  type="text"
                  value={income.mobileIncome.toLocaleString()}
                  onChange={(e) => handleIncomeChange('mobileIncome', e.target.value)}
                  className="w-full bg-[#090D16] border border-slate-700/80 focus:border-emerald-400 rounded-2xl pl-12 pr-4 py-3 font-mono font-black text-xl text-white outline-none transition-all"
                />
              </div>
            </div>

            {/* 2. ACCESSORIES INCOME */}
            <div className="bg-[#0F1626] border-2 border-emerald-500/40 hover:border-emerald-500 rounded-3xl p-5 transition-all shadow-md">
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-extrabold uppercase tracking-wider text-emerald-300 flex items-center gap-2">
                  <Headphones size={16} className="text-emerald-400" />
                  <span>ACCESSORIES INCOME</span>
                </label>
                <span className="text-[10px] text-slate-400">Cases, Chargers, Earbuds</span>
              </div>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 font-mono font-bold text-slate-500 text-base">Rs.</span>
                <input
                  type="text"
                  value={income.accessoriesIncome.toLocaleString()}
                  onChange={(e) => handleIncomeChange('accessoriesIncome', e.target.value)}
                  className="w-full bg-[#090D16] border border-slate-700/80 focus:border-emerald-400 rounded-2xl pl-12 pr-4 py-3 font-mono font-black text-xl text-white outline-none transition-all"
                />
              </div>
            </div>

            {/* 3. WHOLESALE | ADVANCE INCOME (Split Dual Boxes) */}
            <div className="bg-[#0F1626] border-2 border-emerald-500/40 rounded-3xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-300 flex items-center gap-2">
                  <Truck size={16} className="text-emerald-400" />
                  <span>WHOLESALE | ADVANCE INCOME</span>
                </span>
                <span className="text-[10px] text-slate-400">B2B &amp; Pre-Orders</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Wholesale */}
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 block">
                    WHOLESALE (Rs.)
                  </label>
                  <input
                    type="text"
                    value={income.wholesaleIncome.toLocaleString()}
                    onChange={(e) => handleIncomeChange('wholesaleIncome', e.target.value)}
                    className="w-full bg-[#090D16] border border-slate-700 focus:border-emerald-400 rounded-2xl px-4 py-2.5 font-mono font-extrabold text-base text-white outline-none"
                  />
                </div>
                {/* Advance */}
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 block">
                    ADVANCE (Rs.)
                  </label>
                  <input
                    type="text"
                    value={income.advanceIncome.toLocaleString()}
                    onChange={(e) => handleIncomeChange('advanceIncome', e.target.value)}
                    className="w-full bg-[#090D16] border border-slate-700 focus:border-emerald-400 rounded-2xl px-4 py-2.5 font-mono font-extrabold text-base text-white outline-none"
                  />
                </div>
              </div>
            </div>

            {/* 4. REPAIRING INCOME (Normal | Company) (Split Dual Boxes) */}
            <div className="bg-[#0F1626] border-2 border-emerald-500/40 rounded-3xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-300 flex items-center gap-2">
                  <Wrench size={16} className="text-emerald-400" />
                  <span>REPAIRING INCOME</span>
                </span>
                <span className="text-[10px] text-slate-400">Tech Services</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Normal Repair */}
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 block">
                    NORMAL REPAIR (Rs.)
                  </label>
                  <input
                    type="text"
                    value={income.repairNormalIncome.toLocaleString()}
                    onChange={(e) => handleIncomeChange('repairNormalIncome', e.target.value)}
                    className="w-full bg-[#090D16] border border-slate-700 focus:border-emerald-400 rounded-2xl px-4 py-2.5 font-mono font-extrabold text-base text-white outline-none"
                  />
                </div>
                {/* Company Repair */}
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 block">
                    COMPANY REPAIR (Rs.)
                  </label>
                  <input
                    type="text"
                    value={income.repairCompanyIncome.toLocaleString()}
                    onChange={(e) => handleIncomeChange('repairCompanyIncome', e.target.value)}
                    className="w-full bg-[#090D16] border border-slate-700 focus:border-emerald-400 rounded-2xl px-4 py-2.5 font-mono font-extrabold text-base text-white outline-none"
                  />
                </div>
              </div>
            </div>

            {/* 5. PHONE CARD | SIM CARD INCOME (Split Dual Boxes) */}
            <div className="bg-[#0F1626] border-2 border-emerald-500/40 rounded-3xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-300 flex items-center gap-2">
                  <CreditCard size={16} className="text-emerald-400" />
                  <span>PHONE CARD | SIM CARD INCOME</span>
                </span>
                <span className="text-[10px] text-slate-400">Cards &amp; Starter Packs</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Phone Card */}
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 block">
                    PHONE CARDS (Rs.)
                  </label>
                  <input
                    type="text"
                    value={income.phoneCardIncome.toLocaleString()}
                    onChange={(e) => handleIncomeChange('phoneCardIncome', e.target.value)}
                    className="w-full bg-[#090D16] border border-slate-700 focus:border-emerald-400 rounded-2xl px-4 py-2.5 font-mono font-extrabold text-base text-white outline-none"
                  />
                </div>
                {/* SIM Card */}
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 block">
                    SIM CARDS (Rs.)
                  </label>
                  <input
                    type="text"
                    value={income.simCardIncome.toLocaleString()}
                    onChange={(e) => handleIncomeChange('simCardIncome', e.target.value)}
                    className="w-full bg-[#090D16] border border-slate-700 focus:border-emerald-400 rounded-2xl px-4 py-2.5 font-mono font-extrabold text-base text-white outline-none"
                  />
                </div>
              </div>
            </div>

            {/* 6. RELOAD INCOME */}
            <div className="bg-[#0F1626] border-2 border-emerald-500/40 hover:border-emerald-500 rounded-3xl p-5 transition-all shadow-md">
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-extrabold uppercase tracking-wider text-emerald-300 flex items-center gap-2">
                  <Banknote size={16} className="text-emerald-400" />
                  <span>RELOAD &amp; UTILITIES INCOME</span>
                </label>
                <span className="text-[10px] text-slate-400">Dialog / Mobitel / CEB</span>
              </div>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 font-mono font-bold text-slate-500 text-base">Rs.</span>
                <input
                  type="text"
                  value={income.reloadIncome.toLocaleString()}
                  onChange={(e) => handleIncomeChange('reloadIncome', e.target.value)}
                  className="w-full bg-[#090D16] border border-slate-700/80 focus:border-emerald-400 rounded-2xl pl-12 pr-4 py-3 font-mono font-black text-xl text-white outline-none transition-all"
                />
              </div>
            </div>
          </div>

          {/* ════════ RIGHT COLUMN: COSTS & NET SUMMARY (5 Cols) ════════ */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-sm font-extrabold uppercase tracking-widest text-rose-400 flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-400 shadow-sm shadow-rose-400" />
                <span>EXPENDITURES &amp; NET SUMMARY</span>
              </h2>
              <span className="text-xs text-slate-500 font-mono">Formula Driven</span>
            </div>

            {/* 1. SERVICE COST (Red accent) */}
            <div className="bg-[#0F1626] border-2 border-rose-500/40 hover:border-rose-500 rounded-3xl p-5 transition-all shadow-md">
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-extrabold uppercase tracking-wider text-rose-300 flex items-center gap-2">
                  <Wrench size={16} className="text-rose-400" />
                  <span>SERVICE COST</span>
                </label>
                <span className="text-[10px] text-rose-400 font-semibold">Repairs &amp; Tech Parts</span>
              </div>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 font-mono font-bold text-rose-500 text-base">Rs.</span>
                <input
                  type="text"
                  value={costs.serviceCost.toLocaleString()}
                  onChange={(e) => handleCostChange('serviceCost', e.target.value)}
                  className="w-full bg-[#090D16] border border-slate-700/80 focus:border-rose-400 rounded-2xl pl-12 pr-4 py-3 font-mono font-black text-xl text-rose-200 outline-none transition-all"
                />
              </div>
            </div>

            {/* 2. SUPPLIER COST (Red accent) */}
            <div className="bg-[#0F1626] border-2 border-rose-500/40 hover:border-rose-500 rounded-3xl p-5 transition-all shadow-md">
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-extrabold uppercase tracking-wider text-rose-300 flex items-center gap-2">
                  <Truck size={16} className="text-rose-400" />
                  <span>SUPPLIER COST</span>
                </label>
                <span className="text-[10px] text-rose-400 font-semibold">Hardware Purchasing</span>
              </div>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 font-mono font-bold text-rose-500 text-base">Rs.</span>
                <input
                  type="text"
                  value={costs.supplierCost.toLocaleString()}
                  onChange={(e) => handleCostChange('supplierCost', e.target.value)}
                  className="w-full bg-[#090D16] border border-slate-700/80 focus:border-rose-400 rounded-2xl pl-12 pr-4 py-3 font-mono font-black text-xl text-rose-200 outline-none transition-all"
                />
              </div>
            </div>

            {/* ── 3. AGGREGATES CARDS ── */}

            {/* TOTAL INCOME (Auto-calculated) */}
            <div className="bg-gradient-to-br from-emerald-950/50 to-[#0F1626] border-2 border-emerald-500/60 rounded-3xl p-6 shadow-xl">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-emerald-400 uppercase tracking-widest flex items-center gap-1.5">
                  <TrendingUp size={16} />
                  <span>TOTAL INCOME</span>
                </span>
                <span className="text-[10px] font-mono text-emerald-300">Sum of all streams</span>
              </div>
              <p className="text-3xl sm:text-4xl font-black text-emerald-300 font-mono mt-2">
                Rs. {totalIncome.toLocaleString()}
              </p>
            </div>

            {/* TOTAL COST (Auto-calculated) */}
            <div className="bg-gradient-to-br from-rose-950/50 to-[#0F1626] border-2 border-rose-500/60 rounded-3xl p-6 shadow-xl">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-rose-400 uppercase tracking-widest flex items-center gap-1.5">
                  <TrendingDown size={16} />
                  <span>TOTAL COST</span>
                </span>
                <span className="text-[10px] font-mono text-rose-300">Service + Supplier</span>
              </div>
              <p className="text-3xl sm:text-4xl font-black text-rose-300 font-mono mt-2">
                Rs. {totalCost.toLocaleString()}
              </p>
            </div>

            {/* BALANCE AMOUNT (Grand Net Highlight with Cyan / Bold Typography) */}
            <div className="bg-gradient-to-br from-cyan-950 via-[#0B1528] to-blue-950 border-2 border-cyan-400 rounded-3xl p-6 shadow-2xl shadow-cyan-500/10 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none" />
              <div className="flex items-center justify-between relative z-10">
                <span className="text-xs font-black text-cyan-300 uppercase tracking-widest flex items-center gap-2">
                  <DollarSign size={18} className="text-cyan-400" />
                  <span>BALANCE AMOUNT (NET PROFIT)</span>
                </span>
                <span className="text-[10px] font-mono text-cyan-200">Total Income − Total Cost</span>
              </div>
              <p className="text-4xl sm:text-5xl font-black text-white font-mono mt-3 tracking-tight relative z-10 drop-shadow-md">
                Rs. {balanceAmount.toLocaleString()}
              </p>
              <div className="mt-3 pt-3 border-t border-cyan-800/50 flex justify-between items-center text-xs text-cyan-300 relative z-10">
                <span>Net Margin Percentage:</span>
                <span className="font-mono font-extrabold text-cyan-200">
                  {totalIncome > 0 ? ((balanceAmount / totalIncome) * 100).toFixed(1) : 0}%
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
