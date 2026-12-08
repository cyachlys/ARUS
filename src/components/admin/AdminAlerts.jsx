import React, { useState } from 'react';
import { Megaphone, Send, Users, Volume2, CheckCircle2 } from 'lucide-react';
import { formatWhatsAppMessage, ALERT_LEVELS } from '../../utils/alertRules';

export default function AdminAlerts({
  alerts = [],
  onSendManualAlert,
  metrics,
  waterLevel,
  shelters,
  lang = 'id'
}) {
  const [level, setLevel] = useState('SIAGA');
  const [customMsg, setCustomMsg] = useState('');
  const [shelterName, setShelterName] = useState(shelters[0]?.name || 'Masjid Jami Al-Ikhlas RW 03');
  const [feedback, setFeedback] = useState('');
  const [sending, setSending] = useState(false);

  const activeTier = ALERT_LEVELS[level] || ALERT_LEVELS.SIAGA;
  const previewText = customMsg.trim() 
    ? customMsg 
    : formatWhatsAppMessage({ tier: activeTier, waterLevel, shelterName, lang: 'id' });

  const handleSend = async (e) => {
    e.preventDefault();
    if (sending) return;
    const numericWaterLevel = Number(waterLevel);
    if (!Number.isFinite(numericWaterLevel) || numericWaterLevel < 0 || numericWaterLevel > 1000) {
      setFeedback('Ketinggian air tidak valid (0–1000 cm).'); return;
    }
    if (!['WASPADA', 'SIAGA', 'BAHAYA'].includes(level)) { setFeedback('Pilih tingkat peringatan yang valid.'); return; }
    if (!shelterName.trim()) { setFeedback('Pilih titik evakuasi terlebih dahulu.'); return; }
    if (customMsg.trim().length > 500) { setFeedback('Pesan tambahan maksimal 500 karakter.'); return; }
    const confirmed = window.confirm('Notifikasi ini akan diteruskan ke perangkat warga yang sudah berlangganan. Pastikan peringatan sudah diverifikasi dan bukan hasil simulasi sensor. Lanjutkan?');
    if (!confirmed) return;
    setSending(true); setFeedback('');
    try {
      const saved = await onSendManualAlert({
        level, waterLevel: numericWaterLevel,
        titleId: `${level}: Air ${numericWaterLevel} cm`,
        messageId: customMsg.trim() || activeTier.actionId,
        titleEn: `${level}: Water ${numericWaterLevel} cm`, messageEn: activeTier.actionEn,
        shelter: shelterName.trim(), recipientsTotal: metrics.totalResidents,
        routedSpecial: metrics.vulnerableCount
      });
      if (!saved) throw new Error('Gagal menyimpan siaran. Periksa koneksi atau izin Supabase.');
      setCustomMsg('');
      const push = saved.pushResult;
      if (push?.status === 'sent') setFeedback(`Log tersimpan. Notifikasi diteruskan ke layanan push untuk ${push.sent || 0} perangkat (bukan bukti sudah dibaca).`);
      else if (push?.status === 'no_subscribers') setFeedback('Log tersimpan, tetapi belum ada perangkat warga yang mengaktifkan notifikasi.');
      else if (push?.status === 'failed') setFeedback('Log tersimpan, tetapi pengiriman push gagal. Periksa konfigurasi Edge Function.');
      else setFeedback('Log peringatan berhasil disimpan.');
    } catch (error) { setFeedback(error?.message || 'Siaran gagal dikirim. Periksa koneksi lalu coba lagi.'); }
    finally { setSending(false); setTimeout(() => setFeedback(''), 5000); }
  };

  return (
    <div id="sec-alerts" className="space-y-6 pb-24">
      
      {/* Title */}
      <div className="pb-4 border-b border-forest-900/10 dark:border-white/10">
        <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-forest-600 dark:text-forest-300">
          {lang === 'id' ? 'Siaran Darurat' : 'Emergency Broadcast'}
        </span>
        <h1 className="mt-0.5 font-display text-3xl sm:text-4xl text-forest-950 dark:text-ivory-50">
          {lang === 'id' ? (
            <>Siaran & <em className="italic font-normal text-forest-600 dark:text-forest-300">Notifikasi</em></>
          ) : (
            <>Alert <em className="italic font-normal text-forest-600 dark:text-forest-300">Broadcasts</em></>
          )}
        </h1>
        <p className="text-xs text-forest-700/90 dark:text-ivory-300 mt-0.5">
          {lang === 'id' ? 'Simpan log peringatan dan teruskan push notification ke perangkat warga yang berlangganan' : 'Save the alert log and send push notifications to subscribed resident devices'}
        </p>
      </div>

      {feedback && (
        <div className="p-3.5 rounded-2xl bg-forest-700 text-ivory-50 text-xs font-bold flex items-center gap-2 shadow-md border border-forest-500">
          <CheckCircle2 className="w-4 h-4 text-forest-300" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Manual Alert Sender Card */}
      <section className="p-5 sm:p-6 rounded-3xl glass-panel space-y-4">
        <div className="flex items-center gap-2 font-bold text-sm text-forest-950 dark:text-ivory-50">
          <Send className="w-4 h-4 text-coral-700" />
          <span>Kirim Notifikasi HP (Push Notification)</span>
        </div>

        <form onSubmit={handleSend} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="aa-level" className="block text-xs font-bold text-forest-900 dark:text-ivory-200 mb-1">
                Pilih Tingkat Status:
              </label>
              <select
                id="aa-level"
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-ivory-100/70 dark:bg-forest-900/60 border border-ivory-300 dark:border-forest-700 text-xs font-bold"
              >
                <option value="WASPADA">Waspada (Siaga 3)</option>
                <option value="SIAGA">Siaga (Siaga 2)</option>
                <option value="BAHAYA">Bahaya (Siaga 1 Darurat)</option>
              </select>
            </div>

            <div>
              <label htmlFor="aa-shelter" className="block text-xs font-bold text-forest-900 dark:text-ivory-200 mb-1">
                Rekomendasi Titik Evakuasi:
              </label>
              <select
                id="aa-shelter"
                value={shelterName}
                onChange={(e) => setShelterName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-ivory-100/70 dark:bg-forest-900/60 border border-ivory-300 dark:border-forest-700 text-xs font-semibold"
              >
                {shelters.map(s => (
                  <option key={s.id} value={s.name}>{s.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="aa-msg" className="block text-xs font-bold text-forest-900 dark:text-ivory-200 mb-1">
              Pesan Tambahan (Opsional):
            </label>
            <input
              id="aa-msg"
              type="text"
              value={customMsg}
              onChange={(e) => setCustomMsg(e.target.value)}
              maxLength={500}
              placeholder="Contoh: Air masuk gang RT 02, segera amankan barang."
              className="w-full px-4 py-2.5 rounded-2xl bg-ivory-100/70 dark:bg-forest-900/60 border border-ivory-300 dark:border-forest-700 text-xs"
            />
          </div>

          {/* Live WhatsApp Message Preview */}
          <div className="p-4 rounded-2xl glass-card-interactive border border-forest-200/80 dark:border-forest-700/80 text-xs space-y-1">
            <span className="text-[10px] font-bold text-forest-700 dark:text-forest-400 uppercase block">
              Pratinjau Notifikasi Push:
            </span>
            <div className="font-mono text-forest-950 dark:text-ivory-100 whitespace-pre-wrap leading-relaxed">
              {previewText}
            </div>
          </div>

          {/* Delivery Scope Breakdown */}
          <div className="p-3.5 rounded-2xl bg-ivory-200/60 dark:bg-forest-900/60 border border-ivory-300 dark:border-forest-800 flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5 font-bold text-forest-800 dark:text-ivory-200">
              <Users className="w-4 h-4 text-forest-600 dark:text-forest-400" />
              <span>{metrics.totalResidents} Target warga</span>
            </div>

            <div className="flex items-center gap-1.5 font-bold text-coral-700 dark:text-coral-300">
              <Volume2 className="w-4 h-4 text-coral-500" />
              <span>{metrics.vulnerableCount} Warga prioritas</span>
            </div>
          </div>

          <button
            type="submit" disabled={sending}
            className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-coral-700 via-coral-600 to-coral-500 hover:from-coral-600 hover:to-coral-400 text-ivory-50 text-xs font-bold shadow-glow-coral flex items-center justify-center gap-2 touch-target btn-tactile"
          >
            <Send className="w-4 h-4" />
            <span>{sending ? 'Mengirim...' : 'Kirim Siaran Darurat Sekarang'}</span>
          </button>
        </form>
      </section>

      {/* Audit Log of Dispatched Alerts */}
      <section className="space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-forest-700 dark:text-ivory-300">
          Riwayat Log Peringatan ({alerts.length}):
        </h3>

        <div className="space-y-2.5">
          {alerts.map((alt) => (
            <div
              key={alt.id}
              className="p-4 rounded-3xl glass-card-interactive flex items-center justify-between gap-3 text-xs"
            >
              <div>
                <div className="flex items-center gap-2 font-bold">
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black ${
                    alt.level === 'BAHAYA' 
                      ? 'bg-coral-700 text-ivory-50 shadow-glow-coral' 
                      : alt.level === 'SIAGA' 
                        ? 'bg-orange-500 text-ivory-50' 
                        : 'bg-amber-400 text-forest-950'
                  }`}>
                    {alt.level}
                  </span>
                  <span className="text-forest-950 dark:text-ivory-50">{alt.titleId}</span>
                </div>
                <div className="text-[11px] text-forest-600 dark:text-ivory-300 mt-1">
                  {new Date(alt.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {alt.pushResult?.status === 'sent' ? `${alt.pushResult.sent} perangkat diteruskan ke layanan push` : alt.pushResult?.status === 'no_subscribers' ? 'belum ada perangkat berlangganan' : alt.pushResult?.status === 'failed' ? 'push gagal' : 'log saja / status push tidak tersedia'}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

    </div>
  );
}
