import React, { useState, useEffect, useRef } from 'react';
import {
  Sun, Moon, Laptop, Globe, SlidersHorizontal, LogOut, Waves, Check,
  Home, Bell, BookOpen, User, Activity, Megaphone, Users, Award, Settings,
  Siren, ClipboardList, Menu, X
} from 'lucide-react';

const TEXT_SIZES = [
  { id: 'normal', label: 'Biasa', sample: 'text-sm' },
  { id: 'large', label: 'Besar', sample: 'text-base' },
  { id: 'xlarge', label: 'Sangat besar', sample: 'text-lg' }
];

const THEMES = [
  { id: 'light', label: 'Terang', icon: Sun },
  { id: 'dark', label: 'Gelap', icon: Moon },
  { id: 'system', label: 'Otomatis', icon: Laptop }
];

const USER_NAV = [
  { page: 'home', labelId: 'Beranda', labelEn: 'Home', icon: Home },
  { page: 'alerts', labelId: 'Pesan', labelEn: 'Messages', icon: Bell },
  { page: 'guide', labelId: 'Panduan', labelEn: 'Guide', icon: BookOpen },
  { page: 'profile', labelId: 'Profil', labelEn: 'Profile', icon: User }
];

const ADMIN_NAV = [
  { page: 'dashboard', labelId: 'Monitor', labelEn: 'Monitor', icon: Activity },
  { page: 'alerts', labelId: 'Siaran', labelEn: 'Broadcast', icon: Megaphone },
  { page: 'residents', labelId: 'Warga', labelEn: 'Residents', icon: Users },
  { page: 'kpi', labelId: 'Target', labelEn: 'Target', icon: Award },
  { page: 'settings', labelId: 'Setelan', labelEn: 'Settings', icon: Settings }
];

const SAR_NAV = [
  { page: 'sar-dashboard', labelId: 'Dashboard SAR', labelEn: 'SAR Dashboard', icon: Siren },
  { page: 'sar-history', labelId: 'Riwayat Rescue', labelEn: 'Rescue History', icon: ClipboardList }
];

const TIER_DOT = {
  NORMAL: 'bg-forest-500',
  WASPADA: 'bg-amber-400',
  SIAGA: 'bg-orange-500',
  BAHAYA: 'bg-coral-500 animate-pulse'
};

