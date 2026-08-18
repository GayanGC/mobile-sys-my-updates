'use client';

import { useState, useId, useEffect, useRef, useCallback } from 'react';
import {
  Search,
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  Percent,
  DollarSign,
  CreditCard,
  Banknote,
  Calendar,
  Building2,
  CheckCircle2,
  X,
  Printer,
  Sparkles,
  User,
  Phone,
  FileText,
  Clock,
  ShieldCheck,
  Tag,
  ChevronRight,
  ArrowRight,
  Info,
  AlertTriangle,
  RefreshCw,
  Barcode,
  Hash,
  Keyboard,
  UserPlus,
  Check,
  ScanLine,
  RotateCcw,
  Repeat,
} from 'lucide-react';
import SwitchCashierModal, { STAFF_PROFILES, type StaffProfile } from './SwitchCashierModal';
import DailyCashBalanceModal, { DEFAULT_SHIFT_SALES, type ShiftSale } from './DailyCashBalanceModal';
import CustomerReturnModal from './CustomerReturnModal';
import InstallmentCollectionModal from './InstallmentCollectionModal';

// ── Types ─────────────────────────────────────────────────────────────────────

export interface Product {
  id: string;
  code: string;
  barcode: string;
  name: string;
  category: string;
  brand: string;
  price: number;
  stock: number;
  emoji: string;
  requiresImei?: boolean;
  availableImeis?: string[];
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedImei?: string;
}

export type PaymentMethod = 'cash' | 'card' | 'installment' | 'bank' | 'koko_cheque';

export interface DiscountState {
  type: 'percentage' | 'fixed';
  value: number;
}

export interface CustomerDetails {
  name: string;
  phone: string;
  nic: string;
  address: string;
}

export interface InstallmentPlan {
  months: number; // 0, 3, 6, 9, 12, 18, 24
  downPayment: number;
  interestRate: number; // e.g. 5%
}

export interface CompletedOrder {
  orderId: string;
  date: string;
  cart: CartItem[];
  subtotal: number;
  discountAmount: number;
  exchangeCreditAmount?: number;
  finalTotal: number;
  paymentMethod: PaymentMethod;
  amountTendered: number;
  cashChange: number;
  customer: CustomerDetails;
  installment: {
    months: number;
    downPayment: number;
    remainingBalance: number;
    interestRate: number;
    interestAmount: number;
    totalPayable: number;
    monthlyAmount: number;
  } | null;
}

// ── Mock Catalog Products with Barcodes & IMEIs ───────────────────────────────

const mockProducts: Product[] = [
  { id: 'pos-1', code: 'PX-10A', barcode: 'GGL-PX10A-128', name: 'Google Pixel 10A 128GB', category: 'SMART PHONE', brand: 'Google', price: 189900, stock: 12, emoji: '📱', requiresImei: true, availableImeis: ['354890123456781', '354890123456782', '354890123456783'] },
  { id: 'pos-2', code: 'PX-10P', barcode: 'GGL-PX10P-256', name: 'Google Pixel 10 Pro 256GB', category: 'SMART PHONE', brand: 'Google', price: 289999, stock: 8, emoji: '📱', requiresImei: true, availableImeis: ['354890123456791', '354890123456792'] },
  { id: 'pos-3', code: 'AP-IP16', barcode: 'APL-16PM-256', name: 'iPhone 16 Pro Max 256GB', category: 'SMART PHONE', brand: 'Apple', price: 449900, stock: 5, emoji: '📱', requiresImei: true, availableImeis: ['352789101234560', '352789101234561', '352789101234562'] },
  { id: 'pos-4', code: 'SM-S25', barcode: 'SAM-S25U-512', name: 'Samsung Galaxy S25 Ultra', category: 'SMART PHONE', brand: 'Samsung', price: 419900, stock: 7, emoji: '📱', requiresImei: true, availableImeis: ['358234912345670', '358234912345671'] },
  { id: 'pos-5', code: 'AP-MBA', barcode: 'APL-MBA-M4', name: 'MacBook Air M4 15-inch', category: 'LAPTOPS', brand: 'Apple', price: 549000, stock: 4, emoji: '💻', requiresImei: false },
  { id: 'pos-6', code: 'AP-APP4', barcode: 'APL-APP4-ANC', name: 'AirPods Pro 4 Active ANC', category: 'EARBUDS', brand: 'Apple', price: 89900, stock: 15, emoji: '🎧', requiresImei: false },
  { id: 'pos-7', code: 'MS-MON', barcode: 'MSH-MON2-ANC', name: 'Marshall Monitor II ANC', category: 'EARBUDS', brand: 'Marshall', price: 119900, stock: 9, emoji: '🎧', requiresImei: false },
  { id: 'pos-8', code: 'PS5-PRO', barcode: 'SNY-PS5-PRO', name: 'PlayStation 5 Pro 2TB', category: 'ACCESSORIES', brand: 'Sony', price: 319900, stock: 6, emoji: '🎮', requiresImei: false },
  { id: 'pos-9', code: 'FIT-AIR', barcode: 'GGL-FIT-AIR', name: 'Google Fitbit Air Watch', category: 'SMART WATCHES', brand: 'Google', price: 74900, stock: 11, emoji: '⌚', requiresImei: false },
  { id: 'pos-10', code: 'INF-N60', barcode: 'INF-N60-ULT', name: 'Infinix Note 60 Ultra', category: 'SMART PHONE', brand: 'Infinix', price: 99900, stock: 14, emoji: '📱', requiresImei: true, availableImeis: ['359981234567001', '359981234567002'] },
  { id: 'pos-11', code: 'ANK-65W', barcode: 'ANK-65W-GAN', name: 'Anker GaN 65W Fast Charger', category: 'CHARGERS', brand: 'Anker', price: 14500, stock: 25, emoji: '🔌', requiresImei: false },
  { id: 'pos-12', code: 'AP-CASE', barcode: 'APL-CASE-MAG', name: 'MagSafe Leather Case', category: 'PHONE CASES', brand: 'Apple', price: 18900, stock: 30, emoji: '🛡️', requiresImei: false },
];

const posCategories = [
  'ALL',
  'SMART PHONE',
  'LAPTOPS',
  'SMART WATCHES',
  'EARBUDS',
  'ACCESSORIES',
  'CHARGERS',
  'PHONE CASES',
];

// Helper to sanitize numeric input strings (e.g. "05000" -> "5000", "" -> "0")
function sanitizeNumberInput(val: string): number {
  const cleaned = val.replace(/^0+(?=\d)/, '').replace(/[^0-9.]/g, '');
  if (cleaned === '' || cleaned === '.') return 0;
  const parsed = parseFloat(cleaned);
  return isNaN(parsed) ? 0 : parsed;
}

