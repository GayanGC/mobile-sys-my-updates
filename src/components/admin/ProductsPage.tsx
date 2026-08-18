'use client';

import { useState } from 'react';
import {
  Package,
  Smartphone,
  Truck,
  Boxes,
  Plus,
  Search,
  X,
  Save,
  Edit2,
  Barcode,
  Tag,
  Store,
  ChevronDown,
  Cpu,
  HardDrive,
  Palette,
  ShieldCheck,
  Hash,
  CheckCircle2,
  Trash2,
  Zap,
  type LucideIcon,
} from 'lucide-react';

// ── Types ────────────────────────────────────────────────────────────────────
type ProductCategory = 'Smartphones' | 'Tablets' | 'Smart Watches' | 'Accessories' | 'Chargers' | 'Earbuds' | 'Phone Cases' | 'Laptops';
type Brand = 'Apple' | 'Samsung' | 'Xiaomi' | 'Google' | 'OnePlus' | 'Sony' | 'Oppo' | 'Realme' | 'Nokia' | 'Huawei';
type Condition = 'Brand New' | 'Used' | 'Refurbished';
type ImeiStatus = 'In Stock' | 'Sold' | 'Reserved';
type ActiveTab = 'catalog' | 'imei' | 'suppliers' | 'receiving';

interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  store: string;
  price: number;
  mrp: number;
  minPrice: number;
  costPrice: number;
  stock: number;
  supplier: string;
  discount: number;
  unit: string;
  barcode: string;
  description: string;
}

interface ImeiEntry {
  id: string;
  imei: string;
  status: ImeiStatus;
  warranty: string;
}

interface MobileDevice {
  id: string;
  displayName: string;
  brand: Brand;
  model: string;
  category: ProductCategory;
  store: string;
  imageUrl: string;
  ram: string;
  storage: string;
  color: string;
  condition: Condition;
  sellingPrice: number;
  purchasePrice: number;
  stock: number;
  supplier: string;
  imeis: ImeiEntry[];
}

// ── Mock Data ─────────────────────────────────────────────────────────────────
const mockProducts: Product[] = [
  { id: 'p1', name: 'iPhone 16 Pro Max 256GB', category: 'Smartphones', store: 'Mobile Hub', price: 449900, mrp: 459900, minPrice: 430000, costPrice: 380000, stock: 5, supplier: 'Apple SL', discount: 0, unit: 'pcs', barcode: 'APL-16PM-256', description: 'Latest iPhone with A18 Pro chip.' },
  { id: 'p2', name: 'Samsung Galaxy S25 Ultra 512GB', category: 'Smartphones', store: 'Mobile Hub', price: 419900, mrp: 429900, minPrice: 400000, costPrice: 350000, stock: 3, supplier: 'Samsung SL', discount: 2, unit: 'pcs', barcode: 'SAM-S25U-512', description: 'Galaxy AI flagship.' },
  { id: 'p3', name: 'AirPods Pro 2nd Gen', category: 'Earbuds', store: 'Accessories Zone', price: 49900, mrp: 54900, minPrice: 47000, costPrice: 35000, stock: 12, supplier: 'Apple SL', discount: 5, unit: 'pcs', barcode: 'APL-APP2-GEN', description: 'ANC earbuds with USB-C.' },
  { id: 'p4', name: 'Apple USB-C to Lightning Cable 1m', category: 'Chargers', store: 'Accessories Zone', price: 4900, mrp: 5900, minPrice: 4200, costPrice: 2500, stock: 50, supplier: 'Apple SL', discount: 10, unit: 'pcs', barcode: 'APL-CBL-USB1', description: 'Original Apple cable.' },
  { id: 'p5', name: 'Spigen Galaxy S25 Ultra Case', category: 'Phone Cases', store: 'Accessories Zone', price: 3900, mrp: 4500, minPrice: 3200, costPrice: 1800, stock: 30, supplier: 'Spigen Dist.', discount: 0, unit: 'pcs', barcode: 'SPG-S25U-CS1', description: 'Slim armor TPU case.' },
  { id: 'p6', name: 'Apple Watch Series 10 GPS 46mm', category: 'Smart Watches', store: 'Mobile Hub', price: 129900, mrp: 135000, minPrice: 120000, costPrice: 98000, stock: 7, supplier: 'Apple SL', discount: 0, unit: 'pcs', barcode: 'APL-WS10-46G', description: 'Thinnest Apple Watch ever.' },
];

