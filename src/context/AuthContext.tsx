'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type UserRole = 'customer' | 'cashier' | 'manager' | 'admin';

export interface StaffUser {
  id: string;
  name: string;
  role: UserRole;
  avatar?: string;
}

interface AuthContextValue {
  user: StaffUser | null;
  isStaff: boolean;
  login: (pin: string) => boolean;
  logout: () => void;
  showLoginModal: boolean;
  setShowLoginModal: (v: boolean) => void;
}

// Simple demo PIN -> staff accounts mapping
const STAFF_ACCOUNTS: Record<string, StaffUser> = {
  '1234': { id: 's1', name: 'Gayan Admin',   role: 'admin',   },
  '5678': { id: 's2', name: 'Kasun Manager', role: 'manager', },
  '0000': { id: 's3', name: 'Nimal Cashier', role: 'cashier', },
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<StaffUser | null>(null);
  const [showLoginModal, setShowLoginModal] = useState(false);

  // Persist session in sessionStorage
  useEffect(() => {
    const saved = sessionStorage.getItem('mobixa_staff');
    if (saved) {
      try { setUser(JSON.parse(saved)); } catch {}
    }
  }, []);

  const login = (pin: string): boolean => {
    const account = STAFF_ACCOUNTS[pin];
    if (account) {
      setUser(account);
      sessionStorage.setItem('mobixa_staff', JSON.stringify(account));
      return true;
    }
    return false;
  };

  const logout = () => {
    setUser(null);
    sessionStorage.removeItem('mobixa_staff');
  };

  const isStaff = user !== null && user.role !== 'customer';

  return (
    <AuthContext.Provider value={{ user, isStaff, login, logout, showLoginModal, setShowLoginModal }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