export default function PosPage() {
  const discountInputId = useId();
  const searchInputId = useId();

  // DOM Refs for Keyboard-Driven Navigation
  const barcodeInputRef = useRef<HTMLInputElement>(null);
  const amountTenderedRef = useRef<HTMLInputElement>(null);
  const customerNameRef = useRef<HTMLInputElement>(null);
  const customerPhoneRef = useRef<HTMLInputElement>(null);
  const customerNicRef = useRef<HTMLInputElement>(null);
  const customerAddressRef = useRef<HTMLInputElement>(null);
  const imeiInputRef = useRef<HTMLInputElement>(null);

  // Active cashier session
  const [activeCashier, setActiveCashier] = useState<StaffProfile>(STAFF_PROFILES[0]);
  const [showSwitchCashier, setShowSwitchCashier] = useState(false);

  // Step 2 & Step 3 Modal States
  const [showBalanceModal, setShowBalanceModal] = useState(false);
  const [showReturnModal, setShowReturnModal] = useState(false);
  const [showInstallmentCollectModal, setShowInstallmentCollectModal] = useState(false);
  const [shiftSales, setShiftSales] = useState<ShiftSale[]>(DEFAULT_SHIFT_SALES);
  const [exchangeCredit, setExchangeCredit] = useState<{ amount: number; returnedItem: string } | null>(null);

  // Barcode Scanning State
  const [scannerInput, setScannerInput] = useState('');

  // Quick IMEI Selection Modal State
  const [imeiModalProduct, setImeiModalProduct] = useState<Product | null>(null);
  const [typedImei, setTypedImei] = useState('');

  // State
  const [catalogSearch, setCatalogSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
  const [amountTenderedStr, setAmountTenderedStr] = useState('');
  const [discount, setDiscount] = useState<DiscountState>({ type: 'percentage', value: 0 });
  const [showDiscountModal, setShowDiscountModal] = useState(false);
  const [discountInputStr, setDiscountInputStr] = useState('0');
  const [discountTypeInput, setDiscountTypeInput] = useState<'percentage' | 'fixed'>('percentage');

  // Customer Details & Expandable Accordion
  const [showCustomerInfo, setShowCustomerInfo] = useState(false);
  const [customer, setCustomer] = useState<CustomerDetails>({
    name: '',
    phone: '',
    nic: '',
    address: '',
  });

  // Hire Purchase / Installment State
  const [installment, setInstallment] = useState<InstallmentPlan>({
    months: 12,
    downPayment: 50000,
    interestRate: 5,
  });

  // Form string states for sanitization (Down payment & Interest)
  const [downPaymentStr, setDownPaymentStr] = useState('50000');
  const [interestRateStr, setInterestRateStr] = useState('5');

  // Receipt / Success Modal State
  const [completedOrder, setCompletedOrder] = useState<CompletedOrder | null>(null);

  // Modern Toast Feedback State
  const [toast, setToast] = useState<{ type: 'error' | 'success' | 'info'; title: string; message: string } | null>(null);

  const showToast = useCallback((type: 'error' | 'success' | 'info', title: string, message: string) => {
    setToast({ type, title, message });
  }, []);

  // Auto-dismiss toast after 4 seconds
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // Auto-focus barcode input on mount
  useEffect(() => {
    barcodeInputRef.current?.focus();
  }, []);

  // Cart calculations
  const subtotal = cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);

  const discountAmount =
    discount.type === 'percentage'
      ? Math.round((subtotal * discount.value) / 100)
      : Math.min(subtotal, discount.value);

  const exchangeCreditAmount = exchangeCredit?.amount ?? 0;

  const finalTotal = Math.max(0, subtotal - discountAmount - exchangeCreditAmount);

  // AUTO-FILL EXACT CASH AMOUNT WHEN ITEMS ARE IN CART & CASH IS SELECTED
  useEffect(() => {
    if (paymentMethod === 'cash' && finalTotal > 0) {
      setAmountTenderedStr(finalTotal.toString());
    }
  }, [finalTotal, paymentMethod]);

  // Cash change calculation
  const amountTenderedNum = sanitizeNumberInput(amountTenderedStr);
  const cashChange = Math.max(0, amountTenderedNum - finalTotal);

  // Installment calculations
  const hpDownPayment = sanitizeNumberInput(downPaymentStr);
  const hpInterestRate = sanitizeNumberInput(interestRateStr);
  const hpMonths = installment.months;

  const hpOriginalPrice = finalTotal;
  const hpRemainingBalance = Math.max(0, hpOriginalPrice - hpDownPayment);
  const hpInterestAmount = Math.round(hpRemainingBalance * (hpInterestRate / 100));
  const hpTotalPayable = hpRemainingBalance + hpInterestAmount;
  const hpMonthlyAmount = hpMonths > 0 ? Math.round(hpTotalPayable / hpMonths) : 0;

  // Add Item Helper
  const addItemToCart = useCallback((product: Product, imei?: string) => {
    setCart((prev) => {
      // If phone with IMEI, prevent duplicate IMEI in the same sale
      if (product.requiresImei && imei) {
        const alreadyHasImei = prev.some((i) => i.selectedImei === imei);
        if (alreadyHasImei) {
          showToast('error', 'IMEI Already in Cart', `Device with IMEI ${imei} is already in the current cart.`);
          return prev;
        }
        return [...prev, { product, quantity: 1, selectedImei: imei }];
      }

      // Standard non-IMEI item
      const existing = prev.find((i) => i.product.id === product.id && !i.selectedImei);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id && !i.selectedImei
            ? { ...i, quantity: i.quantity + 1 }
            : i
        );
      }
      return [...prev, { product, quantity: 1, selectedImei: imei }];
    });
  }, [showToast]);

  // Apply Exchange Credit from Return Modal
  const handleApplyExchangeCredit = (creditAmount: number, returnedItemName: string) => {
    setExchangeCredit({ amount: creditAmount, returnedItem: returnedItemName });
    setShowReturnModal(false);
    showToast('success', 'Exchange Credit Added', `Rs. ${creditAmount.toLocaleString()} credit applied.`);
  };

  // Collect HP Installment Payment from Modal
  const handleInstallmentPaymentCollected = (
    amount: number,
    customerName: string,
    agreementNo: string,
    method: 'cash' | 'card' | 'bank'
  ) => {
    const hpShiftSale: ShiftSale = {
      id: 'hp-' + Date.now(),
      orderId: agreementNo,
      time: new Date().toLocaleTimeString('en-LK', { hour: '2-digit', minute: '2-digit' }),
      customerName: `${customerName} (HP Payment)`,
      items: [{ name: `Installment Payment (${agreementNo})`, qty: 1, price: amount }],
      paymentMethod: method,
      total: amount,
      profit: Math.round(amount * 0.15),
    };
    setShiftSales((prev) => [hpShiftSale, ...prev]);
  };

  // 1. DEDICATED BARCODE / SKU SCANNING HANDLER
  const handleBarcodeScan = useCallback((rawQuery?: string) => {
    const query = (rawQuery ?? scannerInput).trim();
    if (!query) return;

    const normalized = query.toUpperCase();

    // A. Check if the scanned string matches a specific 15-digit IMEI directly
    for (const p of mockProducts) {
      if (p.availableImeis && p.availableImeis.includes(query)) {
        addItemToCart(p, query);
        showToast('success', 'Phone Scanned via IMEI', `${p.name} (IMEI: ${query}) added to cart.`);
        setScannerInput('');
        barcodeInputRef.current?.focus();
        return;
      }
    }

    // B. Match by exact Barcode or SKU code
    let matched = mockProducts.find(
      (p) => p.barcode.toUpperCase() === normalized || p.code.toUpperCase() === normalized
    );

    // C. Match by product Name prefix / substring
    if (!matched) {
      matched = mockProducts.find(
        (p) =>
          p.name.toUpperCase().includes(normalized) ||
          p.code.toUpperCase().includes(normalized) ||
          p.brand.toUpperCase().includes(normalized)
      );
    }

    if (matched) {
      if (matched.requiresImei) {
        // Prompt Quick IMEI Selection Dialog
        setImeiModalProduct(matched);
        setTypedImei('');
        setScannerInput('');
        setTimeout(() => imeiInputRef.current?.focus(), 80);
      } else {
        addItemToCart(matched);
        showToast('success', 'Item Scanned & Added', `${matched.name} added to cart.`);
        setScannerInput('');
        barcodeInputRef.current?.focus();
      }
    } else {
      showToast('error', 'Product Not Found', `No matching product or IMEI found for "${query}".`);
      barcodeInputRef.current?.select();
    }
  }, [scannerInput, addItemToCart, showToast]);

  // Double Click handler on product card
  const handleProductDoubleClick = (product: Product) => {
    if (product.requiresImei) {
      setImeiModalProduct(product);
      setTypedImei('');
      setTimeout(() => imeiInputRef.current?.focus(), 80);
    } else {
      addItemToCart(product);
      showToast('success', 'Product Added', `${product.name} added to cart.`);
    }
  };

  const updateQuantity = (productId: string, delta: number, selectedImei?: string) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.product.id === productId && item.selectedImei === selectedImei) {
            // Devices with IMEI must remain quantity 1
            if (item.product.requiresImei) {
              if (delta < 0) return null;
              return item;
            }
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const removeFromCart = (productId: string, selectedImei?: string) => {
    setCart((prev) =>
      prev.filter(
        (item) => !(item.product.id === productId && item.selectedImei === selectedImei)
      )
    );
  };

  const openDiscountModal = () => {
    setDiscountTypeInput(discount.type);
    setDiscountInputStr(discount.value.toString());
    setShowDiscountModal(true);
  };

  const applyDiscountModal = () => {
    const val = sanitizeNumberInput(discountInputStr);
    setDiscount({
      type: discountTypeInput,
      value: discountTypeInput === 'percentage' ? Math.min(100, val) : val,
    });
    setShowDiscountModal(false);
  };

  const removeDiscount = () => {
    setDiscount({ type: 'percentage', value: 0 });
    setShowDiscountModal(false);
  };

  // Process Checkout
  const handleCheckout = useCallback(() => {
    if (cart.length === 0) {
      showToast('error', 'Cart is Empty', 'Please scan or double-click products to add to current bill.');
      barcodeInputRef.current?.focus();
      return;
    }

    if (paymentMethod === 'cash' && amountTenderedNum < finalTotal) {
      showToast(
        'error',
        'Insufficient Cash Tendered',
        `Amount tendered (Rs. ${amountTenderedNum.toLocaleString()}) is less than total payable (Rs. ${finalTotal.toLocaleString()}).`
      );
      amountTenderedRef.current?.focus();
      return;
    }

    if (paymentMethod === 'installment') {
      if (!customer.name || !customer.phone || !customer.nic) {
        showToast('error', 'Missing Customer Info', 'Please fill in Customer Name, Phone, and NIC for Installment sale.');
        setShowCustomerInfo(true);
        setTimeout(() => customerNameRef.current?.focus(), 60);
        return;
      }
      if (hpDownPayment > hpOriginalPrice) {
        showToast('error', 'Invalid Down Payment', 'Down payment cannot exceed total purchase price!');
        return;
      }
    }

    const orderId = 'MOB-' + Math.floor(100000 + Math.random() * 900000);
    const orderData: CompletedOrder = {
      orderId,
      date: new Date().toLocaleString('en-LK', { dateStyle: 'medium', timeStyle: 'short' }),
      cart: [...cart],
      subtotal,
      discountAmount,
      exchangeCreditAmount: exchangeCredit?.amount,
      finalTotal,
      paymentMethod,
      amountTendered: amountTenderedNum,
      cashChange,
      customer: { ...customer },
      installment:
        paymentMethod === 'installment'
          ? {
              months: hpMonths,
              downPayment: hpDownPayment,
              remainingBalance: hpRemainingBalance,
              interestRate: hpInterestRate,
              interestAmount: hpInterestAmount,
              totalPayable: hpTotalPayable,
              monthlyAmount: hpMonthlyAmount,
            }
          : null,
    };

    // Record this sale in live shift sales for the Daily Cash Balance Modal
    const newShiftSale: ShiftSale = {
      id: 's-' + Date.now(),
      orderId,
      time: new Date().toLocaleTimeString('en-LK', { hour: '2-digit', minute: '2-digit' }),
      customerName: customer.name || 'Walk-in Customer',
      customerPhone: customer.phone,
      items: cart.map((c) => ({
        name: c.product.name,
        qty: c.quantity,
        price: c.product.price,
      })),
      paymentMethod,
      total: finalTotal,
      profit: Math.round(finalTotal * 0.18),
    };

    setShiftSales((prev) => [newShiftSale, ...prev]);
    setCompletedOrder(orderData);
    setExchangeCredit(null);
    showToast('success', 'Sale Processed Successfully!', `Order #${orderId} - Rs. ${finalTotal.toLocaleString()} billed.`);
  }, [
    cart,
    paymentMethod,
    amountTenderedNum,
    finalTotal,
    customer,
    hpDownPayment,
    hpOriginalPrice,
    subtotal,
    discountAmount,
    exchangeCredit,
    cashChange,
    hpMonths,
    hpRemainingBalance,
    hpInterestRate,
    hpInterestAmount,
    hpTotalPayable,
    hpMonthlyAmount,
    showToast,
  ]);

  const resetPos = () => {
    setCart([]);
    setDiscount({ type: 'percentage', value: 0 });
    setAmountTenderedStr('');
    setCustomer({ name: '', phone: '', nic: '', address: '' });
    setDownPaymentStr('50000');
    setInterestRateStr('5');
    setCompletedOrder(null);
    setExchangeCredit(null);
    setScannerInput('');
    setTimeout(() => barcodeInputRef.current?.focus(), 50);
  };

  // 3. GLOBAL KEYBOARD SHORTCUTS IN POS (F2, F4, Ctrl+Enter, Escape)
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      // F2 -> Focus Barcode Scanner Input
      if (e.key === 'F2') {
        e.preventDefault();
        barcodeInputRef.current?.focus();
        barcodeInputRef.current?.select();
        return;
      }

      // F4 -> Open Customer Info & Focus Customer Name
      if (e.key === 'F4') {
        e.preventDefault();
        setShowCustomerInfo((prev) => {
          const next = !prev;
          if (next) {
            setTimeout(() => customerNameRef.current?.focus(), 60);
          }
          return next;
        });
        return;
      }

      // Ctrl + Enter (or Cmd + Enter) -> Trigger Instant Checkout
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        handleCheckout();
        return;
      }

      // Escape -> Close open modals or clear search
      if (e.key === 'Escape') {
        if (showDiscountModal) {
          setShowDiscountModal(false);
          e.preventDefault();
        } else if (showSwitchCashier) {
          setShowSwitchCashier(false);
          e.preventDefault();
        } else if (showBalanceModal) {
          setShowBalanceModal(false);
          e.preventDefault();
        } else if (showReturnModal) {
          setShowReturnModal(false);
          e.preventDefault();
        } else if (showInstallmentCollectModal) {
          setShowInstallmentCollectModal(false);
          e.preventDefault();
        } else if (imeiModalProduct) {
          setImeiModalProduct(null);
          e.preventDefault();
        } else if (completedOrder) {
          setCompletedOrder(null);
          e.preventDefault();
        } else if (scannerInput) {
          setScannerInput('');
          e.preventDefault();
        }
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [
    showDiscountModal,
    showSwitchCashier,
    showBalanceModal,
    showReturnModal,
    showInstallmentCollectModal,
    imeiModalProduct,
    completedOrder,
    scannerInput,
    handleCheckout,
  ]);

  // Filter catalog products
  const filteredProducts = mockProducts.filter((p) => {
    const matchCat = selectedCategory === 'ALL' || p.category === selectedCategory;
    const matchQuery =
      p.name.toLowerCase().includes(catalogSearch.toLowerCase()) ||
      p.code.toLowerCase().includes(catalogSearch.toLowerCase()) ||
      p.barcode.toLowerCase().includes(catalogSearch.toLowerCase()) ||
      p.brand.toLowerCase().includes(catalogSearch.toLowerCase());
    return matchCat && matchQuery;
  });

  return (
    <div className="w-full min-h-screen bg-slate-100 flex flex-col">
      {/* ── POS Header Bar ── */}
      <div className="w-full bg-slate-900 text-white px-6 sm:px-10 py-3 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 flex items-center justify-center bg-blue-600 rounded-xl shadow-md">
            <Building2 size={20} className="text-white" />
          </div>
          <div>
            <h1 className="font-extrabold text-lg text-white leading-none">
              Mobixa POS <span className="text-blue-400 font-bold text-xs uppercase ml-1">Terminal v2.6</span>
            </h1>
            <p className="text-slate-400 text-xs mt-0.5">Colombo Flagship Boutique · Register 01</p>
          </div>
        </div>

        {/* Action Controls: Cash Drawer, Returns, and Active Cashier */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Daily Cash Drawer Balance Button */}
          <button
            onClick={() => setShowBalanceModal(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-slate-800 hover:bg-emerald-600 border border-slate-700 hover:border-emerald-500 text-slate-300 hover:text-white text-xs font-extrabold transition-all duration-200 shadow-sm"
          >
            <Banknote size={14} className="text-emerald-400" />
            <span>Cash Drawer</span>
          </button>

          {/* Customer Returns Button */}
          <button
            onClick={() => setShowReturnModal(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-slate-800 hover:bg-rose-600 border border-slate-700 hover:border-rose-500 text-slate-300 hover:text-white text-xs font-extrabold transition-all duration-200 shadow-sm"
          >
            <RotateCcw size={14} className="text-rose-400" />
            <span>Returns</span>
          </button>

          {/* Quick HP Installment Collection Button */}
          <button
            onClick={() => setShowInstallmentCollectModal(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-slate-800 hover:bg-purple-600 border border-slate-700 hover:border-purple-500 text-slate-300 hover:text-white text-xs font-extrabold transition-all duration-200 shadow-sm"
          >
            <CreditCard size={14} className="text-purple-400" />
            <span>Credit / HP Pay</span>
          </button>

          {/* Active Cashier Pill */}
          <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-2xl bg-slate-800 border border-slate-700">
            <div className="w-6 h-6 rounded-lg bg-blue-600 flex items-center justify-center text-white text-[10px] font-extrabold">
              {activeCashier.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
            </div>
            <div className="leading-none">
              <p className="text-xs font-extrabold text-white">{activeCashier.name}</p>
              <p className="text-[9px] text-slate-400">{activeCashier.role}</p>
            </div>
          </div>

          <button
            onClick={() => setShowSwitchCashier(true)}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-blue-600 border border-slate-700 hover:border-blue-500 text-slate-300 hover:text-white text-[11px] font-bold transition-all duration-200"
          >
            <RefreshCw size={12} />
            <span>Switch</span>
          </button>
        </div>

        {/* Status indicator */}
        <div className="hidden sm:flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs font-bold tracking-wider text-emerald-400 uppercase">ONLINE</span>
        </div>
      </div>

      {/* ── 1. DEDICATED BARCODE / SKU SCANNER & SHORTCUTS TOOLBAR ── */}
      <div className="w-full bg-slate-900/95 border-b border-slate-800 px-6 sm:px-10 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
        {/* Prominent Barcode Scanner Input */}
        <div className="flex-1 max-w-2xl flex items-center gap-2.5 bg-slate-950 border-2 border-blue-500/80 focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-500/30 rounded-2xl px-4 py-2 shadow-inner transition-all">
          <Barcode size={22} className="text-blue-400 shrink-0 animate-pulse" />
          <input
            ref={barcodeInputRef}
            type="text"
            placeholder="Scan Barcode / SKU / IMEI [F2] [Enter to Add]..."
            value={scannerInput}
            onChange={(e) => setScannerInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleBarcodeScan();
              }
            }}
            className="flex-1 bg-transparent text-sm font-mono font-bold text-white placeholder-slate-400 outline-none min-w-0"
          />
          {scannerInput && (
            <button
              onClick={() => {
                setScannerInput('');
                barcodeInputRef.current?.focus();
              }}
              className="text-slate-400 hover:text-white p-1"
            >
              <X size={15} />
            </button>
          )}
          <button
            onClick={() => handleBarcodeScan()}
            className="inline-flex items-center gap-1 px-3 py-1 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-extrabold shadow-sm transition-all shrink-0"
          >
            <span>Add</span>
            <kbd className="hidden sm:inline-block px-1 rounded bg-blue-700 text-[10px] font-mono">↵</kbd>
          </button>
        </div>

        {/* Global Keyboard Shortcut Badges */}
        <div className="hidden lg:flex items-center gap-2 text-slate-300">
          <div className="flex items-center gap-1.5 bg-slate-800/90 px-2.5 py-1.5 rounded-xl border border-slate-700/80">
            <kbd className="px-1.5 py-0.5 rounded bg-slate-700 font-mono text-[10px] text-blue-300 border border-slate-600 font-bold">F2</kbd>
            <span className="text-[11px] font-semibold text-slate-300">Barcode Scan</span>
          </div>
          <div className="flex items-center gap-1.5 bg-slate-800/90 px-2.5 py-1.5 rounded-xl border border-slate-700/80">
            <kbd className="px-1.5 py-0.5 rounded bg-slate-700 font-mono text-[10px] text-blue-300 border border-slate-600 font-bold">F4</kbd>
            <span className="text-[11px] font-semibold text-slate-300">Customer Info</span>
          </div>
          <div className="flex items-center gap-1.5 bg-slate-800/90 px-2.5 py-1.5 rounded-xl border border-slate-700/80">
            <kbd className="px-1.5 py-0.5 rounded bg-slate-700 font-mono text-[10px] text-emerald-300 border border-slate-600 font-bold">Ctrl+Enter</kbd>
            <span className="text-[11px] font-semibold text-slate-300">Fast Checkout</span>
          </div>
          <div className="flex items-center gap-1.5 bg-slate-800/90 px-2.5 py-1.5 rounded-xl border border-slate-700/80">
            <kbd className="px-1.5 py-0.5 rounded bg-slate-700 font-mono text-[10px] text-slate-300 border border-slate-600 font-bold">Esc</kbd>
            <span className="text-[11px] font-semibold text-slate-300">Close / Clear</span>
          </div>
        </div>
      </div>

      {/* ── POS Main Layout (Two Panel Widescreen Split) ── */}
      <div className="flex-1 w-full px-6 sm:px-10 md:px-16 lg:px-24 xl:px-32 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* ── LEFT PANEL: Product Catalog (7 cols) ── */}
        <div className="lg:col-span-7 flex flex-col bg-white rounded-3xl border border-slate-200 shadow-sm p-6 overflow-hidden">
          {/* Search + Category toolbar */}
          <div className="flex flex-col gap-4 mb-5">
            {/* Search */}
            <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 focus-within:border-blue-500 focus-within:bg-white transition-all duration-200">
              <Search size={18} className="text-slate-400 shrink-0" />
              <input
                id={searchInputId}
                type="text"
                placeholder="Search products by name, code (PX-10), or barcode..."
                value={catalogSearch}
                onChange={(e) => setCatalogSearch(e.target.value)}
                className="flex-1 bg-transparent text-sm text-slate-800 placeholder-slate-400 outline-none font-medium"
              />
              {catalogSearch && (
                <button onClick={() => setCatalogSearch('')} className="text-slate-400 hover:text-slate-600">
                  <X size={16} />
                </button>
              )}
            </div>

            {/* Category pills */}
            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
              {posCategories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`shrink-0 px-4 py-2 rounded-xl text-xs font-bold tracking-wider transition-all duration-200
                    ${selectedCategory === cat
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-200'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                    }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Product Cards Grid (Double Click to Add) */}
          <div className="flex-1 overflow-y-auto max-h-[600px] pr-1">
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredProducts.map((p) => (
                <div
                  key={p.id}
                  onDoubleClick={() => handleProductDoubleClick(p)}
                  title="Double click to add to cart"
                  className="group relative bg-white rounded-2xl border border-slate-200 hover:border-blue-400 p-4 shadow-sm hover:shadow-lg transition-all duration-200 cursor-pointer select-none flex flex-col justify-between"
                >
                  {/* Code & Stock / IMEI badge */}
                  <div className="flex items-center justify-between gap-1 mb-2">
                    <span className="text-[10px] font-mono font-bold text-slate-400 uppercase truncate">{p.code}</span>
                    <div className="flex items-center gap-1">
                      {p.requiresImei && (
                        <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded-md bg-purple-50 text-purple-700 border border-purple-200">
                          IMEI
                        </span>
                      )}
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100">
                        Stock: {p.stock}
                      </span>
                    </div>
                  </div>

                  {/* Icon */}
                  <div className="h-20 bg-slate-50 rounded-xl flex items-center justify-center mb-3 group-hover:scale-105 transition-transform duration-200">
                    <span className="text-4xl">{p.emoji}</span>
                  </div>

                  {/* Details */}
                  <div>
                    <p className="text-[11px] font-semibold text-blue-600 uppercase tracking-wider mb-0.5">{p.brand}</p>
                    <h3 className="font-bold text-slate-900 text-xs sm:text-sm leading-snug line-clamp-2 mb-1">{p.name}</h3>
                    <p className="text-[10px] font-mono text-slate-400 mb-1">SKU: {p.barcode}</p>
                    <p className="font-extrabold text-slate-900 text-sm">Rs. {p.price.toLocaleString()}</p>
                  </div>

                  {/* Hover prompt */}
                  <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] font-bold text-blue-600">
                    <span>Double-click to add</span>
                    <Plus size={14} className="group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
              ))}
            </div>

            {filteredProducts.length === 0 && (
              <div className="flex flex-col items-center justify-center py-16 text-slate-400">
                <Search size={40} className="mb-3 text-slate-300" />
                <p className="text-base font-bold text-slate-600">No matching hardware found</p>
                <p className="text-xs">Try another search keyword or category filter.</p>
              </div>
            )}
          </div>
        </div>

        {/* ── RIGHT PANEL: Billing Cart & Fast Checkout (5 cols) ── */}
        <div className="lg:col-span-5 flex flex-col bg-white rounded-3xl border border-slate-200 shadow-sm p-6 overflow-hidden">
          {/* Cart Header */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
            <div className="flex items-center gap-2">
              <ShoppingCart size={20} className="text-blue-600" />
              <h2 className="font-extrabold text-slate-900 text-base">Current Cart Bill</h2>
              <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-100">
                {cart.reduce((a, b) => a + b.quantity, 0)} items
              </span>
            </div>
            {cart.length > 0 && (
              <button
                onClick={() => setCart([])}
                className="flex items-center gap-1 text-xs font-semibold text-rose-500 hover:text-rose-700 transition-colors"
              >
                <Trash2 size={13} />
                Clear All
              </button>
            )}
          </div>

          {/* Cart Item List */}
          <div className="flex-1 overflow-y-auto max-h-[220px] pr-1 space-y-3 mb-4">
            {cart.map(({ product, quantity, selectedImei }) => (
              <div
                key={product.id + (selectedImei ? `-${selectedImei}` : '')}
                className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-100"
              >
                <div className="flex items-center gap-3 flex-1 min-w-0 pr-2">
                  <span className="text-2xl shrink-0">{product.emoji}</span>
                  <div className="min-w-0">
                    <p className="font-bold text-slate-900 text-xs truncate">{product.name}</p>
                    <p className="text-[11px] text-slate-500">Rs. {product.price.toLocaleString()} each</p>
                    {selectedImei && (
                      <span className="inline-flex items-center gap-1 mt-0.5 px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 border border-purple-200 text-[10px] font-mono font-bold">
                        <Hash size={10} /> {selectedImei}
                      </span>
                    )}
                  </div>
                </div>

                {/* Qty Controls */}
                <div className="flex items-center gap-2 shrink-0">
                  {!product.requiresImei && (
                    <>
                      <button
                        onClick={() => updateQuantity(product.id, -1, selectedImei)}
                        className="w-7 h-7 flex items-center justify-center rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
                      >
                        <Minus size={13} />
                      </button>
                      <span className="w-6 text-center font-bold text-xs text-slate-900">{quantity}</span>
                      <button
                        onClick={() => updateQuantity(product.id, 1, selectedImei)}
                        className="w-7 h-7 flex items-center justify-center rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
                      >
                        <Plus size={13} />
                      </button>
                    </>
                  )}
                  {product.requiresImei && (
                    <span className="w-6 text-center font-bold text-xs text-slate-900">1</span>
                  )}
                  <button
                    onClick={() => removeFromCart(product.id, selectedImei)}
                    className="w-7 h-7 flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 ml-1"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}

            {cart.length === 0 && (
              <div className="flex flex-col items-center justify-center py-10 text-slate-400 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                <ShoppingCart size={32} className="mb-2 text-slate-300" />
                <p className="text-xs font-bold text-slate-500">Cart is empty</p>
                <p className="text-[11px] text-slate-400">Scan barcode or double-click any item to add</p>
              </div>
            )}
          </div>

          {/* Subtotal & Discount & Exchange Credit Row */}
          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-2 mb-4">
            <div className="flex items-center justify-between text-xs text-slate-600">
              <span>Subtotal</span>
              <span className="font-semibold">Rs. {subtotal.toLocaleString()}</span>
            </div>

            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="text-slate-600">Discount</span>
                {discount.value > 0 && (
                  <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                    {discount.type === 'percentage' ? `${discount.value}% OFF` : `Rs. ${discount.value.toLocaleString()} OFF`}
                  </span>
                )}
              </div>
              <button
                onClick={openDiscountModal}
                className="font-bold text-blue-600 hover:text-blue-700 hover:underline flex items-center gap-1 text-xs"
              >
                <Tag size={12} />
                {discount.value > 0 ? 'Edit Discount' : 'Apply Discount'}
              </button>
            </div>

            {discountAmount > 0 && (
              <div className="flex items-center justify-between text-xs text-emerald-600 font-semibold">
                <span>Discount Savings</span>
                <span>- Rs. {discountAmount.toLocaleString()}</span>
              </div>
            )}

            {/* Exchange Credit Display */}
            {exchangeCredit && (
              <div className="flex items-center justify-between text-xs text-rose-600 font-semibold bg-rose-50 p-2 rounded-xl border border-rose-200">
                <div className="flex items-center gap-1.5">
                  <Repeat size={13} />
                  <span>Exchange Credit ({exchangeCredit.returnedItem})</span>
                </div>
                <div className="flex items-center gap-2">
                  <span>- Rs. {exchangeCredit.amount.toLocaleString()}</span>
                  <button
                    onClick={() => setExchangeCredit(null)}
                    className="text-slate-400 hover:text-rose-700"
                    title="Remove Exchange Credit"
                  >
                    <X size={12} />
                  </button>
                </div>
              </div>
            )}

            <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-base font-extrabold text-slate-900">
              <span>Final Total</span>
              <span className="text-blue-600">Rs. {finalTotal.toLocaleString()}</span>
            </div>
          </div>

          {/* ── 2. KEYBOARD-DRIVEN CUSTOMER INFO FLOW [F4] ── */}
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <button
                type="button"
                onClick={() => {
                  setShowCustomerInfo((prev) => {
                    const next = !prev;
                    if (next) {
                      setTimeout(() => customerNameRef.current?.focus(), 60);
                    }
                    return next;
                  });
                }}
                className="flex items-center gap-2 text-xs font-bold text-slate-700 hover:text-blue-600 transition-colors"
              >
                <UserPlus size={15} className="text-blue-600" />
                <span>Customer Information</span>
                <kbd className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-300 text-[10px] font-mono text-slate-500 font-bold">
                  F4
                </kbd>
                <span className="text-[10px] text-slate-400">
                  {showCustomerInfo || paymentMethod === 'installment' ? '(Expanded)' : '(Optional)'}
                </span>
              </button>
              {customer.name && (
                <span className="text-[11px] font-bold text-emerald-600 truncate max-w-[140px]">
                  ✓ {customer.name}
                </span>
              )}
            </div>

            {(showCustomerInfo || paymentMethod === 'installment') && (
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3 animate-in fade-in duration-150">
                <div className="grid grid-cols-2 gap-2.5">
                  {/* 1. Customer Name */}
                  <div className="col-span-2">
                    <label className="text-[10px] font-bold text-slate-500 uppercase flex items-center justify-between">
                      <span>Customer Name {paymentMethod === 'installment' ? '*' : ''}</span>
                      <span className="text-[9px] text-slate-400">Press <kbd className="font-mono">Enter ↵</kbd> for Phone</span>
                    </label>
                    <input
                      ref={customerNameRef}
                      type="text"
                      placeholder="e.g. Kasun Kalhara"
                      value={customer.name}
                      onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          customerPhoneRef.current?.focus();
                        } else if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                          e.preventDefault();
                          handleCheckout();
                        }
                      }}
                      className="w-full px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 bg-white outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-200 transition-all"
                    />
                  </div>

                  {/* 2. Phone */}
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase flex items-center justify-between">
                      <span>Phone {paymentMethod === 'installment' ? '*' : ''}</span>
                      <span className="text-[9px] text-slate-400"><kbd className="font-mono">Enter ↵</kbd></span>
                    </label>
                    <input
                      ref={customerPhoneRef}
                      type="text"
                      placeholder="0771234567"
                      value={customer.phone}
                      onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          customerNicRef.current?.focus();
                        } else if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                          e.preventDefault();
                          handleCheckout();
                        }
                      }}
                      className="w-full px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 bg-white outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-200 transition-all"
                    />
                  </div>

                  {/* 3. NIC */}
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase flex items-center justify-between">
                      <span>NIC Number {paymentMethod === 'installment' ? '*' : ''}</span>
                      <span className="text-[9px] text-slate-400"><kbd className="font-mono">Enter ↵</kbd></span>
                    </label>
                    <input
                      ref={customerNicRef}
                      type="text"
                      placeholder="19928374928V"
                      value={customer.nic}
                      onChange={(e) => setCustomer({ ...customer, nic: e.target.value })}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          customerAddressRef.current?.focus();
                        } else if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                          e.preventDefault();
                          handleCheckout();
                        }
                      }}
                      className="w-full px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 bg-white outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-200 transition-all"
                    />
                  </div>

                  {/* 4. Address (Pressing Enter here or Ctrl+Enter executes checkout) */}
                  <div className="col-span-2">
                    <label className="text-[10px] font-bold text-slate-500 uppercase flex items-center justify-between">
                      <span>Delivery Address</span>
                      <span className="text-[9px] text-emerald-600 font-bold">Press <kbd className="font-mono">Enter ↵</kbd> to Checkout</span>
                    </label>
                    <input
                      ref={customerAddressRef}
                      type="text"
                      placeholder="Colombo 03 / Kandy..."
                      value={customer.address}
                      onChange={(e) => setCustomer({ ...customer, address: e.target.value })}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || ((e.ctrlKey || e.metaKey) && e.key === 'Enter')) {
                          e.preventDefault();
                          handleCheckout();
                        }
                      }}
                      className="w-full px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 bg-white outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-200 transition-all"
                    />
                  </div>
                </div>

                <p className="text-[10px] text-slate-400 flex items-center gap-1">
                  <Keyboard size={12} className="text-slate-400 shrink-0" />
                  <span>Navigate with <kbd className="px-1 rounded bg-slate-200 text-slate-700">Tab ⇥</kbd> or <kbd className="px-1 rounded bg-slate-200 text-slate-700">Enter ↵</kbd>. Fast checkout anytime with <kbd className="px-1 rounded bg-emerald-100 text-emerald-800 font-bold">Ctrl+Enter</kbd>.</span>
                </p>
              </div>
            )}
          </div>

          {/* ── 3. PAYMENT METHOD SELECTION ── */}
          <div className="mb-4">
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">
              Payment Method
            </label>
            <div className="grid grid-cols-5 gap-1.5">
              {[
                { id: 'cash', label: 'Cash', icon: Banknote },
                { id: 'card', label: 'Card', icon: CreditCard },
                { id: 'installment', label: 'Installment', icon: Calendar },
                { id: 'bank', label: 'Bank', icon: Building2 },
                { id: 'koko_cheque', label: 'Koko/Cheque', icon: FileText },
              ].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setPaymentMethod(id as PaymentMethod)}
                  className={`flex flex-col items-center justify-center gap-1 py-2.5 px-1 rounded-xl border text-[11px] font-bold transition-all duration-150
                    ${paymentMethod === id
                      ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-200'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-blue-300 hover:bg-white'
                    }`}
                >
                  <Icon size={16} />
                  <span className="truncate w-full text-center">{label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* ── Dynamic Input according to Payment Method ── */}

          {/* 1. CASH PAYMENT MODE (Fast Billing with Enter key trigger) */}
          {paymentMethod === 'cash' && (
            <div className="bg-blue-50/70 border border-blue-100 rounded-2xl p-4 mb-4">
              <div className="flex items-center justify-between mb-2">
                <label htmlFor="amount-tendered-input" className="text-xs font-bold text-blue-900 uppercase tracking-wider">
                  Amount Tendered (Cash)
                </label>
                <span className="text-[10px] text-blue-600 font-medium">Press <kbd className="px-1.5 py-0.5 rounded bg-blue-100 font-mono text-[10px] border border-blue-200">Enter ↵</kbd> to Checkout</span>
              </div>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-bold text-slate-500 text-sm">Rs.</span>
                <input
                  ref={amountTenderedRef}
                  id="amount-tendered-input"
                  type="number"
                  placeholder="0.00"
                  value={amountTenderedStr}
                  onChange={(e) => setAmountTenderedStr(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || ((e.ctrlKey || e.metaKey) && e.key === 'Enter')) {
                      e.preventDefault();
                      handleCheckout();
                    }
                  }}
                  className="w-full pl-12 pr-4 py-2.5 rounded-xl border border-blue-200 bg-white font-extrabold text-slate-900 text-base outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                />
              </div>

              {/* Quick Cash Buttons */}
              <div className="flex gap-2 mt-2">
                {[1000, 5000, 10000, finalTotal].map((amt, idx) => (
                  <button
                    key={idx}
                    onClick={() => setAmountTenderedStr(amt.toString())}
                    className="flex-1 py-1 px-2 rounded-lg bg-white border border-blue-200 text-blue-700 font-bold text-[10px] hover:bg-blue-100 transition-colors"
                  >
                    {amt === finalTotal ? 'Exact' : `+${amt.toLocaleString()}`}
                  </button>
                ))}
              </div>

              {amountTenderedNum > 0 && (
                <div className="mt-3 pt-2 border-t border-blue-100 flex items-center justify-between text-xs">
                  <span className="text-slate-600 font-medium">Change to Return:</span>
                  <span className={`font-extrabold text-base ${amountTenderedNum >= finalTotal ? 'text-emerald-600' : 'text-rose-600'}`}>
                    Rs. {cashChange.toLocaleString()}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* 2. HIRE PURCHASE / INSTALLMENT PAYMENT MODE */}
          {paymentMethod === 'installment' && (
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 mb-4 space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-900 border-b border-slate-200 pb-2">
                <ShieldCheck size={16} className="text-blue-600" />
                <span>Hire Purchase Agreement Terms</span>
              </div>

              {/* Installment Duration Dropdown (Including 0 Months) */}
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase">No. of Installments</label>
                <select
                  value={installment.months}
                  onChange={(e) => setInstallment({ ...installment, months: parseInt(e.target.value) })}
                  className="w-full px-3 py-2 text-xs font-bold rounded-xl border border-slate-200 bg-white outline-none focus:border-blue-500 cursor-pointer"
                >
                  <option value={0}>0 Months (0% Interest / Full Cash Payment)</option>
                  <option value={3}>3 Months</option>
                  <option value={6}>6 Months</option>
                  <option value={9}>9 Months</option>
                  <option value={12}>12 Months</option>
                  <option value={18}>18 Months</option>
                  <option value={24}>24 Months</option>
                </select>
              </div>

              {/* Down Payment & Interest Inputs with Leading Zero Sanitization */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Down Payment (Rs.)</label>
                  <input
                    type="number"
                    value={downPaymentStr}
                    onChange={(e) => {
                      const sanitized = e.target.value.replace(/^0+(?=\d)/, '');
                      setDownPaymentStr(sanitized);
                    }}
                    className="w-full px-3 py-1.5 text-xs font-bold rounded-xl border border-slate-200 bg-white outline-none focus:border-blue-500 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Interest Rate (%)</label>
                  <input
                    type="number"
                    value={interestRateStr}
                    onChange={(e) => {
                      const sanitized = e.target.value.replace(/^0+(?=\d)/, '');
                      setInterestRateStr(sanitized);
                    }}
                    className="w-full px-3 py-1.5 text-xs font-bold rounded-xl border border-slate-200 bg-white outline-none focus:border-blue-500 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                </div>
              </div>

              {/* Dynamic Live Calculations */}
              <div className="bg-white rounded-xl p-3 border border-slate-200 text-xs space-y-1 font-medium text-slate-700">
                <div className="flex justify-between">
                  <span>Remaining Balance:</span>
                  <span className="font-bold">Rs. {hpRemainingBalance.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Interest ({hpInterestRate}%):</span>
                  <span className="font-bold text-amber-600">+ Rs. {hpInterestAmount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Total Credit Payable:</span>
                  <span className="font-extrabold text-slate-900">Rs. {hpTotalPayable.toLocaleString()}</span>
                </div>
                <div className="pt-1.5 border-t border-slate-100 flex justify-between items-center text-sm font-extrabold text-blue-600">
                  <span>Monthly Installment:</span>
                  <span>
                    {hpMonths > 0 ? `Rs. ${hpMonthlyAmount.toLocaleString()} / mo` : 'Rs. 0'}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Other Payment Methods Info */}
          {(paymentMethod === 'card' || paymentMethod === 'bank' || paymentMethod === 'koko_cheque') && (
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 mb-4 text-xs text-slate-600 space-y-2">
              <p className="font-bold text-slate-900 uppercase">
                {paymentMethod === 'card' && '💳 POS Card Terminal Swipe'}
                {paymentMethod === 'bank' && '🏦 Direct Bank Transfer / Online Wire'}
                {paymentMethod === 'koko_cheque' && '📄 Koko Pay Later / Post-dated Cheque'}
              </p>
              <p>Verify payment approval on gateway terminal before confirming transaction.</p>
            </div>
          )}

          {/* ── Process Sale Button ── */}
          <button
            onClick={handleCheckout}
            disabled={cart.length === 0}
            className="w-full py-4 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white font-extrabold text-base rounded-2xl shadow-lg shadow-blue-200 hover:shadow-blue-300 transition-all duration-200 flex items-center justify-center gap-2 active:scale-[0.99]"
          >
            <span>Process Sale &amp; Print Bill</span>
            <kbd className="hidden sm:inline-block px-2 py-0.5 rounded bg-blue-700 text-xs font-mono font-bold">
              Ctrl+Enter ↵
            </kbd>
          </button>
        </div>
      </div>

      {/* ── QUICK IMEI SELECTION / SCAN MODAL ── */}
      {imeiModalProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-sm p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl border border-slate-100 shadow-2xl w-full max-w-md p-6 relative">
            <button
              onClick={() => setImeiModalProduct(null)}
              className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500"
            >
              <X size={16} />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-11 h-11 flex items-center justify-center rounded-2xl bg-purple-50 text-purple-600">
                <ScanLine size={24} />
              </div>
              <div>
                <h3 className="font-extrabold text-slate-900 text-base">Select or Scan IMEI</h3>
                <p className="text-xs text-slate-500 truncate max-w-[240px]">{imeiModalProduct.name}</p>
              </div>
            </div>

            {/* Scan or Type Input */}
            <div className="mb-4">
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                Scan 15-digit IMEI Barcode
              </label>
              <div className="relative">
                <Hash size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  ref={imeiInputRef}
                  type="text"
                  placeholder="Scan or type IMEI [Enter]..."
                  value={typedImei}
                  onChange={(e) => setTypedImei(e.target.value.replace(/\D/g, '').slice(0, 15))}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && typedImei.trim().length >= 10) {
                      e.preventDefault();
                      addItemToCart(imeiModalProduct, typedImei.trim());
                      showToast('success', 'IMEI Assigned', `${imeiModalProduct.name} (IMEI: ${typedImei.trim()}) added.`);
                      setImeiModalProduct(null);
                      setTimeout(() => barcodeInputRef.current?.focus(), 50);
                    }
                  }}
                  className="w-full pl-10 pr-4 py-3 rounded-2xl border border-slate-300 font-mono font-bold text-sm text-slate-900 outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all"
                />
              </div>
            </div>

            {/* Available IMEIs in stock */}
            {imeiModalProduct.availableImeis && imeiModalProduct.availableImeis.length > 0 && (
              <div className="mb-5">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                  In-Stock Device Units ({imeiModalProduct.availableImeis.length})
                </p>
                <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
                  {imeiModalProduct.availableImeis.map((imei) => {
                    const isAlreadyInCart = cart.some((i) => i.selectedImei === imei);
                    return (
                      <button
                        key={imei}
                        disabled={isAlreadyInCart}
                        onClick={() => {
                          addItemToCart(imeiModalProduct, imei);
                          showToast('success', 'IMEI Selected', `${imeiModalProduct.name} (IMEI: ${imei}) added.`);
                          setImeiModalProduct(null);
                          setTimeout(() => barcodeInputRef.current?.focus(), 50);
                        }}
                        className={`w-full flex items-center justify-between p-2.5 rounded-xl border text-xs font-mono transition-all
                          ${
                            isAlreadyInCart
                              ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                              : 'bg-slate-50 border-slate-200 hover:border-purple-500 hover:bg-purple-50/50 text-slate-800 font-bold'
                          }`}
                      >
                        <div className="flex items-center gap-2">
                          <Hash size={13} className="text-purple-600 shrink-0" />
                          <span>{imei}</span>
                        </div>
                        {isAlreadyInCart ? (
                          <span className="text-[10px] text-slate-400 font-sans">In Cart</span>
                        ) : (
                          <span className="text-[10px] text-purple-600 font-sans font-bold flex items-center gap-0.5">
                            Pick <ChevronRight size={12} />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setImeiModalProduct(null)}
                className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-2xl transition-colors"
              >
                Cancel (Esc)
              </button>
              {typedImei.trim().length >= 10 && (
                <button
                  type="button"
                  onClick={() => {
                    addItemToCart(imeiModalProduct, typedImei.trim());
                    showToast('success', 'IMEI Assigned', `${imeiModalProduct.name} (IMEI: ${typedImei.trim()}) added.`);
                    setImeiModalProduct(null);
                    setTimeout(() => barcodeInputRef.current?.focus(), 50);
                  }}
                  className="flex-1 py-3 bg-purple-600 hover:bg-purple-700 text-white font-extrabold text-xs rounded-2xl shadow-md transition-colors"
                >
                  Confirm Scanned IMEI
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── APPLY DISCOUNT MODAL ── */}
      {showDiscountModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl border border-slate-100 shadow-2xl w-full max-w-md p-6 relative animate-in fade-in zoom-in duration-200">
            <button
              onClick={() => setShowDiscountModal(false)}
              className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500"
            >
              <X size={16} />
            </button>

            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Tag size={20} />
              </div>
              <div>
                <h3 className="font-extrabold text-slate-900 text-lg">Apply Cart Discount</h3>
                <p className="text-xs text-slate-500">Configure percentage or fixed amount reduction</p>
              </div>
            </div>

            {/* Discount Type Toggle */}
            <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-2xl mb-5">
              <button
                onClick={() => setDiscountTypeInput('percentage')}
                className={`py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5
                  ${discountTypeInput === 'percentage'
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                  }`}
              >
                <Percent size={14} />
                Percentage (%)
              </button>
              <button
                onClick={() => setDiscountTypeInput('fixed')}
                className={`py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5
                  ${discountTypeInput === 'fixed'
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                  }`}
              >
                <DollarSign size={14} />
                Fixed Amount (Rs.)
              </button>
            </div>

            {/* Input Field */}
            <div className="mb-5">
              <label htmlFor={discountInputId} className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">
                {discountTypeInput === 'percentage' ? 'Discount Percentage (%)' : 'Discount Fixed Value (Rs.)'}
              </label>
              <div className="relative">
                <input
                  id={discountInputId}
                  type="number"
                  autoFocus
                  placeholder="0"
                  value={discountInputStr}
                  onChange={(e) => {
                    const sanitized = e.target.value.replace(/^0+(?=\d)/, '');
                    setDiscountInputStr(sanitized);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      applyDiscountModal();
                    }
                  }}
                  className="w-full px-4 py-3 rounded-2xl border border-slate-300 font-extrabold text-lg text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 font-bold text-slate-400 text-sm">
                  {discountTypeInput === 'percentage' ? '%' : 'Rs.'}
                </span>
              </div>
            </div>

            {/* Live Preview */}
            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 mb-6 space-y-1 text-xs">
              <div className="flex justify-between text-slate-500">
                <span>Original Subtotal:</span>
                <span className="font-semibold text-slate-700">Rs. {subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-emerald-600 font-semibold">
                <span>Discount Deduction:</span>
                <span>
                  - Rs.{' '}
                  {(discountTypeInput === 'percentage'
                    ? Math.round((subtotal * sanitizeNumberInput(discountInputStr)) / 100)
                    : Math.min(subtotal, sanitizeNumberInput(discountInputStr))
                  ).toLocaleString()}
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              {discount.value > 0 && (
                <button
                  onClick={removeDiscount}
                  className="px-4 py-3 bg-rose-50 text-rose-600 font-bold text-sm rounded-2xl hover:bg-rose-100 transition-colors"
                >
                  Remove
                </button>
              )}
              <button
                onClick={applyDiscountModal}
                className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm rounded-2xl shadow-md transition-colors"
              >
                Apply Discount
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── STEP 2: DAILY CASH BALANCE DRAWER MODAL ── */}
      {showBalanceModal && (
        <DailyCashBalanceModal
          salesList={shiftSales}
          onClose={() => setShowBalanceModal(false)}
        />
      )}

      {/* ── STEP 3: CUSTOMER RETURN / EXCHANGE MODAL ── */}
      {showReturnModal && (
        <CustomerReturnModal
          onClose={() => setShowReturnModal(false)}
          onApplyExchangeCredit={handleApplyExchangeCredit}
          showToast={showToast}
        />
      )}

      {/* ── STEP 4: QUICK HP INSTALLMENT COLLECTION MODAL ── */}
      {showInstallmentCollectModal && (
        <InstallmentCollectionModal
          onClose={() => setShowInstallmentCollectModal(false)}
          onPaymentCollected={handleInstallmentPaymentCollected}
          showToast={showToast}
        />
      )}

      {/* ── COMPLETED SALE / RECEIPT MODAL ── */}
      {completedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl border border-slate-100 shadow-2xl w-full max-w-lg p-6 relative animate-in fade-in zoom-in duration-200 my-8">
            {/* Header */}
            <div className="text-center pb-5 border-b border-dashed border-slate-200">
              <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-2 shadow-inner">
                <CheckCircle2 size={28} />
              </div>
              <h3 className="font-extrabold text-slate-900 text-xl">Mobixa Receipt</h3>
              <p className="text-xs text-slate-500 font-mono">Invoice #{completedOrder.orderId}</p>
              <p className="text-[11px] text-slate-400">{completedOrder.date}</p>
            </div>

            {/* Items */}
            <div className="py-4 border-b border-dashed border-slate-200 space-y-2">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Itemized Products</p>
              {completedOrder.cart.map((item: CartItem, idx: number) => (
                <div key={item.product.id + (item.selectedImei ?? idx)} className="text-xs space-y-0.5">
                  <div className="flex justify-between">
                    <span className="font-semibold text-slate-800">
                      {item.product.name} × {item.quantity}
                    </span>
                    <span className="font-bold text-slate-900">
                      Rs. {(item.product.price * item.quantity).toLocaleString()}
                    </span>
                  </div>
                  {item.selectedImei && (
                    <p className="font-mono text-[10px] text-purple-600">IMEI: {item.selectedImei}</p>
                  )}
                </div>
              ))}
            </div>

            {/* Payment Summary */}
            <div className="py-4 border-b border-dashed border-slate-200 space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-500">
                <span>Subtotal</span>
                <span>Rs. {completedOrder.subtotal.toLocaleString()}</span>
              </div>
              {completedOrder.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-600 font-semibold">
                  <span>Discount Savings</span>
                  <span>- Rs. {completedOrder.discountAmount.toLocaleString()}</span>
                </div>
              )}
              {completedOrder.exchangeCreditAmount && completedOrder.exchangeCreditAmount > 0 && (
                <div className="flex justify-between text-rose-600 font-semibold">
                  <span>Exchange Credit Deduction</span>
                  <span>- Rs. {completedOrder.exchangeCreditAmount.toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between text-sm font-extrabold text-slate-900 pt-1">
                <span>Total Paid / Billed</span>
                <span className="text-blue-600">Rs. {completedOrder.finalTotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-slate-600 pt-1">
                <span>Payment Method</span>
                <span className="font-bold uppercase text-blue-600">{completedOrder.paymentMethod}</span>
              </div>

              {completedOrder.customer.name && (
                <div className="flex justify-between text-slate-600 pt-1">
                  <span>Customer</span>
                  <span className="font-semibold">{completedOrder.customer.name} ({completedOrder.customer.phone || 'No Phone'})</span>
                </div>
              )}

              {completedOrder.paymentMethod === 'cash' && (
                <>
                  <div className="flex justify-between text-slate-600">
                    <span>Cash Tendered</span>
                    <span>Rs. {completedOrder.amountTendered.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between font-bold text-emerald-600">
                    <span>Change Returned</span>
                    <span>Rs. {completedOrder.cashChange.toLocaleString()}</span>
                  </div>
                </>
              )}

              {completedOrder.installment && (
                <div className="mt-3 bg-blue-50 rounded-2xl p-3 border border-blue-100 space-y-1 text-[11px] text-blue-900">
                  <p className="font-bold uppercase text-blue-800">Hire Purchase Terms Summary</p>
                  <p>Customer: {completedOrder.customer.name} (NIC: {completedOrder.customer.nic})</p>
                  <p>Down Payment Paid: Rs. {completedOrder.installment.downPayment.toLocaleString()}</p>
                  <p>Duration: {completedOrder.installment.months} Months @ {completedOrder.installment.interestRate}% Interest</p>
                  <p className="font-extrabold text-blue-700 text-xs">
                    Monthly Installment: Rs. {completedOrder.installment.monthlyAmount.toLocaleString()} / mo
                  </p>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="pt-5 flex gap-3">
              <button
                onClick={() => window.print()}
                className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm rounded-2xl flex items-center justify-center gap-2 transition-colors"
              >
                <Printer size={16} />
                Print Bill
              </button>
              <button
                onClick={resetPos}
                className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm rounded-2xl shadow-md transition-colors"
              >
                New Sale (F2)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── MODERN FLOATING TOAST NOTIFICATION ── */}
      {toast && (
        <div className="fixed top-6 right-6 z-[100] max-w-sm w-full animate-in slide-in-from-top-4 duration-300 pointer-events-auto">
          <div
            className={`p-4 rounded-2xl shadow-2xl border flex items-start gap-3 backdrop-blur-md transition-all ${
              toast.type === 'error'
                ? 'bg-slate-900/95 border-rose-500/80 text-white shadow-rose-900/30'
                : toast.type === 'success'
                ? 'bg-slate-900/95 border-emerald-500/80 text-white shadow-emerald-900/30'
                : 'bg-slate-900/95 border-blue-500/80 text-white shadow-blue-900/30'
            }`}
          >
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                toast.type === 'error'
                  ? 'bg-rose-500/20 text-rose-400'
                  : toast.type === 'success'
                  ? 'bg-emerald-500/20 text-emerald-400'
                  : 'bg-blue-500/20 text-blue-400'
              }`}
            >
              {toast.type === 'error' && <AlertTriangle size={18} />}
              {toast.type === 'success' && <CheckCircle2 size={18} />}
              {toast.type === 'info' && <Info size={18} />}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-extrabold text-sm leading-tight text-white">{toast.title}</p>
              <p className="text-xs text-slate-300 mt-1 leading-snug">{toast.message}</p>
            </div>
            <button
              onClick={() => setToast(null)}
              className="text-slate-400 hover:text-white transition-colors p-1 rounded-lg hover:bg-white/10"
            >
              <X size={15} />
            </button>
          </div>
        </div>
      )}

      {/* ── SWITCH CASHIER MODAL ── */}
      {showSwitchCashier && (
        <SwitchCashierModal
          currentCashier={activeCashier}
          onSwitch={(profile) => {
            setActiveCashier(profile);
            showToast('success', `Cashier Switched`, `Now active: ${profile.name} (${profile.role})`);
          }}
          onClose={() => setShowSwitchCashier(false)}
        />
      )}
    </div>
  );
}
