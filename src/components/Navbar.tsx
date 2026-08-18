'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Search,
  ShoppingCart,
  Zap,
  Menu,
  X,
  ChevronDown,
  Monitor,
  Users,
  Banknote,
  CreditCard,
  Package,
  LogOut,
  Shield,
  Smartphone,
  ShoppingBag,
  Scale,
} from 'lucide-react';
import AuthModal from './AuthModal';
import StaffLoginModal from './StaffLoginModal';
import { useAuth } from '@/context/AuthContext';

type AuthMode = 'signin' | 'register' | null;

const publicNavLinks = [
  { label: 'HOME',   href: '/' },
  { label: 'SHOP',   href: '/shop' },
  { label: 'DEALS',  href: '/deals' },
  { label: 'STORES', href: '/stores' },
];

const adminMenuItems = [
  { label: 'POS Terminal',          href: '/pos',                  icon: Monitor     },
  { label: 'Balance Report',        href: '/admin/reports',        icon: Scale       },
  { label: 'Orders & Billing',      href: '/admin/orders',         icon: ShoppingBag },
  { label: 'HP Installments',       href: '/admin/installments',   icon: CreditCard  },
  { label: 'Reloads & Payments',    href: '/admin/reloads',        icon: Banknote    },
  { label: 'Product Inventory',     href: '/admin/products',       icon: Package     },
  { label: 'IMEI / Phones',         href: '/admin/phones',         icon: Smartphone  },
];