const mockDevices: MobileDevice[] = [
  {
    id: 'd1', displayName: 'iPhone 16 Pro Max', brand: 'Apple', model: 'MXXX3LL/A', category: 'Smartphones',
    store: 'Mobile Hub', imageUrl: '', ram: '8GB', storage: '256GB', color: 'Desert Titanium',
    condition: 'Brand New', sellingPrice: 449900, purchasePrice: 380000, stock: 3, supplier: 'Apple SL',
    imeis: [
      { id: 'i1', imei: '352789101234560', status: 'In Stock', warranty: '1 Year Apple Warranty' },
      { id: 'i2', imei: '352789101234561', status: 'In Stock', warranty: '1 Year Apple Warranty' },
      { id: 'i3', imei: '352789101234562', status: 'Sold',     warranty: '1 Year Apple Warranty' },
    ],
  },
  {
    id: 'd2', displayName: 'Samsung Galaxy S25 Ultra', brand: 'Samsung', model: 'SM-S938B', category: 'Smartphones',
    store: 'Mobile Hub', imageUrl: '', ram: '12GB', storage: '512GB', color: 'Titanium Gray',
    condition: 'Brand New', sellingPrice: 419900, purchasePrice: 350000, stock: 2, supplier: 'Samsung SL',
    imeis: [
      { id: 'i4', imei: '358234912345670', status: 'In Stock',  warranty: '1 Year Samsung Warranty' },
      { id: 'i5', imei: '358234912345671', status: 'Reserved', warranty: '1 Year Samsung Warranty' },
    ],
  },
];

const CATEGORIES: ProductCategory[] = ['Smartphones', 'Tablets', 'Smart Watches', 'Accessories', 'Chargers', 'Earbuds', 'Phone Cases', 'Laptops'];
const BRANDS: Brand[] = ['Apple', 'Samsung', 'Xiaomi', 'Google', 'OnePlus', 'Sony', 'Oppo', 'Realme', 'Nokia', 'Huawei'];
const STORAGES = ['32GB', '64GB', '128GB', '256GB', '512GB', '1TB'];
const RAMS = ['2GB', '4GB', '6GB', '8GB', '12GB', '16GB', '32GB'];
const CONDITIONS: Condition[] = ['Brand New', 'Used', 'Refurbished'];
const IMEI_STATUSES: ImeiStatus[] = ['In Stock', 'Sold', 'Reserved'];

