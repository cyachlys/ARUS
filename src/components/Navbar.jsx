import React from 'react';
import { ShieldAlert, Globe, Moon, Sun, Bell, BellOff, Volume2 } from 'lucide-react';

export default function Navbar({
  lang,
  onToggleLang,
  darkMode,
  onToggleDarkMode,
  notifPermission,
  onRequestNotifPermission,
  activeAlertTier
}) {
  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-white/80 dark:bg-[#1E1B18]/85 border-b border-stone-200/60 dark:border-stone-800 transition-colors">
      <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
        {/* Brand identity */}
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#EF6363] via-[#FFA872] to-[#FFC875] flex items-center justify-center text-white shadow-soft">
            <ShieldAlert className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-bold tracking-tight text-ink dark:text-stone-100 flex items-center gap-1.5">
                <span>SiagaBanjir</span>
              </h1>
            </div>
            <p className="text-xs text-ink-muted dark:text-stone-400">
              {lang === 'id' ? 'Sistem Peringatan Dini Komunitas' : 'Community Early Flood Warning'}
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1 sm:gap-2">
          {/* Notification permission button */}
          <button
            onClick={onRequestNotifPermission}
            title={
              notifPermission === 'granted'
                ? (lang === 'id' ? 'Notifikasi browser aktif' : 'Browser notifications active')
                : (lang === 'id' ? 'Aktifkan notifikasi browser darurat' : 'Enable browser emergency alerts')
            }
            className={`p-2 rounded-xl text-xs font-medium transition-all flex items-center gap-1.5 ${
              notifPermission === 'granted'
                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                : 'bg-stone-100 text-stone-600 hover:bg-stone-200 dark:bg-stone-800 dark:text-stone-300 dark:hover:bg-stone-700'
            }`}
            aria-label="Browser Notification Settings"
          >
            {notifPermission === 'granted' ? (
              <>
                <Bell className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span className="hidden md:inline text-[11px]">
                  {lang === 'id' ? 'Notifikasi Aktif' : 'Alerts On'}
                </span>
              </>
            ) : (
              <>
                <BellOff className="w-4 h-4 text-stone-500" />
                <span className="hidden md:inline text-[11px]">
                  {lang === 'id' ? 'Aktifkan Notif' : 'Enable Alerts'}
                </span>
              </>
            )}
          </button>

          {/* Language Switch */}
          <button
            onClick={onToggleLang}
            className="p-2 rounded-xl bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-ink dark:text-stone-200 text-xs font-semibold transition-all flex items-center gap-1"
            title={lang === 'id' ? 'Ganti ke Bahasa Inggris' : 'Switch to Bahasa Indonesia'}
            aria-label="Switch Language"
          >
            <Globe className="w-3.5 h-3.5 text-brand-orange" />
            <span className="uppercase tracking-wider">{lang === 'id' ? 'ID' : 'EN'}</span>
          </button>

          {/* Dark Mode Switch */}
          <button
            onClick={onToggleDarkMode}
            className="p-2 rounded-xl bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-ink dark:text-stone-200 transition-all"
            title={darkMode ? 'Ganti ke Mode Terang' : 'Ganti ke Mode Gelap'}
            aria-label="Toggle Dark Mode"
          >
            {darkMode ? (
              <Sun className="w-4 h-4 text-brand-yellow" />
            ) : (
              <Moon className="w-4 h-4 text-stone-600" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
