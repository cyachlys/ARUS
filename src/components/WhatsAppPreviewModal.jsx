import React, { useState } from 'react';
import { X, Copy, Check, MessageSquare, Send, Globe, PhoneCall, Volume2 } from 'lucide-react';
import { generateWhatsAppMessage } from '../utils/alertRules';

export default function WhatsAppPreviewModal({
  isOpen,
  onClose,
  alertData,
  defaultLang = 'id'
}) {
  const [lang, setLang] = useState(defaultLang);
  const [copied, setCopied] = useState(false);

  if (!isOpen || !alertData) return null;

  const messageText = generateWhatsAppMessage({
    stationName: alertData.stationName || 'Pos Pantau Kali Ciliwung (Demo)',
    waterLevel: alertData.waterLevel || 180,
    tier: alertData.tier,
    timeToDanger: alertData.timeToDanger,
    lang,
    timestamp: alertData.timestamp ? new Date(alertData.timestamp) : new Date()
  });

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(messageText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (err) {
      console.error('Failed to copy to clipboard:', err);
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm transition-opacity"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-wa-title"
    >
      <div className="relative w-full max-w-lg bg-white dark:bg-stone-900 rounded-3xl shadow-elevated overflow-hidden border border-stone-200 dark:border-stone-800 animate-in fade-in zoom-in-95 duration-200">
        
        {/* WhatsApp App Bar Header */}
        <div className="bg-[#075E54] text-white px-4 py-3 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-emerald-700 flex items-center justify-center text-white font-bold text-sm">
              <MessageSquare className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 id="modal-wa-title" className="text-sm font-semibold tracking-tight leading-tight">
                {lang === 'id' ? 'Siaga Banjir Ciliwung (Grup Warga)' : 'Flood Alert Ciliwung (Group)'}
              </h2>
              <p className="text-[11px] text-emerald-200/90">
                {lang === 'id' ? 'Simulasi Pesan Otomatis WhatsApp' : 'Simulated WhatsApp Broadcast'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-black/10 text-white/90 hover:text-white transition-colors"
            aria-label="Tutup Pratinjau WhatsApp"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sub-header controls: Language switch & note */}
        <div className="bg-emerald-50 dark:bg-emerald-950/40 px-4 py-2 border-b border-emerald-100 dark:border-emerald-900 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs text-emerald-900 dark:text-emerald-200 font-medium">
            <Volume2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>
              {lang === 'id' 
                ? 'Termasuk instruksi untuk pengeras suara RT/RW' 
                : 'Includes loudspeaker & leader instructions'}
            </span>
          </div>

          <div className="flex items-center gap-1 bg-white/80 dark:bg-stone-800 p-0.5 rounded-lg border border-emerald-200 dark:border-stone-700">
            <button
              onClick={() => setLang('id')}
              className={`px-2 py-0.5 rounded text-[11px] font-semibold transition-all ${
                lang === 'id' 
                  ? 'bg-[#075E54] text-white shadow-xs' 
                  : 'text-stone-600 dark:text-stone-300 hover:text-stone-900'
              }`}
            >
              ID
            </button>
            <button
              onClick={() => setLang('en')}
              className={`px-2 py-0.5 rounded text-[11px] font-semibold transition-all ${
                lang === 'en' 
                  ? 'bg-[#075E54] text-white shadow-xs' 
                  : 'text-stone-600 dark:text-stone-300 hover:text-stone-900'
              }`}
            >
              EN
            </button>
          </div>
        </div>

        {/* WhatsApp Chat Body Simulation with wallpaper texture */}
        <div className="p-4 bg-[#E5DDD5] dark:bg-[#121B22] max-h-[60vh] overflow-y-auto">
          {/* Encryption security notice chip */}
          <div className="text-center my-2">
            <span className="inline-block px-3 py-1 rounded-lg bg-amber-100 dark:bg-stone-800 text-[10px] text-amber-900 dark:text-amber-200 shadow-2xs">
              🔒 {lang === 'id' 
                ? 'Pesan simulasi disiarkan ke 5 grup RW dan 14 ketua RT' 
                : 'Simulated broadcast to 5 RW groups and 14 RT leaders'}
            </span>
          </div>

          {/* WhatsApp Chat Bubble */}
          <div className="bg-white dark:bg-[#1F2C34] rounded-2xl rounded-tl-sm p-3.5 shadow-sm max-w-sm sm:max-w-md ml-auto text-xs sm:text-sm text-stone-800 dark:text-stone-100 border border-stone-200/50 dark:border-stone-700 whitespace-pre-wrap leading-relaxed font-mono">
            {messageText}
            <div className="mt-2 flex items-center justify-end gap-1 text-[10px] text-stone-400">
              <span>{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
              <span className="text-emerald-500 font-bold">✓✓</span>
            </div>
          </div>
        </div>

        {/* Modal Footer Actions */}
        <div className="p-3.5 bg-stone-50 dark:bg-stone-900/90 border-t border-stone-200 dark:border-stone-800 flex items-center justify-between gap-3">
          <div className="text-[11px] text-stone-500 dark:text-stone-400">
            {lang === 'id' 
              ? 'Pratinjau pesan (belum terkirim otomatis)' 
              : 'Message preview (not sent automatically)'}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="px-3.5 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-ink dark:text-stone-100 text-xs font-semibold flex items-center gap-1.5 transition-all focus-visible:ring-2"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{lang === 'id' ? 'Tersalin!' : 'Copied!'}</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-stone-500" />
                  <span>{lang === 'id' ? 'Salin Pesan' : 'Copy Message'}</span>
                </>
              )}
            </button>

            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-[#EF6363] hover:bg-[#d85555] text-white text-xs font-semibold shadow-soft transition-all focus-visible:ring-2"
            >
              {lang === 'id' ? 'Tutup' : 'Close'}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
