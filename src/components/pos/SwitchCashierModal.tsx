'use client';

import { useState, useEffect, useCallback } from 'react';
import { X, Delete, CheckCircle2, AlertTriangle, Circle, Dot } from 'lucide-react';

// ── Staff Registry ─────────────────────────────────────────────────────────────
export interface StaffProfile {
  id: string;
  name: string;
  role: 'Admin' | 'Manager' | 'Cashier';
  pin: string; // 4-digit
  online: boolean;
  store: string;
}

export const STAFF_PROFILES: StaffProfile[] = [
  { id: 'sp1', name: 'Gayan Chamara',    role: 'Admin',   pin: '1234', online: true,  store: 'Mobile Hub' },
  { id: 'sp2', name: 'Dilshan Fernando', role: 'Cashier', pin: '0000', online: true,  store: 'Mobile Hub' },
  { id: 'sp3', name: 'Nimal Perera',     role: 'Manager', pin: '5678', online: false, store: 'Mobile Hub' },
  { id: 'sp4', name: 'Kasun Jayasinghe', role: 'Cashier', pin: '1111', online: false, store: 'Accessories Zone' },
];

const roleColor: Record<string, string> = {
  Admin:   'bg-purple-100 text-purple-700 border-purple-200',
  Manager: 'bg-amber-100 text-amber-700 border-amber-200',
  Cashier: 'bg-blue-100 text-blue-700 border-blue-200',
};

const avatarBg: Record<string, string> = {
  Admin:   'bg-purple-600',
  Manager: 'bg-amber-500',
  Cashier: 'bg-blue-600',
};

// ── Props ──────────────────────────────────────────────────────────────────────
interface SwitchCashierModalProps {
  currentCashier: StaffProfile;
  onSwitch: (profile: StaffProfile) => void;
  onClose: () => void;
}

