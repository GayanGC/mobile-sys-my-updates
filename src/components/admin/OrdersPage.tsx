'use client';

import { useState, useMemo } from 'react';
import {
  ShoppingBag,
  Clock,
  CheckCircle2,
  TrendingUp,
  Search,
  ChevronDown,
  X,
  Printer,
  Edit2,
  Trash2,
  AlertTriangle,
  Copy,
  Check,
  Package,
  Save,
  Zap,
  Eye,
  FileText,
  User,
  Phone,
  MapPin,
  CreditCard,
  Banknote,
  Calendar,
  Truck,
  XCircle,
} from 'lucide-react';

// ── Types ─────────────────────────────────────────────────────────────────────
type PaymentMethod = 'Cash' | 'Card' | 'HP/Installment' | 'Bank Transfer' | 'Koko/Cheque';
type OrderStatus  = 'Completed' | 'Pending' | 'Cancelled' | 'Void';
type Channel      = 'POS' | 'Online' | 'Showroom';

interface OrderItem {
  name: string;
  qty: number;
  price: number;
}

interface Order {
  id: string;
  invoiceNo: string;
  dateTime: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  items: OrderItem[];
  totalAmount: number;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  channel: Channel;
  delivery: string;
  cashier: string;
  voidReason?: string;
}

// ── Mock Data ─────────────────────────────────────────────────────────────────
const initialOrders: Order[] = [
  { id: 'o1',  invoiceNo: 'MOB-920580', dateTime: '2026-08-19 09:14', customerName: 'Kasun Kalhara',    customerPhone: '077-123-4567', customerAddress: '12, Flower Rd, Colombo 07', items: [{ name: 'iPhone 16 Pro Max 256GB', qty: 1, price: 449900 }], totalAmount: 449900, paymentMethod: 'Cash',          status: 'Completed', channel: 'POS',      delivery: 'In-Store Pickup', cashier: 'Nimal Perera'   },
  { id: 'o2',  invoiceNo: 'MOB-720441', dateTime: '2026-08-19 09:45', customerName: 'Dilshan Madushanka', customerPhone: '071-987-6543', customerAddress: '5, Galle Rd, Kalutara', items: [{ name: 'Samsung Galaxy S25 Ultra', qty: 1, price: 419900 }, { name: 'Spigen Case', qty: 1, price: 3900 }], totalAmount: 423800, paymentMethod: 'HP/Installment', status: 'Completed', channel: 'Showroom', delivery: 'In-Store Pickup', cashier: 'Gayan Chamara' },
  { id: 'o3',  invoiceNo: 'MOB-810932', dateTime: '2026-08-19 10:20', customerName: 'Nimesha Fernando',  customerPhone: '075-444-3322', customerAddress: 'No. 78, Kandy Rd, Peradeniya', items: [{ name: 'MacBook Air M4 15-inch', qty: 1, price: 549000 }], totalAmount: 549000, paymentMethod: 'Card',          status: 'Pending',   channel: 'Online',   delivery: 'Courier - Kapruka', cashier: 'Kasun Jayasinghe' },
  { id: 'o4',  invoiceNo: 'MOB-654120', dateTime: '2026-08-19 10:55', customerName: 'Roshan Silva',      customerPhone: '076-888-1122', customerAddress: '45, Marine Dr, Dehiwala', items: [{ name: 'AirPods Pro 4', qty: 2, price: 89900 }, { name: 'Anker Charger 65W', qty: 1, price: 14500 }], totalAmount: 194300, paymentMethod: 'Cash',          status: 'Completed', channel: 'POS',      delivery: 'In-Store Pickup', cashier: 'Nimal Perera'   },
  { id: 'o5',  invoiceNo: 'MOB-500881', dateTime: '2026-08-19 11:30', customerName: 'Thilina Jayasinghe',customerPhone: '070-555-9900', customerAddress: '9, Temple Rd, Nugegoda', items: [{ name: 'PlayStation 5 Pro 2TB', qty: 1, price: 319900 }], totalAmount: 319900, paymentMethod: 'Bank Transfer',  status: 'Pending',   channel: 'Online',   delivery: 'Courier - DHL', cashier: 'Kasun Jayasinghe' },
  { id: 'o6',  invoiceNo: 'MOB-391720', dateTime: '2026-08-19 12:05', customerName: 'Sanduni Perera',    customerPhone: '077-333-6677', customerAddress: '22, High Level Rd, Maharagama', items: [{ name: 'Google Pixel 10 Pro 256GB', qty: 1, price: 289999 }], totalAmount: 289999, paymentMethod: 'Koko/Cheque',   status: 'Cancelled', channel: 'POS',      delivery: 'In-Store Pickup', cashier: 'Dilshan Fernando' },
  { id: 'o7',  invoiceNo: 'MOB-298450', dateTime: '2026-08-19 13:00', customerName: 'Isuru Bandara',     customerPhone: '071-222-5588', customerAddress: '33, Kandy Rd, Kegalle', items: [{ name: 'Apple Watch Series 10', qty: 1, price: 129900 }, { name: 'MagSafe Leather Case', qty: 1, price: 18900 }], totalAmount: 148800, paymentMethod: 'Card',          status: 'Completed', channel: 'Showroom', delivery: 'In-Store Pickup', cashier: 'Gayan Chamara' },
  { id: 'o8',  invoiceNo: 'MOB-177640', dateTime: '2026-08-19 13:45', customerName: 'Priyanka Rathnayake',customerPhone: '074-999-0011', customerAddress: '67, Negombo Rd, Wattala', items: [{ name: 'Infinix Note 60 Ultra', qty: 1, price: 99900 }], totalAmount: 99900, paymentMethod: 'Cash',          status: 'Completed', channel: 'POS',      delivery: 'In-Store Pickup', cashier: 'Nimal Perera'   },
];

