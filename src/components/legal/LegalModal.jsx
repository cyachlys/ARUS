import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { LEGAL_DOCS } from './legalContent';

export default function LegalModal({ docId, onClose, lang = 'id' }) {
  const closeRef = useRef(null);
  const lastFocus = useRef(null);
  const dialogRef = useRef(null);
  const doc = docId ? LEGAL_DOCS[docId] : null;

  useEffect(() => {
    if (!doc) return undefined;
    lastFocus.current = document.activeElement;
    closeRef.current?.focus();

    const onKey = (e) => {
      if (e.key === 'Escape') { onClose(); return; }
      if (e.key !== 'Tab' || !dialogRef.current) return;
      const f = dialogRef.current.querySelectorAll('a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])');
      if (!f.length) return;
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      lastFocus.current?.focus?.();
    };
  }, [doc, onClose]);

  if (!doc) return null;
  const { Body, title } = doc;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-forest-950/60" aria-hidden="true" onClick={onClose} />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="legal-title"
        className="relative surface-solid rounded-3xl w-full max-w-lg max-h-[85vh] flex flex-col animate-in"
      >
        <div className="flex items-center justify-between gap-3 p-5 border-b border-forest-100 dark:border-forest-800">
          <h2 id="legal-title" className="font-display text-lg text-forest-950 dark:text-ivory-50">{title}</h2>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label={lang === 'id' ? 'Tutup' : 'Close'}
            className="p-2 rounded-xl text-forest-700 dark:text-ivory-200 hover:bg-ivory-200 dark:hover:bg-forest-900 btn-tactile"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
        <div className="p-5 overflow-y-auto text-xs leading-relaxed text-forest-800 dark:text-ivory-200">
          {lang === 'en' && (
            <p className="mb-3 font-semibold">These documents are written in Indonesian; the Indonesian text prevails.</p>
          )}
          <Body />
        </div>
      </div>
    </div>
  );
}