export default function AppHeader({
  currentUser,
  activePage,
  onNavigate,
  pendingHelpCount = 0,
  alertTier,
  waterLevel,
  theme,
  onThemeChange,
  textSize,
  onTextSizeChange,
  lang,
  onLangToggle,
  onLogout
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const menuRef = useRef(null);

  const isId = lang === 'id';
  const navItems = currentUser?.role === 'admin'
    ? ADMIN_NAV
    : currentUser?.role === 'sar'
      ? SAR_NAV
      : USER_NAV;

  // Tutup menu saat klik di luar atau tekan Escape
  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    const onKey = (e) => { if (e.key === 'Escape') setMenuOpen(false); };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const iconBtn =
    'w-10 h-10 rounded-xl flex items-center justify-center transition-colors btn-tactile ' +
    'bg-ivory-200/80 hover:bg-ivory-300 text-forest-800 border border-forest-900/10 ' +
    'dark:bg-forest-900/80 dark:hover:bg-forest-800 dark:text-ivory-100 dark:border-white/10';

  const optionBtn = (active) =>
    `flex-1 min-h-[42px] px-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors border ${
      active
        ? 'bg-forest-600 text-ivory-50 border-forest-600'
        : 'bg-ivory-100/80 hover:bg-ivory-200 text-forest-900 border-ivory-300 dark:bg-forest-900/60 dark:hover:bg-forest-800 dark:text-ivory-100 dark:border-forest-700'
    }`;

  return (
    <header className="sticky top-0 z-40 w-full glass-panel !rounded-none !border-x-0 !border-t-0 transition-colors">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3">

        {/* Brand */}
        <div className="flex items-center gap-2.5 min-w-0 shrink-0">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-forest-500 to-forest-800 text-white flex items-center justify-center shadow-glow-forest flex-shrink-0">
            <Waves className="w-5 h-5" />
          </div>
          <div className="min-w-0 leading-tight">
            <span className="block font-display text-xl font-bold text-forest-950 dark:text-ivory-50 tracking-tight">
              ARUS
            </span>
            <p className="hidden sm:block text-[10px] uppercase tracking-[0.14em] text-forest-700/85 dark:text-ivory-300 font-semibold truncate">
              {currentUser?.role === 'admin'
                ? (isId ? 'Kendali RW' : 'Admin Control')
                : currentUser?.role === 'sar'
                  ? (isId ? 'Tim SAR' : 'SAR Rescue')
                  : (isId ? 'Info Cepat, Warga Selamat' : 'Fast Alert, Safe Community')}
            </p>
          </div>
        </div>

        {/* Desktop Horizontal Navigation */}
        {currentUser && (
          <nav className="hidden lg:flex items-center gap-1 bg-ivory-200/70 dark:bg-forest-950/60 p-1 rounded-2xl border border-forest-900/10 dark:border-white/10" aria-label="Navigasi utama">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.page;
              const badge = currentUser.role === 'admin' && item.page === 'residents' ? pendingHelpCount : 0;
              return (
                <button
                  key={item.page}
                  type="button"
                  onClick={() => onNavigate?.(item.page, `sec-${item.page}`)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`px-3.5 py-2 rounded-xl flex items-center gap-2 text-xs font-semibold transition-all btn-tactile ${
                    isActive
                      ? 'bg-forest-600 text-white shadow-sm dark:bg-forest-500'
                      : 'text-forest-800 hover:text-forest-950 hover:bg-white/70 dark:text-ivory-200 dark:hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{isId ? item.labelId : item.labelEn}</span>
                  {badge > 0 && (
                    <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-coral-500 text-white text-[10px] font-extrabold flex items-center justify-center">
                      {badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        )}

        {/* Right Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">

          {/* Compact Live River Pill */}
          {currentUser && alertTier && (
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/75 dark:bg-forest-900/70 border border-forest-900/10 dark:border-white/10 text-xs">
              <span className={`w-2 h-2 rounded-full ${TIER_DOT[alertTier.id] || 'bg-forest-500'}`} />
              <span className="font-bold text-forest-900 dark:text-ivory-100">{alertTier.labelId}</span>
              <span className="font-mono font-bold text-forest-600 dark:text-forest-300">{waterLevel} cm</span>
            </div>
          )}

          {/* Display Settings Popover */}
          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setMenuOpen((v) => !v)}
              className={iconBtn}
              aria-label={isId ? 'Pengaturan tampilan' : 'Display settings'}
              aria-expanded={menuOpen}
              aria-haspopup="true"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>

            {menuOpen && (
              <div
                className="absolute right-0 mt-2 w-[min(18rem,calc(100vw-2rem))] surface-solid rounded-2xl p-4 z-50 space-y-4"
                role="dialog"
                aria-label="Pengaturan tampilan"
              >
                <section>
                  <h3 className="text-xs font-bold uppercase tracking-wide text-forest-700 dark:text-forest-300 mb-2">
                    {isId ? 'Ukuran tulisan' : 'Text size'}
                  </h3>
                  <div className="flex gap-1.5">
                    {TEXT_SIZES.map((s) => (
                      <button
                        key={s.id}
                        onClick={() => onTextSizeChange(s.id)}
                        className={`${optionBtn(textSize === s.id)} flex-col !gap-0 py-1.5`}
                        aria-pressed={textSize === s.id}
                      >
                        <span className={`${s.sample} font-bold leading-none`}>Aa</span>
                        <span className="text-[11px] font-medium mt-1 leading-none">{s.label}</span>
                      </button>
                    ))}
                  </div>
                </section>

                <section>
                  <h3 className="text-xs font-bold uppercase tracking-wide text-forest-700 dark:text-forest-300 mb-2">
                    {isId ? 'Tema' : 'Theme'}
                  </h3>
                  <div className="flex gap-1.5">
                    {THEMES.map((t) => {
                      const Icon = t.icon;
                      return (
                        <button
                          key={t.id}
                          onClick={() => onThemeChange(t.id)}
                          className={optionBtn(theme === t.id)}
                          aria-pressed={theme === t.id}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          {t.label}
                        </button>
                      );
                    })}
                  </div>
                </section>

                <section>
                  <h3 className="text-xs font-bold uppercase tracking-wide text-forest-700 dark:text-forest-300 mb-2">
                    {isId ? 'Bahasa' : 'Language'}
                  </h3>
                  <button
                    onClick={onLangToggle}
                    className={`${optionBtn(false)} w-full justify-between px-3`}
                  >
                    <span className="flex items-center gap-2">
                      <Globe className="w-4 h-4" />
                      {isId ? 'Bahasa Indonesia' : 'English'}
                    </span>
                    <span className="text-xs text-forest-600 dark:text-forest-300 flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" />
                      {lang.toUpperCase()}
                    </span>
                  </button>
                </section>
              </div>
            )}
          </div>

          {/* User Profile Quick Chip & Logout */}
          {currentUser && (
            <>
              {currentUser.role === 'user' && (
                <button
                  type="button"
                  onClick={() => onNavigate?.('profile', 'sec-profile')}
                  className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-ivory-200/80 hover:bg-ivory-300 dark:bg-forest-900/70 dark:hover:bg-forest-800 border border-forest-900/10 dark:border-white/10 text-xs font-semibold text-forest-900 dark:text-ivory-100 transition-colors"
                >
                  <User className="w-3.5 h-3.5 text-forest-600 dark:text-forest-300" />
                  <span className="max-w-[110px] truncate">{currentUser.name}</span>
                </button>
              )}

              <button
                onClick={onLogout}
                className="w-10 h-10 rounded-xl flex items-center justify-center transition-colors btn-tactile bg-coral-50 hover:bg-coral-100 text-coral-700 border border-coral-200/60 dark:bg-coral-900/30 dark:hover:bg-coral-900/50 dark:text-coral-400 dark:border-coral-800/40"
                title={isId ? 'Keluar Akun' : 'Log Out'}
                aria-label={isId ? 'Keluar dari akun' : 'Log out'}
              >
                <LogOut className="w-4 h-4" />
              </button>

              {/* Mobile Hamburger Menu */}
              <button
                type="button"
                onClick={() => setMobileNavOpen((v) => !v)}
                className={`lg:hidden ${iconBtn}`}
                aria-label={isId ? 'Buka menu navigasi' : 'Toggle navigation menu'}
                aria-expanded={mobileNavOpen}
              >
                {mobileNavOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      {currentUser && mobileNavOpen && (
        <nav className="lg:hidden border-t border-forest-900/10 dark:border-white/10 px-4 py-3 space-y-1.5 bg-white/95 dark:bg-forest-950/95 backdrop-blur-md">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.page;
            const badge = currentUser.role === 'admin' && item.page === 'residents' ? pendingHelpCount : 0;
            return (
              <button
                key={item.page}
                type="button"
                onClick={() => {
                  onNavigate?.(item.page, `sec-${item.page}`);
                  setMobileNavOpen(false);
                }}
                className={`w-full px-3.5 py-2.5 rounded-xl flex items-center gap-3 text-sm font-semibold transition-colors ${
                  isActive
                    ? 'bg-forest-600 text-white'
                    : 'text-forest-800 hover:bg-forest-50 dark:text-ivory-200 dark:hover:bg-white/5'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="flex-1 text-left">{isId ? item.labelId : item.labelEn}</span>
                {badge > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-coral-500 text-white text-[10px] font-bold">
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
}
