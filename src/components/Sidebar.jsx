import React from 'react';
import {
  Home, Bell, BookOpen, User, Activity, Megaphone, Users, Award, Settings, Waves, Siren, ClipboardList
} from 'lucide-react';

const USER_ITEMS = [
  { page: 'home', label: 'Beranda', icon: Home },
  { page: 'alerts', label: 'Pesan', icon: Bell },
  { page: 'guide', label: 'Panduan', icon: BookOpen },
  { page: 'profile', label: 'Profil', icon: User }
];

const ADMIN_ITEMS = [
  { page: 'dashboard', label: 'Monitor', icon: Activity },
  { page: 'alerts', label: 'Siaran', icon: Megaphone },
  { page: 'residents', label: 'Warga', icon: Users },
  { page: 'kpi', label: 'Target', icon: Award },
  { page: 'settings', label: 'Setelan', icon: Settings }
];

const SAR_ITEMS = [
  { page: 'sar-dashboard', label: 'Dashboard SAR', icon: Siren },
  { page: 'sar-history', label: 'Riwayat Rescue', icon: ClipboardList }
];

const TIER_DOT = {
  NORMAL: 'bg-forest-500',
  WASPADA: 'bg-amber-400',
  SIAGA: 'bg-orange-500',
  BAHAYA: 'bg-coral-500 animate-pulse'
};

/**
 * Sidebar tetap untuk layar lebar (lg ke atas).
 * Di HP navigasi memakai bilah bawah (FloatingGlassBottomBar).
 */
export default function Sidebar({
  role = 'user',
  activePage = 'home',
  onNavigate,
  pendingHelpCount = 0,
  alertTier,
  waterLevel
}) {
  const items = role === 'admin' ? ADMIN_ITEMS : role === 'sar' ? SAR_ITEMS : USER_ITEMS;

  return (
    <aside
      className="hidden lg:flex fixed inset-y-0 left-0 z-40 w-64 flex-col p-4 glass-panel !rounded-none !border-y-0 !border-l-0"
      aria-label="Navigasi utama"
    >
      {/* Brand */}
      <div className="flex items-center gap-3 px-2 pt-1 pb-6">
        <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-forest-500 to-forest-800 text-white flex items-center justify-center shadow-glow-forest">
          <Waves className="w-6 h-6" />
        </div>
        <div className="leading-tight">
          <div className="font-display text-xl text-forest-950 dark:text-ivory-50">ARUS</div>
          <div className="text-[11px] font-semibold text-forest-700/90 dark:text-forest-300">
            {role === 'admin' ? 'Ruang kendali RW' : role === 'sar' ? 'Tim Penyelamat SAR' : 'Siaga banjir warga'}
          </div>
        </div>
      </div>

      {/* Menu */}
      <nav className="flex-1 space-y-1">
        <div className="px-3 pb-2 text-[11px] font-bold uppercase tracking-widest text-forest-700/90 dark:text-forest-300/90">
          Menu
        </div>
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.page;
          const badge = role === 'admin' && item.page === 'residents' ? pendingHelpCount : 0;
          return (
            <button
              key={item.page}
              onClick={() => onNavigate(item.page, `sec-${item.page}`)}
              aria-current={isActive ? 'page' : undefined}
              className={`w-full min-h-[46px] px-3 rounded-xl flex items-center gap-3 text-sm font-semibold transition-colors ${
                isActive
                  ? 'bg-forest-700 text-white shadow-md dark:bg-forest-600'
                  : 'text-forest-800 hover:bg-forest-100/70 dark:text-ivory-200 dark:hover:bg-white/5'
              }`}
            >
              <Icon className="w-[18px] h-[18px] flex-shrink-0" />
              <span className="flex-1 text-left">{item.label}</span>
              {badge > 0 && (
                <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-coral-700 text-white text-[11px] font-extrabold flex items-center justify-center">
                  {badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Status sungai ringkas */}
      {alertTier && (
        <div className="rounded-2xl p-3.5 bg-forest-50 border border-forest-100 dark:bg-white/5 dark:border-white/10">
          <div className="text-[11px] font-bold uppercase tracking-widest text-forest-700/90 dark:text-forest-300/90">
            Sungai saat ini
          </div>
          <div className="mt-1.5 flex items-center gap-2">
            <span className={`w-2.5 h-2.5 rounded-full ${TIER_DOT[alertTier.id] || 'bg-forest-500'}`} />
            <span className="text-sm font-extrabold text-forest-950 dark:text-ivory-50">
              {alertTier.labelId}
            </span>
            <span className="ml-auto font-display text-lg text-forest-900 dark:text-ivory-50">
              {waterLevel}<span className="text-xs font-semibold opacity-70 ml-0.5">cm</span>
            </span>
          </div>
        </div>
      )}
    </aside>
  );
}
