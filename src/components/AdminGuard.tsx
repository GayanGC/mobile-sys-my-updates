'use client';

import { ReactNode, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, UserRole } from '@/context/AuthContext';
import { Shield } from 'lucide-react';
import StaffLoginModal from './StaffLoginModal';

interface AdminGuardProps {
  children: ReactNode;
  allowedRoles?: UserRole[];
}

export default function AdminGuard({ children, allowedRoles = ['admin', 'manager', 'cashier'] }: AdminGuardProps) {
  const { user, isStaff, showLoginModal, setShowLoginModal } = useAuth();
  const router = useRouter();

  const hasAccess = isStaff && user && allowedRoles.includes(user.role);

  // If not staff at all and not already showing modal, show the login prompt
  useEffect(() => {
    if (!isStaff) {
      setShowLoginModal(true);
    }
  }, [isStaff, setShowLoginModal]);

  if (hasAccess) {
    return <>{children}</>;
  }

  return (
    <>
      {/* Blurred placeholder */}
      <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-center gap-6 text-center px-4">
        <div className="w-20 h-20 bg-blue-600 rounded-3xl flex items-center justify-center shadow-xl shadow-blue-200">
          <Shield size={40} className="text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 mb-2">Staff Access Required</h1>
          <p className="text-slate-500 text-sm max-w-sm">
            This section is restricted to Mobixa staff. Please sign in with your Cashier or Admin PIN.
          </p>
        </div>
        <button
          onClick={() => setShowLoginModal(true)}
          className="px-8 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm rounded-2xl shadow-md shadow-blue-200 transition-all"
        >
          Staff Login
        </button>
        <button onClick={() => router.push('/')} className="text-sm text-slate-400 hover:text-blue-600">
          ← Return to Storefront
        </button>
      </div>

      {showLoginModal && (
        <StaffLoginModal onClose={() => setShowLoginModal(false)} />
      )}
    </>
  );
}
