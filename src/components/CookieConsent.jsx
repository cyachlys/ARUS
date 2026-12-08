import React, { useEffect, useRef, useState } from 'react';
import { saveConsent, getConsent } from '../utils/consent';

const PREFS_KEY = 'arus_prefs_v3';

export default function CookieConsent({ open, onClose, onOpenDoc, lang = 'id' }) {
  const id = lang === 'id';
  const [showDetail, setShowDetail] = useState(false);
  const [prefs, setPrefs] = useState(false);
  const headRef = useRef(null);

  useEffect(() => {
    if (open) {
      setPrefs(Boolean(getConsent()?.preferences));
      setShowDetail(false);
      headRef.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    if (!open || !getConsent()) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const decide = (allowPrefs) => {
    saveConsent({ preferences: allowPrefs });
    if (!allowPrefs) localStorage.removeItem(PREFS_KEY);
    onClose();
  };

  // Dua tombol keputusan dibuat identik agar tidak ada pilihan yang lebih menonjol.
  const decisionBtn = 'flex-1 min-w-[8rem] px-4 py-2.5 rounded-2xl bg-forest-700 hover:bg-forest-800 text-ivory-50 text-xs font-bold btn-tactile touch-target';

  return (
    <div
      role="dialog"
      aria-labelledby="cookie-title"
      aria-describedby="cookie-desc"
      className="fixed inset-x-3 bottom-3 sm:left-auto sm:right-4 sm:bottom-4 sm:max-w-md z-[60] surface-solid rounded-3xl p-4 sm:p-5 animate-in"
    >
      <h2 id="cookie-title" ref={headRef} tabIndex={-1} className="font-display text-sm text-forest-950 dark:text-ivory-50 outline-none">
        {id ? 'Pilihan cookie Anda' : 'Your cookie choices'}
      </h2>
      <p id="cookie-desc" className="text-xs text-forest-800 dark:text-ivory-200 mt-1 leading-relaxed">
        {id
          ? 'ARUS hanya memakai penyimpanan yang diperlukan agar Anda bisa masuk dan menerima peringatan. Kami tidak memakai iklan atau pelacak. Anda boleh mengizinkan penyimpanan pilihan tampilan (tema, ukuran tulisan, bahasa).'
          : 'ARUS only uses storage needed to sign you in and deliver warnings. No ads or trackers. You may also allow saving display choices (theme, text size, language).'}{' '}
        <button type="button" className="underline underline-offset-2 font-semibold" onClick={() => onOpenDoc('cookies')}>
          {id ? 'Baca Kebijakan Cookie' : 'Read Cookie Policy'}
        </button>
      </p>

      {showDetail && (
        <div className="mt-3 space-y-2 text-xs text-forest-900 dark:text-ivory-100">
          <label className="flex items-start gap-2.5">
            <input type="checkbox" checked disabled className="w-4 h-4 mt-0.5 accent-forest-600" />
            <span><strong>{id ? 'Diperlukan' : 'Necessary'}</strong>: {id ? 'selalu aktif (sesi masuk, data inti, pilihan ini).' : 'always on (session, core data, this choice).'}</span>
          </label>
          <label className="flex items-start gap-2.5 cursor-pointer">
            <input type="checkbox" checked={prefs} onChange={(e) => setPrefs(e.target.checked)} className="w-4 h-4 mt-0.5 accent-forest-600" />
            <span><strong>{id ? 'Preferensi' : 'Preferences'}</strong>: {id ? 'ingat tema, ukuran tulisan, bahasa.' : 'remember theme, text size, language.'}</span>
          </label>
        </div>
      )}

      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className={decisionBtn} onClick={() => decide(false)}>
          {id ? 'Hanya yang diperlukan' : 'Necessary only'}
        </button>
        <button type="button" className={decisionBtn} onClick={() => decide(true)}>
          {id ? 'Izinkan semua' : 'Allow all'}
        </button>
      </div>
      <div className="mt-2 flex items-center justify-between gap-2">
        {showDetail ? (
          <button type="button" className="text-xs font-bold underline underline-offset-2 text-forest-800 dark:text-ivory-100" onClick={() => decide(prefs)}>
            {id ? 'Simpan pilihan saya' : 'Save my choices'}
          </button>
        ) : (
          <button type="button" className="text-xs font-bold underline underline-offset-2 text-forest-800 dark:text-ivory-100" onClick={() => setShowDetail(true)}>
            {id ? 'Atur pilihan' : 'Customize'}
          </button>
        )}
      </div>
    </div>
  );
}