// ── Component ──────────────────────────────────────────────────────────────────
export default function SwitchCashierModal({ currentCashier, onSwitch, onClose }: SwitchCashierModalProps) {
  const [selectedProfile, setSelectedProfile] = useState<StaffProfile>(currentCashier);
  const [pin, setPin] = useState('');
  const [shake, setShake] = useState(false);
  const [error, setError] = useState('');
  const [unlocked, setUnlocked] = useState(false);

  // Reset pin whenever profile changes
  const handleSelectProfile = (profile: StaffProfile) => {
    if (profile.id === currentCashier.id) return; // Can't switch to same
    setSelectedProfile(profile);
    setPin('');
    setError('');
    setUnlocked(false);
  };

  const triggerShake = () => {
    setShake(true);
    setTimeout(() => setShake(false), 600);
  };

  const verify = useCallback(() => {
    if (pin.length < 4) {
      setError('Enter a 4-digit PIN.');
      triggerShake();
      return;
    }
    if (pin === selectedProfile.pin) {
      setUnlocked(true);
      setError('');
      setTimeout(() => {
        onSwitch(selectedProfile);
        onClose();
      }, 800);
    } else {
      setError('Incorrect PIN. Please try again.');
      setPin('');
      triggerShake();
    }
  }, [pin, selectedProfile, onSwitch, onClose]);

  const handleNumpad = (key: string) => {
    if (unlocked) return;
    if (key === 'clear') { setPin(''); setError(''); return; }
    if (key === 'back')  { setPin(p => p.slice(0, -1)); setError(''); return; }
    if (pin.length < 4)  { setPin(p => p + key); setError(''); }
  };

  // Keyboard support
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { onClose(); return; }
      if (/^[0-9]$/.test(e.key)) { handleNumpad(e.key); return; }
      if (e.key === 'Backspace') { handleNumpad('back'); return; }
      if (e.key === 'Enter') { verify(); }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [pin, verify, onClose]);

  // Auto-verify when 4 digits entered
  useEffect(() => {
    if (pin.length === 4 && !unlocked) {
      const t = setTimeout(verify, 200);
      return () => clearTimeout(t);
    }
  }, [pin, verify, unlocked]);

  const numpadKeys = ['1','2','3','4','5','6','7','8','9','clear','0','back'];

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4">
      <div className="bg-[#0f172a] rounded-3xl border border-slate-800 shadow-2xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in duration-200">

        {/* ── Modal Header ── */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-800">
          <div>
            <h2 className="text-xl font-extrabold text-white">Select Staff Profile</h2>
            <p className="text-slate-400 text-xs mt-0.5">Choose a staff member then enter their passcode.</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 transition-colors">
            <X size={16} />
          </button>
        </div>

        <div className="flex flex-col sm:flex-row">
          {/* ── LEFT: Staff List ── */}
          <div className="w-full sm:w-64 border-b sm:border-b-0 sm:border-r border-slate-800 p-4 space-y-2">
            <p className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest mb-3 px-1">Staff Members</p>
            {STAFF_PROFILES.map(profile => {
              const isSelected = selectedProfile.id === profile.id;
              const isCurrent  = currentCashier.id === profile.id;
              return (
                <button
                  key={profile.id}
                  onClick={() => handleSelectProfile(profile)}
                  disabled={isCurrent}
                  className={`w-full flex items-center gap-3 p-3 rounded-2xl border transition-all duration-150 text-left
                    ${isCurrent
                      ? 'border-slate-700 bg-slate-800/50 opacity-50 cursor-not-allowed'
                      : isSelected
                        ? 'border-blue-500/60 bg-blue-600/20 shadow-lg shadow-blue-900/20'
                        : 'border-slate-800 bg-slate-800/30 hover:border-slate-700 hover:bg-slate-800'
                    }`}
                >
                  {/* Avatar */}
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white font-extrabold text-sm shrink-0 ${avatarBg[profile.role]}`}>
                    {profile.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-white text-sm truncate">{profile.name}</p>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span className={`inline-block px-1.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase border ${roleColor[profile.role]}`}>{profile.role}</span>
                      {isCurrent && <span className="text-[9px] text-slate-400 font-bold">CURRENT</span>}
                    </div>
                  </div>
                  {/* Online dot */}
                  <span className={`w-2 h-2 rounded-full shrink-0 ${profile.online ? 'bg-emerald-400' : 'bg-slate-600'}`} />
                </button>
              );
            })}
          </div>

          {/* ── RIGHT: Passcode Entry ── */}
          <div className="flex-1 p-6 flex flex-col items-center justify-center">
            {/* Selected profile */}
            <div className="flex flex-col items-center mb-6">
              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-white font-extrabold text-xl mb-3 shadow-lg ${avatarBg[selectedProfile.role]}`}>
                {selectedProfile.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
              </div>
              <p className="font-extrabold text-white text-base">{selectedProfile.name}</p>
              <span className={`mt-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase border ${roleColor[selectedProfile.role]}`}>
                {selectedProfile.role}
              </span>
            </div>

            {/* PIN dots */}
            <div className={`flex items-center gap-4 mb-5 transition-all ${shake ? 'animate-[wiggle_0.5s_ease-in-out]' : ''}`}
              style={shake ? { animation: 'wiggle 0.5s ease-in-out' } : {}}>
              {[0,1,2,3].map(i => (
                <div
                  key={i}
                  className={`w-5 h-5 rounded-full border-2 transition-all duration-150
                    ${unlocked
                      ? 'bg-emerald-400 border-emerald-400 scale-110'
                      : i < pin.length
                        ? error
                          ? 'bg-rose-500 border-rose-500'
                          : 'bg-blue-400 border-blue-400'
                        : 'border-slate-600 bg-transparent'
                    }`}
                />
              ))}
            </div>

            {/* Unlocked state */}
            {unlocked ? (
              <div className="flex flex-col items-center gap-2 mb-4">
                <CheckCircle2 size={32} className="text-emerald-400" />
                <p className="text-emerald-400 font-extrabold text-sm">Switching to {selectedProfile.name}...</p>
              </div>
            ) : (
              <>
                {/* Error message */}
                {error && (
                  <div className="flex items-center gap-1.5 text-rose-400 text-xs font-bold mb-3">
                    <AlertTriangle size={13} /> {error}
                  </div>
                )}

                {/* Passcode label */}
                <p className="text-slate-500 text-xs mb-4">Passcode Entry</p>

                {/* Numpad */}
                <div className="grid grid-cols-3 gap-3 w-full max-w-[240px]">
                  {numpadKeys.map(key => {
                    const isSpecial = key === 'clear' || key === 'back';
                    return (
                      <button
                        key={key}
                        onClick={() => handleNumpad(key)}
                        className={`h-14 rounded-2xl font-extrabold text-lg transition-all duration-100 active:scale-95 select-none
                          ${isSpecial
                            ? 'bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm'
                            : 'bg-slate-800 hover:bg-blue-600 text-white shadow-sm hover:shadow-blue-900/40'
                          }`}
                      >
                        {key === 'back' ? '⌫' : key === 'clear' ? 'CLR' : key}
                      </button>
                    );
                  })}
                </div>

                {/* Verify button */}
                <button
                  onClick={verify}
                  disabled={pin.length < 4}
                  className="mt-5 w-full max-w-[240px] py-3.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-extrabold text-sm rounded-2xl shadow-lg shadow-blue-900/30 transition-all duration-200"
                >
                  Verify & Unlock →
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Shake keyframe */}
      <style>{`
        @keyframes wiggle {
          0%,100%{transform:translateX(0)}
          20%{transform:translateX(-8px)}
          40%{transform:translateX(8px)}
          60%{transform:translateX(-6px)}
          80%{transform:translateX(6px)}
        }
      `}</style>
    </div>
  );
}
