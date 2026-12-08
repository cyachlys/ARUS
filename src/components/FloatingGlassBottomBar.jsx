import React from 'react';
import { Home, Bell, BookOpen, User, Activity, Megaphone, Users, Award, Settings, Siren, ClipboardList } from 'lucide-react';

export default function FloatingGlassBottomBar({
  role = 'user', // 'user' | 'admin'
  activePage = 'home',
  onNavigate,
  unreadAlertsCount = 0,
  pendingHelpCount = 0
}) {
  const userTabs = [
    { id: 'home', label: 'Beranda', icon: Home },
    { id: 'alerts', label: 'Pesan', icon: Bell, badge: unreadAlertsCount },
    { id: 'guide', label: 'Panduan', icon: BookOpen },
    { id: 'profile', label: 'Profil', icon: User }
  ];

  const adminTabs = [
    { id: 'dashboard', label: 'Monitor', icon: Activity },
    { id: 'alerts', label: 'Siaran', icon: Megaphone },
    { id: 'residents', label: 'Warga', icon: Users, badge: pendingHelpCount },
    { id: 'kpi', label: 'Target', icon: Award },
    { id: 'settings', label: 'Setelan', icon: Settings }
  ];

  const sarTabs = [
    { id: 'sar-dashboard', label: 'SAR', icon: Siren },
    { id: 'sar-history', label: 'Riwayat', icon: ClipboardList }
  ];
  const tabs = role === 'admin' ? adminTabs : role === 'sar' ? sarTabs : userTabs;
  // Lima tab tidak muat dengan label penuh di HP: hanya tab aktif yang menampilkan label
  const compact = tabs.length > 4;

  return (
    <div 
      className="lg:hidden fixed bottom-3 left-1/2 -translate-x-1/2 z-40 max-w-[calc(100vw-1.5rem)] pointer-events-auto"
      style={{ marginBottom: 'env(safe-area-inset-bottom)' }}
      role="navigation"
      aria-label="Navigasi Bawah Mengambang"
    >
      <div className="glass-panel rounded-full px-1.5 py-1 sm:px-3 sm:py-1.5 border border-white/80 dark:border-forest-700/60 shadow-card-lift flex items-center gap-0.5 sm:gap-1.5">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activePage === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => onNavigate(tab.id, `sec-${tab.id}`)}
              className={`relative min-h-[38px] px-2.5 min-[400px]:px-3 sm:px-3.5 py-1 rounded-full flex items-center gap-1.5 transition-all duration-300 btn-tactile ${
                isActive
                  ? role === 'admin'
                    ? 'bg-forest-900 text-white shadow-sm font-bold dark:bg-forest-600'
                    : 'bg-forest-700 text-white shadow-sm font-bold'
                  : 'text-forest-800/80 dark:text-ivory-200 hover:text-forest-900 dark:hover:text-ivory-50 hover:bg-forest-100/50 dark:hover:bg-forest-900/50'
              }`}
              aria-label={tab.label}
              aria-current={isActive ? "page" : undefined}
            >
              <div className="relative">
                <Icon className={`w-3.5 h-3.5 transition-transform duration-200 ${isActive ? 'scale-105' : ''}`} />
                {tab.badge > 0 && (
                  <span className="absolute -top-1.5 -right-2 w-3.5 h-3.5 rounded-full bg-coral-700 text-ivory-50 text-[9px] font-black flex items-center justify-center animate-pulse">
                    {tab.badge}
                  </span>
                )}
              </div>
              <span className={`text-xs font-semibold tracking-tight ${compact && !isActive ? 'hidden sm:inline' : ''}`}>
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
