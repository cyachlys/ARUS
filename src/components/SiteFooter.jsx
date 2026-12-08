import React from 'react';
import { Waves } from 'lucide-react';
import { BUSINESS } from '../config/business';

export default function SiteFooter({ onOpenDoc, onOpenCookieSettings, lang = 'id' }) {
  const isId = lang === 'id';
  const link =
    'text-[11px] font-medium text-forest-700/85 hover:text-forest-950 dark:text-ivory-300/85 dark:hover:text-ivory-50 transition-colors';

  return (
    <footer className="mt-10 sm:mt-14 glass-panel rounded-2xl sm:rounded-3xl px-4 py-4 sm:px-6 sm:py-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-forest-900/10 dark:border-white/10">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-xl bg-forest-600 text-white flex items-center justify-center shrink-0">
            <Waves className="w-3.5 h-3.5" />
          </div>
          <div className="leading-none">
            <span className="font-display text-base font-bold text-forest-950 dark:text-ivory-50">
              {BUSINESS.appName}
            </span>
            <span className="ml-2 text-[11px] text-forest-700/80 dark:text-ivory-300/80">
              {isId ? 'Peringatan Dini Banjir Komunitas' : 'Community Flood Early Warning'}
            </span>
          </div>
        </div>

        <p className="text-[11px] text-forest-700/80 dark:text-ivory-300/80">
          {BUSINESS.legalName} &middot; {BUSINESS.contactEmail}
        </p>
      </div>

      <nav
        aria-label={isId ? 'Informasi hukum' : 'Legal information'}
        className="pt-3 flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-1.5"
      >
        <button type="button" className={link} onClick={() => onOpenDoc('privacy')}>{isId ? 'Kebijakan Privasi' : 'Privacy Policy'}</button>
        <button type="button" className={link} onClick={() => onOpenDoc('terms')}>{isId ? 'Ketentuan Layanan' : 'Terms of Service'}</button>
        <button type="button" className={link} onClick={() => onOpenDoc('cookies')}>{isId ? 'Kebijakan Cookie' : 'Cookie Policy'}</button>
        <button type="button" className={link} onClick={onOpenCookieSettings}>{isId ? 'Pengaturan Cookie' : 'Cookie Settings'}</button>
        <button type="button" className={link} onClick={() => onOpenDoc('deletion')}>{isId ? 'Hapus Data Saya' : 'Delete My Data'}</button>
        <button type="button" className={link} onClick={() => onOpenDoc('business')}>{isId ? 'Detail Penyelenggara' : 'Business Details'}</button>
        <button type="button" className={link} onClick={() => onOpenDoc('licenses')}>{isId ? 'Lisensi' : 'Licenses'}</button>
      </nav>
    </footer>
  );
}