export default function ProductsPage() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('catalog');
  const [searchQ, setSearchQ] = useState('');
  const [filterCat, setFilterCat] = useState<ProductCategory | 'ALL'>('ALL');

  // Product modal
  const [productModal, setProductModal] = useState<Product | null>(null);
  const [isNewProduct, setIsNewProduct] = useState(false);

  // Device modal
  const [deviceModal, setDeviceModal] = useState<MobileDevice | null>(null);
  const [isNewDevice, setIsNewDevice] = useState(false);
  const [newImei, setNewImei] = useState('');

  const blankProduct = (): Product => ({
    id: 'p' + Date.now(), name: '', category: 'Smartphones', store: 'Mobile Hub',
    price: 0, mrp: 0, minPrice: 0, costPrice: 0, stock: 0, supplier: '', discount: 0,
    unit: 'pcs', barcode: '', description: '',
  });

  const blankDevice = (): MobileDevice => ({
    id: 'd' + Date.now(), displayName: '', brand: 'Apple', model: '', category: 'Smartphones',
    store: 'Mobile Hub', imageUrl: '', ram: '8GB', storage: '256GB', color: '',
    condition: 'Brand New', sellingPrice: 0, purchasePrice: 0, stock: 0, supplier: '', imeis: [],
  });

  // Filtered products
  const filteredProducts = mockProducts.filter(p => {
    const matchCat = filterCat === 'ALL' || p.category === filterCat;
    const matchSearch = p.name.toLowerCase().includes(searchQ.toLowerCase()) || p.barcode.toLowerCase().includes(searchQ.toLowerCase());
    return matchCat && matchSearch;
  });

  const imeiStatusBadge = (s: ImeiStatus) => {
    if (s === 'In Stock')  return <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-600 text-[10px] font-extrabold border border-emerald-100">In Stock</span>;
    if (s === 'Sold')      return <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-500 text-[10px] font-extrabold border border-slate-200">Sold</span>;
    return <span className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-600 text-[10px] font-extrabold border border-amber-100">Reserved</span>;
  };

  const tabs: { id: ActiveTab; label: string; icon: LucideIcon }[] = [
    { id: 'catalog',   label: 'Products Catalog',       icon: Package   },
    { id: 'imei',      label: 'Mobile Phones (IMEI)',    icon: Smartphone },
    { id: 'suppliers', label: 'Suppliers',               icon: Truck     },
    { id: 'receiving', label: 'Stock Receiving',         icon: Boxes     },
  ];

  return (
    <div className="w-full min-h-screen bg-slate-100">

      {/* ── Page Header ── */}
      <div className="w-full bg-slate-900 text-white px-6 sm:px-10 md:px-16 lg:px-24 xl:px-32 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-300 text-xs font-bold uppercase tracking-widest mb-3">
              <Zap size={13} /> Admin · Inventory
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold leading-none">Products & IMEI Inventory</h1>
            <p className="text-slate-400 text-sm mt-2">Manage catalog, track IMEI numbers, suppliers, and stock receiving.</p>
          </div>
          <button
            onClick={() => {
              if (activeTab === 'catalog') { setProductModal(blankProduct()); setIsNewProduct(true); }
              else if (activeTab === 'imei') { setDeviceModal(blankDevice()); setIsNewDevice(true); }
            }}
            className="inline-flex items-center gap-2 px-5 py-3 bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-sm rounded-2xl shadow-lg shadow-blue-900/30 transition-all"
          >
            <Plus size={16} />
            {activeTab === 'catalog' ? 'Add Product' : activeTab === 'imei' ? 'Add Mobile Device' : 'Add Entry'}
          </button>
        </div>
      </div>

      {/* ── Sub-Navigation Tabs ── */}
      <div className="w-full bg-white border-b border-slate-200 px-6 sm:px-10 md:px-16 lg:px-24 xl:px-32">
        <div className="flex gap-1 overflow-x-auto">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-2 px-5 py-4 text-sm font-extrabold whitespace-nowrap border-b-2 transition-all duration-150
                ${activeTab === id
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'}`}
            >
              <Icon size={16} /> {label}
            </button>
          ))}
        </div>
      </div>

      <div className="w-full px-6 sm:px-10 md:px-16 lg:px-24 xl:px-32 py-8">

        {/* ══════════════ PRODUCTS CATALOG TAB ══════════════ */}
        {activeTab === 'catalog' && (
          <div className="space-y-6">
            {/* Filters */}
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2 px-4 py-2.5 rounded-2xl border border-slate-200 bg-slate-50 focus-within:border-blue-400 focus-within:bg-white transition-all flex-1 min-w-48">
                <Search size={15} className="text-slate-400 shrink-0" />
                <input type="text" placeholder="Search by name or barcode / SKU..." value={searchQ} onChange={e => setSearchQ(e.target.value)}
                  className="flex-1 bg-transparent text-sm text-slate-800 placeholder-slate-400 outline-none" />
              </div>

              <div className="flex flex-wrap gap-2">
                <button onClick={() => setFilterCat('ALL')}
                  className={`px-3.5 py-2 rounded-2xl text-xs font-extrabold transition-all ${filterCat === 'ALL' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
                  All
                </button>
                {CATEGORIES.map(cat => (
                  <button key={cat} onClick={() => setFilterCat(cat)}
                    className={`px-3.5 py-2 rounded-2xl text-xs font-extrabold transition-all ${filterCat === cat ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Product List */}
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">
                      <th className="py-4 px-5">Product Name</th>
                      <th className="py-4 px-5">Category</th>
                      <th className="py-4 px-5">Store</th>
                      <th className="py-4 px-5 text-right">Selling Price</th>
                      <th className="py-4 px-5 text-right">Cost Price</th>
                      <th className="py-4 px-5 text-center">Stock</th>
                      <th className="py-4 px-5">Barcode / SKU</th>
                      <th className="py-4 px-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredProducts.map(p => (
                      <tr key={p.id} className="hover:bg-slate-50/80 transition-colors text-sm">
                        <td className="py-3.5 px-5 font-bold text-slate-900">{p.name}</td>
                        <td className="py-3.5 px-5">
                          <span className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-600 text-[11px] font-extrabold">{p.category}</span>
                        </td>
                        <td className="py-3.5 px-5 text-slate-600">{p.store}</td>
                        <td className="py-3.5 px-5 text-right font-extrabold text-slate-900">Rs. {p.price.toLocaleString()}</td>
                        <td className="py-3.5 px-5 text-right text-slate-500">Rs. {p.costPrice.toLocaleString()}</td>
                        <td className="py-3.5 px-5 text-center">
                          <span className={`font-extrabold ${p.stock < 5 ? 'text-rose-500' : 'text-slate-900'}`}>{p.stock}</span>
                        </td>
                        <td className="py-3.5 px-5 font-mono text-xs text-slate-500">{p.barcode}</td>
                        <td className="py-3.5 px-5 text-right">
                          <button onClick={() => { setProductModal(p); setIsNewProduct(false); }}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold transition-colors shadow-sm">
                            <Edit2 size={13} /> Edit
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {filteredProducts.length === 0 && (
                  <div className="py-14 text-center text-slate-400">
                    <Package size={36} className="mx-auto mb-2 text-slate-300" />
                    <p className="font-bold text-slate-500">No products found.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ══════════════ IMEI PHONES TAB ══════════════ */}
        {activeTab === 'imei' && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">
                      <th className="py-4 px-5">Device Name</th>
                      <th className="py-4 px-5">Brand · Model</th>
                      <th className="py-4 px-5">Specs</th>
                      <th className="py-4 px-5">Condition</th>
                      <th className="py-4 px-5 text-center">IMEI Count</th>
                      <th className="py-4 px-5 text-right">Selling Price</th>
                      <th className="py-4 px-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {mockDevices.map(d => (
                      <tr key={d.id} className="hover:bg-slate-50/80 transition-colors text-sm">
                        <td className="py-3.5 px-5 font-bold text-slate-900">{d.displayName}</td>
                        <td className="py-3.5 px-5">
                          <p className="font-semibold text-slate-700">{d.brand}</p>
                          <p className="text-xs text-slate-400 font-mono">{d.model}</p>
                        </td>
                        <td className="py-3.5 px-5 text-xs text-slate-500">{d.ram} · {d.storage} · {d.color}</td>
                        <td className="py-3.5 px-5">
                          <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-600 text-[10px] font-extrabold">{d.condition}</span>
                        </td>
                        <td className="py-3.5 px-5 text-center">
                          <span className="font-extrabold text-slate-900">{d.imeis.length}</span>
                          <span className="text-xs text-emerald-500 ml-1">({d.imeis.filter(i => i.status === 'In Stock').length} in stock)</span>
                        </td>
                        <td className="py-3.5 px-5 text-right font-extrabold text-slate-900">Rs. {d.sellingPrice.toLocaleString()}</td>
                        <td className="py-3.5 px-5 text-right">
                          <button onClick={() => { setDeviceModal(d); setIsNewDevice(false); }}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold transition-colors shadow-sm">
                            <Edit2 size={13} /> Edit / IMEI
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ══════════════ SUPPLIERS TAB ══════════════ */}
        {activeTab === 'suppliers' && (
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-10 text-center text-slate-400">
            <Truck size={40} className="mx-auto mb-3 text-slate-300" />
            <p className="text-lg font-bold text-slate-600">Suppliers Management</p>
            <p className="text-sm mt-1">Supplier management module coming soon.</p>
          </div>
        )}

        {/* ══════════════ STOCK RECEIVING TAB ══════════════ */}
        {activeTab === 'receiving' && (
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-10 text-center text-slate-400">
            <Boxes size={40} className="mx-auto mb-3 text-slate-300" />
            <p className="text-lg font-bold text-slate-600">Stock Receiving</p>
            <p className="text-sm mt-1">GRN (Goods Received Note) module coming soon.</p>
          </div>
        )}
      </div>

      {/* ════════════════════════════════════════════════════
          PRODUCT EDIT / ADD MODAL
      ════════════════════════════════════════════════════ */}
      {productModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl border border-slate-100 shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center"><Package size={20} /></div>
                <div>
                  <h3 className="font-extrabold text-slate-900 text-lg">{isNewProduct ? 'Add New Product' : 'Edit Product Details'}</h3>
                  <p className="text-xs text-slate-500">Products Catalog</p>
                </div>
              </div>
              <button onClick={() => setProductModal(null)} className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500">
                <X size={16} />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Section: Basic Info */}
              <div>
                <p className="text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-3">Basic Information</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-600 mb-1.5">Product Name *</label>
                    <input type="text" value={productModal.name} onChange={e => setProductModal({ ...productModal, name: e.target.value })}
                      className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-900 outline-none focus:border-blue-500 focus:bg-white transition-all" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1.5">Category</label>
                    <div className="relative">
                      <select value={productModal.category} onChange={e => setProductModal({ ...productModal, category: e.target.value as ProductCategory })}
                        className="w-full appearance-none px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-900 outline-none focus:border-blue-500 cursor-pointer pr-10">
                        {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                      </select>
                      <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1.5">Store Assignment</label>
                    <input type="text" value={productModal.store} onChange={e => setProductModal({ ...productModal, store: e.target.value })}
                      className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-900 outline-none focus:border-blue-500 focus:bg-white transition-all" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1.5">Barcode / SKU</label>
                    <div className="relative">
                      <Barcode size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input type="text" value={productModal.barcode} onChange={e => setProductModal({ ...productModal, barcode: e.target.value })}
                        className="w-full pl-10 pr-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-sm font-mono text-slate-900 outline-none focus:border-blue-500 focus:bg-white transition-all" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1.5">Unit</label>
                    <input type="text" value={productModal.unit} onChange={e => setProductModal({ ...productModal, unit: e.target.value })}
                      className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-900 outline-none focus:border-blue-500 focus:bg-white transition-all" />
                  </div>
                </div>
              </div>

              {/* Section: Pricing */}
              <div>
                <p className="text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-3">Pricing</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {[
                    { key: 'price',     label: 'Selling Price (Rs.)' },
                    { key: 'mrp',       label: 'MRP (Rs.)' },
                    { key: 'minPrice',  label: 'Min. Selling Price (Rs.)' },
                    { key: 'costPrice', label: 'Purchase / Cost Price (Rs.)' },
                  ].map(({ key, label }) => (
                    <div key={key}>
                      <label className="block text-xs font-bold text-slate-600 mb-1.5">{label}</label>
                      <input type="number" value={(productModal as any)[key]} onChange={e => setProductModal({ ...productModal, [key]: parseFloat(e.target.value) || 0 })}
                        className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-sm font-extrabold text-slate-900 outline-none focus:border-blue-500 focus:bg-white transition-all [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none" />
                    </div>
                  ))}
                </div>
              </div>

              {/* Section: Stock & Supplier */}
              <div>
                <p className="text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-3">Stock & Supplier</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1.5">Stock Quantity</label>
                    <input type="number" value={productModal.stock} onChange={e => setProductModal({ ...productModal, stock: parseInt(e.target.value) || 0 })}
                      className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-sm font-extrabold text-slate-900 outline-none focus:border-blue-500 focus:bg-white transition-all [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1.5">Discount %</label>
                    <input type="number" value={productModal.discount} onChange={e => setProductModal({ ...productModal, discount: parseFloat(e.target.value) || 0 })}
                      className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-sm font-extrabold text-slate-900 outline-none focus:border-blue-500 focus:bg-white transition-all [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-600 mb-1.5">Supplier</label>
                    <input type="text" value={productModal.supplier} onChange={e => setProductModal({ ...productModal, supplier: e.target.value })}
                      className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-900 outline-none focus:border-blue-500 focus:bg-white transition-all" />
                  </div>
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5">Description</label>
                <textarea rows={3} value={productModal.description} onChange={e => setProductModal({ ...productModal, description: e.target.value })}
                  className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-sm text-slate-700 outline-none focus:border-blue-500 focus:bg-white transition-all resize-none" />
              </div>
            </div>

            <div className="flex gap-3 px-6 pb-6">
              <button onClick={() => setProductModal(null)} className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm rounded-2xl transition-colors">Cancel</button>
              <button onClick={() => setProductModal(null)} className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm rounded-2xl shadow-md transition-colors flex items-center justify-center gap-2">
                <Save size={16} /> {isNewProduct ? 'Add Product' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════
          MOBILE DEVICE / IMEI EDIT MODAL
      ════════════════════════════════════════════════════ */}
      {deviceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl border border-slate-100 shadow-2xl w-full max-w-3xl max-h-[92vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center"><Smartphone size={20} /></div>
                <div>
                  <h3 className="font-extrabold text-slate-900 text-lg">{isNewDevice ? 'Add Mobile Device' : 'Edit Mobile Device & IMEI'}</h3>
                  <p className="text-xs text-slate-500">IMEI Tracking Module</p>
                </div>
              </div>
              <button onClick={() => setDeviceModal(null)} className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500">
                <X size={16} />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Section: Basic Identity */}
              <div>
                <p className="text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-3">Basic Identity</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-600 mb-1.5">Display Name *</label>
                    <input type="text" value={deviceModal.displayName} onChange={e => setDeviceModal({ ...deviceModal, displayName: e.target.value })}
                      className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-900 outline-none focus:border-blue-500 focus:bg-white transition-all" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1.5">Brand / Manufacturer</label>
                    <div className="relative">
                      <select value={deviceModal.brand} onChange={e => setDeviceModal({ ...deviceModal, brand: e.target.value as Brand })}
                        className="w-full appearance-none px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-900 outline-none focus:border-blue-500 cursor-pointer pr-10">
                        {BRANDS.map(b => <option key={b}>{b}</option>)}
                      </select>
                      <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1.5">Model Number</label>
                    <input type="text" value={deviceModal.model} onChange={e => setDeviceModal({ ...deviceModal, model: e.target.value })}
                      className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-sm font-mono text-slate-900 outline-none focus:border-blue-500 focus:bg-white transition-all" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1.5">Category</label>
                    <div className="relative">
                      <select value={deviceModal.category} onChange={e => setDeviceModal({ ...deviceModal, category: e.target.value as ProductCategory })}
                        className="w-full appearance-none px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-900 outline-none focus:border-blue-500 cursor-pointer pr-10">
                        {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                      </select>
                      <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1.5">Store Assignment</label>
                    <input type="text" value={deviceModal.store} onChange={e => setDeviceModal({ ...deviceModal, store: e.target.value })}
                      className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-900 outline-none focus:border-blue-500 focus:bg-white transition-all" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-600 mb-1.5">Primary Image URL</label>
                    <input type="url" value={deviceModal.imageUrl} onChange={e => setDeviceModal({ ...deviceModal, imageUrl: e.target.value })} placeholder="https://..."
                      className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-sm text-slate-700 outline-none focus:border-blue-500 focus:bg-white transition-all" />
                  </div>
                </div>
              </div>

              {/* Section: Technical Specs */}
              <div>
                <p className="text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-3">Technical Specifications</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1.5"><Cpu size={11} className="inline mr-1" />RAM</label>
                    <div className="relative">
                      <select value={deviceModal.ram} onChange={e => setDeviceModal({ ...deviceModal, ram: e.target.value })}
                        className="w-full appearance-none px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-900 outline-none focus:border-blue-500 cursor-pointer pr-10">
                        {RAMS.map(r => <option key={r}>{r}</option>)}
                      </select>
                      <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1.5"><HardDrive size={11} className="inline mr-1" />Storage</label>
                    <div className="relative">
                      <select value={deviceModal.storage} onChange={e => setDeviceModal({ ...deviceModal, storage: e.target.value })}
                        className="w-full appearance-none px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-900 outline-none focus:border-blue-500 cursor-pointer pr-10">
                        {STORAGES.map(s => <option key={s}>{s}</option>)}
                      </select>
                      <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1.5"><Palette size={11} className="inline mr-1" />Color</label>
                    <input type="text" value={deviceModal.color} onChange={e => setDeviceModal({ ...deviceModal, color: e.target.value })} placeholder="Titanium Gray"
                      className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-900 outline-none focus:border-blue-500 focus:bg-white transition-all" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1.5"><ShieldCheck size={11} className="inline mr-1" />Condition</label>
                    <div className="relative">
                      <select value={deviceModal.condition} onChange={e => setDeviceModal({ ...deviceModal, condition: e.target.value as Condition })}
                        className="w-full appearance-none px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-900 outline-none focus:border-blue-500 cursor-pointer pr-10">
                        {CONDITIONS.map(c => <option key={c}>{c}</option>)}
                      </select>
                      <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Section: Pricing & Supplier */}
              <div>
                <p className="text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-3">Pricing & Supplier</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {[
                    { key: 'sellingPrice',  label: 'Selling Price (Rs.)' },
                    { key: 'purchasePrice', label: 'Purchase Price (Rs.)' },
                    { key: 'stock',         label: 'Stock Quantity' },
                  ].map(({ key, label }) => (
                    <div key={key}>
                      <label className="block text-xs font-bold text-slate-600 mb-1.5">{label}</label>
                      <input type="number" value={(deviceModal as any)[key]} onChange={e => setDeviceModal({ ...deviceModal, [key]: parseFloat(e.target.value) || 0 })}
                        className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-sm font-extrabold text-slate-900 outline-none focus:border-blue-500 focus:bg-white transition-all [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none" />
                    </div>
                  ))}
                  <div className="sm:col-span-3">
                    <label className="block text-xs font-bold text-slate-600 mb-1.5">Supplier</label>
                    <input type="text" value={deviceModal.supplier} onChange={e => setDeviceModal({ ...deviceModal, supplier: e.target.value })}
                      className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-900 outline-none focus:border-blue-500 focus:bg-white transition-all" />
                  </div>
                </div>
              </div>

              {/* Section: IMEI Tracking */}
              <div>
                <p className="text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-3">IMEI Tracking</p>
                <div className="space-y-2 mb-4">
                  {deviceModal.imeis.map((imei, idx) => (
                    <div key={imei.id} className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-200">
                      <Hash size={14} className="text-slate-400 shrink-0" />
                      <span className="font-mono text-sm font-bold text-slate-800 flex-1">{imei.imei}</span>
                      <select
                        value={imei.status}
                        onChange={e => {
                          const updated = deviceModal.imeis.map((i, ii) => ii === idx ? { ...i, status: e.target.value as ImeiStatus } : i);
                          setDeviceModal({ ...deviceModal, imeis: updated });
                        }}
                        className="appearance-none px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-extrabold text-slate-700 outline-none cursor-pointer"
                      >
                        {IMEI_STATUSES.map(s => <option key={s}>{s}</option>)}
                      </select>
                      <span className="text-xs text-slate-400 hidden sm:block">{imei.warranty}</span>
                      <button onClick={() => setDeviceModal({ ...deviceModal, imeis: deviceModal.imeis.filter((_, ii) => ii !== idx) })}
                        className="text-slate-300 hover:text-rose-500 transition-colors">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Add IMEI row */}
                <div className="flex gap-3">
                  <div className="relative flex-1">
                    <Hash size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Enter IMEI number (15 digits)..."
                      value={newImei}
                      onChange={e => setNewImei(e.target.value.replace(/\D/g, '').slice(0, 15))}
                      onKeyDown={e => {
                        if (e.key === 'Enter' && newImei.length >= 15) {
                          setDeviceModal({ ...deviceModal, imeis: [...deviceModal.imeis, { id: 'i' + Date.now(), imei: newImei, status: 'In Stock', warranty: '1 Year Warranty' }] });
                          setNewImei('');
                        }
                      }}
                      className="w-full pl-9 pr-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-sm font-mono text-slate-900 outline-none focus:border-blue-500 focus:bg-white transition-all"
                    />
                  </div>
                  <button
                    onClick={() => {
                      if (newImei.length >= 15) {
                        setDeviceModal({ ...deviceModal, imeis: [...deviceModal.imeis, { id: 'i' + Date.now(), imei: newImei, status: 'In Stock', warranty: '1 Year Warranty' }] });
                        setNewImei('');
                      }
                    }}
                    className="px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm rounded-2xl flex items-center gap-2 transition-colors shadow-sm"
                  >
                    <Plus size={16} /> Add IMEI
                  </button>
                </div>
                <p className="text-xs text-slate-400 mt-2">Enter 15-digit IMEI and press Enter or click Add IMEI. Each unit needs a unique IMEI entry.</p>
              </div>
            </div>

            <div className="flex gap-3 px-6 pb-6">
              <button onClick={() => setDeviceModal(null)} className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm rounded-2xl transition-colors">Cancel</button>
              <button onClick={() => setDeviceModal(null)} className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm rounded-2xl shadow-md transition-colors flex items-center justify-center gap-2">
                <Save size={16} /> {isNewDevice ? 'Add Device' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