const CHANNELS: Array<Channel | 'ALL'>      = ['ALL', 'POS', 'Online', 'Showroom'];
const PAYMENTS: Array<PaymentMethod | 'ALL'> = ['ALL', 'Cash', 'Card', 'HP/Installment', 'Bank Transfer', 'Koko/Cheque'];
const STATUSES: Array<OrderStatus | 'ALL'>   = ['ALL', 'Completed', 'Pending', 'Cancelled', 'Void'];

const statusStyle: Record<OrderStatus, string> = {
  Completed: 'bg-emerald-50 text-emerald-600 border-emerald-100',
  Pending:   'bg-amber-50 text-amber-600 border-amber-100',
  Cancelled: 'bg-rose-50 text-rose-600 border-rose-100',
  Void:      'bg-slate-100 text-slate-500 border-slate-200 line-through',
};

const paymentBadge: Record<PaymentMethod, string> = {
  'Cash':           'bg-blue-50 text-blue-600',
  'Card':           'bg-indigo-50 text-indigo-600',
  'HP/Installment': 'bg-purple-50 text-purple-600',
  'Bank Transfer':  'bg-teal-50 text-teal-600',
  'Koko/Cheque':    'bg-orange-50 text-orange-600',
};

// ── Orders Page ───────────────────────────────────────────────────────────────
export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [searchQ, setSearchQ] = useState('');
  const [filterChannel, setFilterChannel]   = useState<Channel | 'ALL'>('ALL');
  const [filterPayment, setFilterPayment]   = useState<PaymentMethod | 'ALL'>('ALL');
  const [filterStatus, setFilterStatus]     = useState<OrderStatus | 'ALL'>('ALL');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // View modal
  const [viewOrder, setViewOrder] = useState<Order | null>(null);

  // Edit modal
  const [editOrder, setEditOrder] = useState<Order | null>(null);

  // Delete/Void modal
  const [voidTarget, setVoidTarget] = useState<Order | null>(null);
  const [voidReason, setVoidReason] = useState('');
  const [voidConfirmName, setVoidConfirmName] = useState('');

  // Derived metrics (excluding voided)
  const liveOrders = useMemo(() => orders.filter(o => o.status !== 'Void'), [orders]);
  const totalOrders     = liveOrders.length;
  const pendingCount    = liveOrders.filter(o => o.status === 'Pending').length;
  const completedCount  = liveOrders.filter(o => o.status === 'Completed').length;
  const totalRevenue    = liveOrders.filter(o => o.status === 'Completed').reduce((s, o) => s + o.totalAmount, 0);

  // Filtered list
  const filtered = useMemo(() => orders.filter(o => {
    const q = searchQ.toLowerCase();
    const matchSearch = o.invoiceNo.toLowerCase().includes(q) || o.customerName.toLowerCase().includes(q)
      || o.customerPhone.toLowerCase().includes(q);
    const matchCh  = filterChannel === 'ALL' || o.channel === filterChannel;
    const matchPay = filterPayment === 'ALL' || o.paymentMethod === filterPayment;
    const matchSt  = filterStatus  === 'ALL' || o.status  === filterStatus;
    return matchSearch && matchCh && matchPay && matchSt;
  }), [orders, searchQ, filterChannel, filterPayment, filterStatus]);

  const copyInvoice = (invoiceNo: string) => {
    navigator.clipboard.writeText(invoiceNo).catch(() => {});
    setCopiedId(invoiceNo);
    setTimeout(() => setCopiedId(null), 1800);
  };

  // Save Edit
  const saveEdit = () => {
    if (!editOrder) return;
    setOrders(prev => prev.map(o => o.id === editOrder.id ? editOrder : o));
    setEditOrder(null);
  };

  // Void/Delete
  const confirmVoid = () => {
    if (!voidTarget) return;
    setOrders(prev => prev.map(o =>
      o.id === voidTarget.id ? { ...o, status: 'Void', voidReason } : o
    ));
    setVoidTarget(null);
    setVoidReason('');
    setVoidConfirmName('');
  };

  const statusIcon = (s: OrderStatus) => {
    if (s === 'Completed') return <CheckCircle2 size={12} />;
    if (s === 'Pending')   return <Clock size={12} />;
    if (s === 'Cancelled') return <XCircle size={12} />;
    return <Trash2 size={12} />;
  };

  return (
    <div className="w-full min-h-screen bg-slate-100">

      {/* ── Page Header ── */}
      <div className="w-full bg-slate-900 text-white px-6 sm:px-10 md:px-16 lg:px-24 xl:px-32 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-300 text-xs font-bold uppercase tracking-widest mb-3">
              <Zap size={13} /> Admin · Orders & Billing
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold leading-none">Order & Billing Management</h1>
            <p className="text-slate-400 text-sm mt-2">Review, edit, and manage all invoices across POS, Online, and Showroom channels.</p>
          </div>
        </div>
      </div>

      <div className="w-full px-6 sm:px-10 md:px-16 lg:px-24 xl:px-32 py-8 space-y-8">

        {/* ── METRIC CARDS ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            { icon: ShoppingBag, label: 'Total Orders',          value: totalOrders.toString(),                          sub: 'Active invoices',      color: 'bg-blue-50 text-blue-600'     },
            { icon: Clock,       label: 'Pending Deliveries',    value: pendingCount.toString(),                         sub: 'Awaiting fulfillment', color: 'bg-amber-50 text-amber-600'   },
            { icon: CheckCircle2,label: 'Completed Invoices',    value: completedCount.toString(),                       sub: 'Successfully billed',  color: 'bg-emerald-50 text-emerald-600'},
            { icon: TrendingUp,  label: 'Total Billed Revenue',  value: `Rs. ${(totalRevenue / 1000000).toFixed(2)}M`, sub: `Rs. ${totalRevenue.toLocaleString()}`, color: 'bg-purple-50 text-purple-600' },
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

        {/* ── FILTER TOOLBAR ── */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 flex flex-wrap items-center gap-4">
          {/* Search */}
          <div className="flex items-center gap-2 px-4 py-2.5 rounded-2xl border border-slate-200 bg-slate-50 focus-within:border-blue-400 focus-within:bg-white transition-all flex-1 min-w-64">
            <Search size={15} className="text-slate-400 shrink-0" />
            <input type="text" placeholder="Invoice #, customer name, phone..." value={searchQ} onChange={e => setSearchQ(e.target.value)}
              className="flex-1 bg-transparent text-sm text-slate-800 placeholder-slate-400 outline-none" />
            {searchQ && <button onClick={() => setSearchQ('')} className="text-slate-400 hover:text-slate-600 text-xs">Clear</button>}
          </div>

          {/* Channel */}
          <div className="relative">
            <select value={filterChannel} onChange={e => setFilterChannel(e.target.value as any)}
              className="appearance-none pl-4 pr-8 py-2.5 rounded-2xl border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-700 outline-none cursor-pointer hover:border-blue-300 min-w-36">
              {CHANNELS.map(c => <option key={c}>{c === 'ALL' ? 'All Channels' : c}</option>)}
            </select>
            <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          </div>

          {/* Payment */}
          <div className="relative">
            <select value={filterPayment} onChange={e => setFilterPayment(e.target.value as any)}
              className="appearance-none pl-4 pr-8 py-2.5 rounded-2xl border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-700 outline-none cursor-pointer hover:border-blue-300 min-w-40">
              {PAYMENTS.map(p => <option key={p}>{p === 'ALL' ? 'All Payments' : p}</option>)}
            </select>
            <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          </div>

          {/* Status */}
          <div className="relative">
            <select value={filterStatus} onChange={e => setFilterStatus(e.target.value as any)}
              className="appearance-none pl-4 pr-8 py-2.5 rounded-2xl border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-700 outline-none cursor-pointer hover:border-blue-300 min-w-36">
              {STATUSES.map(s => <option key={s}>{s === 'ALL' ? 'All Statuses' : s}</option>)}
            </select>
            <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          </div>
        </div>

        {/* ── ORDERS TABLE ── */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">
                  <th className="py-4 px-5">Invoice #</th>
                  <th className="py-4 px-5">Date & Time</th>
                  <th className="py-4 px-5">Customer</th>
                  <th className="py-4 px-5 text-center">Items</th>
                  <th className="py-4 px-5 text-right">Amount</th>
                  <th className="py-4 px-5">Payment</th>
                  <th className="py-4 px-5">Status</th>
                  <th className="py-4 px-5">Delivery</th>
                  <th className="py-4 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map(order => (
                  <tr key={order.id} className={`hover:bg-slate-50/60 transition-colors text-sm ${order.status === 'Void' ? 'opacity-50' : ''}`}>
                    {/* Invoice # */}
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-blue-600 text-xs">{order.invoiceNo}</span>
                        <button onClick={() => copyInvoice(order.invoiceNo)} className="text-slate-300 hover:text-blue-500 transition-colors" title="Copy">
                          {copiedId === order.invoiceNo ? <Check size={13} className="text-emerald-500" /> : <Copy size={13} />}
                        </button>
                      </div>
                      <p className="text-[10px] text-slate-400 mt-0.5">{order.channel}</p>
                    </td>

                    {/* Date */}
                    <td className="py-3.5 px-5 font-mono text-xs text-slate-500">{order.dateTime}</td>

                    {/* Customer */}
                    <td className="py-3.5 px-5">
                      <p className="font-bold text-slate-900">{order.customerName}</p>
                      <p className="text-xs text-slate-400">{order.customerPhone}</p>
                    </td>

                    {/* Items (count + tooltip) */}
                    <td className="py-3.5 px-5 text-center">
                      <span className="relative group cursor-default">
                        <span className="font-extrabold text-slate-900">{order.items.reduce((s, i) => s + i.qty, 0)}</span>
                        <span className="text-xs text-slate-400 ml-1">item{order.items.reduce((s, i) => s + i.qty, 0) > 1 ? 's' : ''}</span>
                        {/* Tooltip */}
                        <div className="hidden group-hover:block absolute z-10 bottom-full left-1/2 -translate-x-1/2 mb-2 bg-slate-900 text-white text-[11px] rounded-xl px-3 py-2 min-w-44 shadow-xl whitespace-nowrap">
                          {order.items.map((item, i) => (
                            <p key={i}>{item.qty}× {item.name}</p>
                          ))}
                          <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-900" />
                        </div>
                      </span>
                    </td>

                    {/* Amount */}
                    <td className="py-3.5 px-5 text-right font-extrabold text-slate-900">
                      Rs. {order.totalAmount.toLocaleString()}
                    </td>

                    {/* Payment badge */}
                    <td className="py-3.5 px-5">
                      <span className={`inline-block px-2.5 py-1 rounded-full text-[11px] font-extrabold ${paymentBadge[order.paymentMethod]}`}>
                        {order.paymentMethod}
                      </span>
                    </td>

                    {/* Status badge */}
                    <td className="py-3.5 px-5">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-extrabold border ${statusStyle[order.status]}`}>
                        {statusIcon(order.status)} {order.status}
                      </span>
                    </td>

                    {/* Delivery */}
                    <td className="py-3.5 px-5 text-xs text-slate-500 font-semibold max-w-[140px] truncate">{order.delivery}</td>

                    {/* Actions */}
                    <td className="py-3.5 px-5">
                      <div className="flex items-center justify-end gap-1.5">
                        {/* View */}
                        <button onClick={() => setViewOrder(order)} title="View Invoice"
                          className="w-8 h-8 flex items-center justify-center rounded-xl bg-slate-100 hover:bg-blue-50 hover:text-blue-600 text-slate-600 transition-colors">
                          <Eye size={14} />
                        </button>
                        {/* Print */}
                        <button onClick={() => window.print()} title="Print"
                          className="w-8 h-8 flex items-center justify-center rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors">
                          <Printer size={14} />
                        </button>
                        {/* Edit — disabled if Void */}
                        {order.status !== 'Void' && (
                          <button onClick={() => setEditOrder({ ...order })} title="Edit Invoice"
                            className="w-8 h-8 flex items-center justify-center rounded-xl bg-blue-600 hover:bg-blue-700 text-white transition-colors shadow-sm">
                            <Edit2 size={14} />
                          </button>
                        )}
                        {/* Delete/Void — disabled if already Void */}
                        {order.status !== 'Void' && (
                          <button onClick={() => { setVoidTarget(order); setVoidReason(''); setVoidConfirmName(''); }} title="Void Invoice"
                            className="w-8 h-8 flex items-center justify-center rounded-xl bg-rose-50 hover:bg-rose-500 hover:text-white text-rose-500 transition-colors">
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <div className="py-14 text-center text-slate-400">
                <FileText size={36} className="mx-auto mb-2 text-slate-300" />
                <p className="font-bold text-slate-500">No orders match your search or filters.</p>
              </div>
            )}
          </div>
          {/* Table footer */}
          <div className="px-5 py-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
            <span>Showing {filtered.length} of {orders.length} orders</span>
            <span>Total filtered: <strong className="text-slate-700">Rs. {filtered.filter(o => o.status === 'Completed').reduce((s, o) => s + o.totalAmount, 0).toLocaleString()}</strong></span>
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════
          VIEW INVOICE MODAL
      ══════════════════════════════════════════════════════ */}
      {viewOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl border border-slate-100 shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <div>
                <h3 className="font-extrabold text-slate-900 text-lg">Invoice Details</h3>
                <p className="text-xs font-mono text-blue-600">{viewOrder.invoiceNo}</p>
              </div>
              <button onClick={() => setViewOrder(null)} className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500"><X size={16} /></button>
            </div>

            <div className="p-6 space-y-4 text-xs text-slate-700">
              {/* Customer */}
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-1.5">
                <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-2">Customer</p>
                <div className="flex items-center gap-2"><User size={13} className="text-slate-400" /><span className="font-bold text-slate-900">{viewOrder.customerName}</span></div>
                <div className="flex items-center gap-2"><Phone size={13} className="text-slate-400" /><span>{viewOrder.customerPhone}</span></div>
                <div className="flex items-center gap-2"><MapPin size={13} className="text-slate-400" /><span>{viewOrder.customerAddress}</span></div>
              </div>

              {/* Items */}
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-2">Items</p>
                <div className="space-y-1.5">
                  {viewOrder.items.map((item, i) => (
                    <div key={i} className="flex justify-between">
                      <span className="font-semibold text-slate-700">{item.qty}× {item.name}</span>
                      <span className="font-bold">Rs. {(item.qty * item.price).toLocaleString()}</span>
                    </div>
                  ))}
                  <div className="flex justify-between pt-2 border-t border-slate-200 font-extrabold text-slate-900 text-sm">
                    <span>Total</span>
                    <span className="text-blue-600">Rs. {viewOrder.totalAmount.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {/* Meta */}
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 grid grid-cols-2 gap-2">
                <div><p className="text-[10px] text-slate-400">Payment</p><p className="font-bold text-slate-900">{viewOrder.paymentMethod}</p></div>
                <div><p className="text-[10px] text-slate-400">Channel</p><p className="font-bold text-slate-900">{viewOrder.channel}</p></div>
                <div><p className="text-[10px] text-slate-400">Cashier</p><p className="font-bold text-slate-900">{viewOrder.cashier}</p></div>
                <div><p className="text-[10px] text-slate-400">Delivery</p><p className="font-bold text-slate-900">{viewOrder.delivery}</p></div>
                <div className="col-span-2">
                  <p className="text-[10px] text-slate-400">Status</p>
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-extrabold border ${statusStyle[viewOrder.status]}`}>
                    {statusIcon(viewOrder.status)} {viewOrder.status}
                  </span>
                </div>
                {viewOrder.voidReason && <div className="col-span-2"><p className="text-[10px] text-slate-400">Void Reason</p><p className="text-rose-600 font-semibold">{viewOrder.voidReason}</p></div>}
              </div>
            </div>

            <div className="flex gap-3 px-6 pb-6">
              <button onClick={() => window.print()} className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm rounded-2xl flex items-center justify-center gap-2"><Printer size={15} /> Print</button>
              <button onClick={() => setViewOrder(null)} className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm rounded-2xl shadow-md">Close</button>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════
          EDIT INVOICE MODAL
      ══════════════════════════════════════════════════════ */}
      {editOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl border border-slate-100 shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center"><Edit2 size={20} /></div>
                <div>
                  <h3 className="font-extrabold text-slate-900 text-lg">Edit Invoice</h3>
                  <p className="text-xs font-mono text-blue-600">{editOrder.invoiceNo}</p>
                </div>
              </div>
              <button onClick={() => setEditOrder(null)} className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500"><X size={16} /></button>
            </div>

            <div className="p-6 space-y-5">
              {/* Customer Info */}
              <div>
                <p className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider mb-3">Customer Information</p>
                <div className="space-y-3">
                  {([
                    { field: 'customerName' as const,    label: 'Customer Name',    icon: User    },
                    { field: 'customerPhone' as const,   label: 'Phone Number',     icon: Phone   },
                    { field: 'customerAddress' as const, label: 'Delivery Address', icon: MapPin  },
                  ]).map(({ field, label, icon: Icon }) => (
                    <div key={field} className="relative">
                      <Icon size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input type="text" value={editOrder[field]}
                        onChange={e => setEditOrder({ ...editOrder, [field]: e.target.value })}
                        placeholder={label}
                        className="w-full pl-9 pr-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-sm text-slate-900 font-semibold outline-none focus:border-blue-500 focus:bg-white transition-all" />
                    </div>
                  ))}
                </div>
              </div>

              {/* Items & Quantities */}
              <div>
                <p className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider mb-3">Order Items</p>
                <div className="space-y-2">
                  {editOrder.items.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-200">
                      <div className="flex-1">
                        <p className="text-sm font-bold text-slate-900">{item.name}</p>
                        <p className="text-xs text-slate-500">Rs. {item.price.toLocaleString()} each</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            const updated = editOrder.items.map((i, ii) => ii === idx ? { ...i, qty: Math.max(1, i.qty - 1) } : i);
                            const newTotal = updated.reduce((s, i) => s + i.qty * i.price, 0);
                            setEditOrder({ ...editOrder, items: updated, totalAmount: newTotal });
                          }}
                          className="w-7 h-7 rounded-xl bg-slate-200 hover:bg-blue-600 hover:text-white text-slate-600 font-extrabold flex items-center justify-center transition-colors"
                        >−</button>
                        <span className="w-8 text-center font-extrabold text-sm">{item.qty}</span>
                        <button
                          onClick={() => {
                            const updated = editOrder.items.map((i, ii) => ii === idx ? { ...i, qty: i.qty + 1 } : i);
                            const newTotal = updated.reduce((s, i) => s + i.qty * i.price, 0);
                            setEditOrder({ ...editOrder, items: updated, totalAmount: newTotal });
                          }}
                          className="w-7 h-7 rounded-xl bg-slate-200 hover:bg-blue-600 hover:text-white text-slate-600 font-extrabold flex items-center justify-center transition-colors"
                        >+</button>
                      </div>
                      <span className="text-sm font-extrabold text-blue-600 w-28 text-right">Rs. {(item.qty * item.price).toLocaleString()}</span>
                    </div>
                  ))}
                  <div className="flex justify-between items-center px-3 py-2 bg-blue-50 rounded-2xl border border-blue-100">
                    <span className="text-sm font-extrabold text-slate-700">Updated Total:</span>
                    <span className="text-base font-extrabold text-blue-600">Rs. {editOrder.totalAmount.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {/* Status & Delivery */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">Order Status</label>
                  <div className="relative">
                    <select value={editOrder.status}
                      onChange={e => setEditOrder({ ...editOrder, status: e.target.value as OrderStatus })}
                      className="w-full appearance-none px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-900 outline-none focus:border-blue-500 cursor-pointer pr-8">
                      {(['Completed', 'Pending', 'Cancelled'] as OrderStatus[]).map(s => <option key={s}>{s}</option>)}
                    </select>
                    <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">Assigned Delivery</label>
                  <input type="text" value={editOrder.delivery}
                    onChange={e => setEditOrder({ ...editOrder, delivery: e.target.value })}
                    className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-900 outline-none focus:border-blue-500 focus:bg-white transition-all" />
                </div>
              </div>
            </div>

            <div className="flex gap-3 px-6 pb-6">
              <button onClick={() => setEditOrder(null)} className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm rounded-2xl transition-colors">Cancel</button>
              <button onClick={saveEdit} className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm rounded-2xl shadow-md transition-colors flex items-center justify-center gap-2">
                <Save size={16} /> Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════
          VOID / DELETE CONFIRMATION MODAL
      ══════════════════════════════════════════════════════ */}
      {voidTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl border border-slate-100 shadow-2xl w-full max-w-md animate-in fade-in zoom-in duration-200">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-500 flex items-center justify-center"><AlertTriangle size={20} /></div>
                <div>
                  <h3 className="font-extrabold text-slate-900 text-lg">Void Invoice</h3>
                  <p className="text-xs font-mono text-rose-600">{voidTarget.invoiceNo}</p>
                </div>
              </div>
              <button onClick={() => setVoidTarget(null)} className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500"><X size={16} /></button>
            </div>

            <div className="p-6 space-y-5">
              {/* Warning */}
              <div className="bg-rose-50 border border-rose-100 rounded-2xl p-4 text-sm">
                <p className="font-bold text-rose-700 mb-1">⚠ This action cannot be undone.</p>
                <p className="text-rose-600 text-xs">Voiding <strong>{voidTarget.invoiceNo}</strong> (Rs. {voidTarget.totalAmount.toLocaleString()}) will mark the invoice as Void and restore stock counts for all items. Revenue metrics will be updated automatically.</p>
              </div>

              {/* Order summary */}
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 text-xs space-y-1">
                <div className="flex justify-between"><span className="text-slate-500">Customer:</span><span className="font-bold">{voidTarget.customerName}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Amount:</span><span className="font-extrabold text-rose-600">Rs. {voidTarget.totalAmount.toLocaleString()}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Payment:</span><span className="font-semibold">{voidTarget.paymentMethod}</span></div>
              </div>

              {/* Reason */}
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">Deletion / Void Reason *</label>
                <select value={voidReason} onChange={e => setVoidReason(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-900 outline-none focus:border-rose-400 cursor-pointer mb-2">
                  <option value="">Select a reason...</option>
                  <option>Customer cancellation</option>
                  <option>Cashier billing error</option>
                  <option>Duplicate invoice</option>
                  <option>Out of stock</option>
                  <option>Payment failure</option>
                  <option>Other</option>
                </select>
                {voidReason === 'Other' && (
                  <input type="text" placeholder="Describe the reason..." onChange={e => setVoidReason(e.target.value)}
                    className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-sm text-slate-900 outline-none focus:border-rose-400 focus:bg-white transition-all" />
                )}
              </div>

              {/* Admin confirmation */}
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">Type invoice number to confirm</label>
                <input type="text" value={voidConfirmName} onChange={e => setVoidConfirmName(e.target.value)}
                  placeholder={voidTarget.invoiceNo}
                  className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 font-mono text-sm text-slate-900 outline-none focus:border-rose-400 focus:bg-white transition-all" />
              </div>
            </div>

            <div className="flex gap-3 px-6 pb-6">
              <button onClick={() => setVoidTarget(null)} className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm rounded-2xl transition-colors">Cancel</button>
              <button
                onClick={confirmVoid}
                disabled={voidConfirmName !== voidTarget.invoiceNo || !voidReason}
                className="flex-1 py-3 bg-rose-600 hover:bg-rose-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-extrabold text-sm rounded-2xl shadow-md transition-all flex items-center justify-center gap-2"
              >
                <Trash2 size={16} /> Confirm Void
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
