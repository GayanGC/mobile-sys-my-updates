'use client';

import { useState, useEffect } from 'react';
import { X, Lock, Shield, AlertTriangle, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

interface StaffLoginModalProps {
  onClose: () => void;
  redirectTo?: string;
}

export default function StaffLoginModal({ onClose }: StaffLoginModalProps) {
  const { login } = useAuth();
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [showPin, setShowPin] = useState(false);

  const handleLogin = () => {
    if (pin.length < 4) {
      setError('PIN must be at least 4 digits.');
      return;
    }
    const ok = login(pin);
    if (ok) {
      onClose();
    } else {
      setError('Invalid PIN. Please try again.');
      setPin('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleLogin();
  };

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-900/70 backdrop-blur-sm p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm p-8 relative animate-in fade-in zoom-in duration-200">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 transition-colors"
        >
          <X size={16} />
        </button>

        {/* Icon */}
        <div className="flex justify-center mb-5">
          <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-200">
            <Shield size={32} className="text-white" />
          </div>
        </div>

        <h2 className="text-2xl font-extrabold text-slate-900 text-center mb-1">Staff Access</h2>
        <p className="text-sm text-slate-500 text-center mb-6">Enter your cashier or admin PIN to continue.</p>

        {/* PIN input */}
        <div className="relative mb-4">
          <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type={showPin ? 'text' : 'password'}
            inputMode="numeric"
            placeholder="••••"
            value={pin}
            onChange={(e) => { setPin(e.target.value.replace(/\D/g, '').slice(0, 8)); setError(''); }}
            onKeyDown={handleKeyDown}
            autoFocus
            className="w-full pl-10 pr-10 py-3.5 rounded-2xl border border-slate-200 bg-slate-50 text-center text-2xl tracking-[0.5em] font-bold text-slate-900 outline-none focus:border-blue-500 focus:bg-white transition-all"
          />
          <button
            onClick={() => setShowPin(v => !v)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
          >
            {showPin ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>

        {error && (
          <div className="flex items-center gap-2 text-rose-600 bg-rose-50 border border-rose-100 rounded-xl px-3 py-2 text-xs font-semibold mb-4">
            <AlertTriangle size={14} />
            {error}
          </div>
        )}

        <button
          onClick={handleLogin}
          className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm rounded-2xl shadow-md shadow-blue-200 transition-all duration-200"
        >
          Sign In as Staff
        </button>

        <p className="text-[11px] text-slate-400 text-center mt-4">
          Demo PINs — Admin: <strong>1234</strong> · Manager: <strong>5678</strong> · Cashier: <strong>0000</strong>
        </p>
      </div>
    </div>
  );
}