export default function Navbar() {
  const pathname = usePathname();
  const { user, isStaff, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cartCount] = useState(3);
  const [searchFocused, setSearchFocused] = useState(false);
  const [authModal, setAuthModal] = useState<AuthMode>(null);
  const [showStaffLogin, setShowStaffLogin] = useState(false);
  const [adminMenuOpen, setAdminMenuOpen] = useState(false);
  const adminMenuRef = useRef<HTMLDivElement>(null);

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  // Close admin dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (adminMenuRef.current && !adminMenuRef.current.contains(e.target as Node)) {
        setAdminMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const roleColor: Record<string, string> = {
    admin: 'bg-purple-600',
    manager: 'bg-amber-500',
    cashier: 'bg-blue-600',
  };

  return (
    <>
      <header className="sticky top-0 z-50 w-full bg-white border-b border-slate-100 shadow-sm">
        <div className="w-full px-6 sm:px-10 md:px-16 lg:px-24 xl:px-32">
          <div className="flex items-center justify-between h-16">

            {/* ── Logo ── */}
            <Link href="/" className="flex items-center gap-2 shrink-0 group">
              <div className="relative w-9 h-9 flex items-center justify-center bg-blue-600 rounded-xl shadow-md group-hover:shadow-blue-300 transition-shadow duration-300">
                <Zap size={20} className="text-white" fill="white" />
                <div className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-cyan-400 rounded-full border-2 border-white" />
              </div>
              <span className="text-xl font-extrabold tracking-tight text-[#0F172A] group-hover:text-blue-600 transition-colors duration-200">
                Mobixa
              </span>
            </Link>

            {/* ── Desktop Nav Links (Public only) ── */}
            <nav className="hidden lg:flex items-center gap-1">
              {publicNavLinks.map((link) => {
                const active = isActive(link.href);
                return (
                  <Link
                    key={link.label}
                    href={link.href}
                    className={`relative px-4 py-2 text-sm font-semibold tracking-widest transition-colors duration-200 rounded-lg
                      ${active
                        ? 'text-blue-600'
                        : 'text-slate-600 hover:text-blue-600 hover:bg-blue-50'
                      }`}
                  >
                    {link.label}
                    {active && (
                      <span className="absolute bottom-0 left-4 right-4 h-0.5 bg-blue-600 rounded-full" />
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* ── Right Controls ── */}
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Search */}
              <div
                className={`hidden sm:flex items-center gap-2 px-3 py-2 rounded-full border transition-all duration-200 bg-slate-50
                  ${searchFocused
                    ? 'border-blue-400 shadow-sm shadow-blue-100 bg-white w-52'
                    : 'border-slate-200 w-40 hover:border-blue-300'
                  }`}
              >
                <Search size={15} className="text-slate-400 shrink-0" />
                <input
                  type="text"
                  placeholder="Search products..."
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setSearchFocused(false)}
                  className="flex-1 bg-transparent text-sm text-slate-700 placeholder-slate-400 outline-none min-w-0"
                />
              </div>

              {/* Cart */}
              <button
                id="cart-btn"
                aria-label="Shopping cart"
                className="relative p-2 rounded-full hover:bg-blue-50 transition-colors duration-200 group"
              >
                <ShoppingCart size={22} className="text-slate-700 group-hover:text-blue-600 transition-colors duration-200" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center bg-blue-600 text-white text-[10px] font-bold rounded-full shadow">
                    {cartCount}
                  </span>
                )}
              </button>

              {/* ── STAFF: Admin Dropdown Avatar ── */}
              {isStaff && user ? (
                <div className="relative" ref={adminMenuRef}>
                  <button
                    onClick={() => setAdminMenuOpen(v => !v)}
                    className="flex items-center gap-2 px-3 py-2 rounded-full bg-slate-900 hover:bg-slate-700 text-white transition-colors duration-200"
                  >
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-extrabold text-white ${roleColor[user.role] ?? 'bg-slate-600'}`}>
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                    <span className="hidden sm:block text-xs font-bold max-w-24 truncate">{user.name}</span>
                    <ChevronDown size={14} className={`transition-transform duration-200 ${adminMenuOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {/* Dropdown */}
                  {adminMenuOpen && (
                    <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                      {/* Role badge */}
                      <div className="px-4 py-3 bg-slate-50 border-b border-slate-100">
                        <p className="text-xs text-slate-500">Signed in as</p>
                        <p className="font-extrabold text-slate-900 text-sm">{user.name}</p>
                        <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold text-white uppercase tracking-wider ${roleColor[user.role] ?? 'bg-slate-500'}`}>
                          {user.role}
                        </span>
                      </div>

                      {/* Admin links */}
                      <div className="p-2">
                        {adminMenuItems.map(({ label, href, icon: Icon }) => (
                          <Link
                            key={href}
                            href={href}
                            onClick={() => setAdminMenuOpen(false)}
                            className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-blue-50 hover:text-blue-600 text-sm font-semibold text-slate-700 transition-colors"
                          >
                            <Icon size={16} className="text-slate-400" />
                            {label}
                          </Link>
                        ))}
                      </div>

                      {/* Logout */}
                      <div className="p-2 border-t border-slate-100">
                        <button
                          onClick={() => { logout(); setAdminMenuOpen(false); }}
                          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-rose-50 hover:text-rose-600 text-sm font-semibold text-slate-600 transition-colors"
                        >
                          <LogOut size={16} className="text-slate-400" />
                          Sign Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  {/* Customer: Sign In / Register */}
                  <button
                    id="signin-link"
                    onClick={() => setAuthModal('signin')}
                    className="hidden sm:inline-block text-sm font-semibold text-slate-700 hover:text-blue-600 transition-colors duration-200 px-1"
                  >
                    Sign In
                  </button>
                  <button
                    id="register-btn"
                    onClick={() => setAuthModal('register')}
                    className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 bg-[#0F172A] hover:bg-blue-600 text-white text-sm font-semibold rounded-full transition-all duration-200 shadow-sm hover:shadow-md hover:shadow-blue-200"
                  >
                    Register
                  </button>

                  {/* Staff Login shortcut */}
                  <button
                    onClick={() => setShowStaffLogin(true)}
                    title="Staff / Admin Login"
                    className="hidden sm:flex p-2 rounded-full hover:bg-slate-100 text-slate-400 hover:text-blue-600 transition-colors duration-200"
                  >
                    <Shield size={18} />
                  </button>
                </>
              )}

              {/* Mobile hamburger */}
              <button
                id="mobile-menu-btn"
                aria-label="Toggle menu"
                onClick={() => setMobileOpen((o) => !o)}
                className="lg:hidden p-2 rounded-full hover:bg-slate-100 transition-colors duration-200"
              >
                {mobileOpen ? <X size={22} /> : <Menu size={22} />}
              </button>
            </div>
          </div>
        </div>

        {/* ── Mobile Drawer ── */}
        {mobileOpen && (
          <div className="lg:hidden bg-white border-t border-slate-100 px-4 pb-5 pt-3 shadow-xl">
            <div className="flex items-center gap-2 px-3 py-2 mb-4 rounded-full border border-slate-200 bg-slate-50">
              <Search size={15} className="text-slate-400 shrink-0" />
              <input
                type="text"
                placeholder="Search products..."
                className="flex-1 bg-transparent text-sm text-slate-700 placeholder-slate-400 outline-none"
              />
            </div>

            <nav className="flex flex-col gap-1 mb-4">
              {publicNavLinks.map((link) => {
                const active = isActive(link.href);
                return (
                  <Link
                    key={link.label}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className={`px-4 py-3 text-sm font-semibold rounded-xl transition-colors duration-200
                      ${active
                        ? 'text-blue-600 bg-blue-50'
                        : 'text-slate-700 hover:bg-slate-50 hover:text-blue-600'
                      }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            {isStaff && user ? (
              <div className="flex flex-col gap-1 pt-3 border-t border-slate-100">
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-4 mb-1">Admin Menu</p>
                {adminMenuItems.map(({ label, href, icon: Icon }) => (
                  <Link key={href} href={href} onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-blue-50 hover:text-blue-600 rounded-xl"
                  >
                    <Icon size={16} /> {label}
                  </Link>
                ))}
                <button onClick={() => { logout(); setMobileOpen(false); }}
                  className="flex items-center gap-3 px-4 py-3 text-sm font-semibold text-rose-500 hover:bg-rose-50 rounded-xl"
                >
                  <LogOut size={16} /> Sign Out
                </button>
              </div>
            ) : (
              <div className="flex gap-3 pt-3 border-t border-slate-100">
                <button
                  onClick={() => { setMobileOpen(false); setAuthModal('signin'); }}
                  className="flex-1 text-center py-2.5 text-sm font-semibold text-slate-700 hover:text-blue-600 border border-slate-200 rounded-full transition-colors duration-200"
                >
                  Sign In
                </button>
                <button
                  onClick={() => { setMobileOpen(false); setShowStaffLogin(true); }}
                  className="flex-1 text-center py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-full transition-colors duration-200"
                >
                  Staff Login
                </button>
              </div>
            )}
          </div>
        )}
      </header>

      {/* Auth Modal */}
      {authModal && (
        <AuthModal
          initialMode={authModal}
          onClose={() => setAuthModal(null)}
        />
      )}

      {/* Staff Login Modal */}
      {showStaffLogin && (
        <StaffLoginModal onClose={() => setShowStaffLogin(false)} />
      )}
    </>
  );
}
