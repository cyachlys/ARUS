import React, { useState } from 'react';
import { User, ShieldCheck, ArrowRightLeft, Sparkles } from 'lucide-react';

export default function RoleSwitcherPill({
  currentUser,
  onSwitchRole
}) {
  const [isHovered, setIsHovered] = useState(false);
  const isAdmin = currentUser?.role === 'admin';

  const handleToggle = () => {
    const targetRole = isAdmin ? 'user' : 'admin';
    onSwitchRole(targetRole);
  };

  return (
    <div 
      className="relative flex items-center"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <button
        onClick={handleToggle}
        title={isAdmin ? "Beralih peran ke Warga (Ibu Siti)" : "Beralih peran ke Pengurus RW (Pak Budi)"}
        className={`group relative h-11 px-2.5 sm:px-3.5 rounded-full flex items-center gap-1.5 sm:gap-2 border transition-all duration-300 btn-tactile text-xs font-bold shadow-sm ${
          isAdmin
            ? 'bg-forest-900 text-white border-forest-900 hover:bg-forest-800 dark:bg-forest-700 dark:border-forest-600'
            : 'bg-forest-100 text-forest-800 border-forest-200 hover:border-forest-400 dark:bg-forest-800/60 dark:text-forest-100 dark:border-forest-700'
        }`}
        aria-label="Ganti Peran Antara Warga dan Pengurus"
      >
        {/* Role Icon with soft halo */}
        <div className={`w-5 h-5 rounded-full flex items-center justify-center text-ivory-50 shadow-xs ${
          isAdmin ? 'bg-forest-500' : 'bg-forest-600'
        }`}>
          {isAdmin ? <ShieldCheck className="w-3.5 h-3.5" /> : <User className="w-3.5 h-3.5" />}
        </div>

        {/* Current Role Title */}
        <div className="flex items-center gap-1.5 text-left">
          <span className="font-extrabold tracking-tight">
            {isAdmin ? 'Pengurus' : 'Warga'}<span className="hidden sm:inline">{isAdmin ? ' RW' : ''}</span>
          </span>
          <span className="hidden sm:inline text-[10px] opacity-75 font-normal">
            ({isAdmin ? 'Pak Budi' : 'Ibu Siti'})
          </span>
        </div>

        {/* Interactive Dual Switch Indicator Icon */}
        <div className="hidden min-[400px]:flex w-4 h-4 rounded-full bg-white/70 dark:bg-black/30 items-center justify-center text-slate-500 group-hover:rotate-180 transition-transform duration-300">
          <ArrowRightLeft className="w-2.5 h-2.5 text-current" />
        </div>
      </button>

      {/* Floating Tooltip hint on hover */}
      {isHovered && typeof window !== 'undefined' && window.matchMedia('(hover: hover)').matches && (
        <div className="absolute top-full mt-1.5 left-1/2 -translate-x-1/2 z-50 whitespace-nowrap px-2.5 py-1 rounded-xl bg-forest-900/95 text-ivory-100 text-[10px] font-semibold shadow-xl border border-forest-700 pointer-events-none animate-in fade-in duration-150">
          Klik untuk beralih ke: {isAdmin ? 'Warga (Ibu Siti)' : 'Pengurus RT/RW (Pak Budi)'}
        </div>
      )}
    </div>
  );
}
