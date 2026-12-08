import React, { useState } from 'react';
import PushNotificationSettings from './PushNotificationSettings';
import { MessageSquare, Copy, Check, Volume2, Globe, HeartHandshake, Clock } from 'lucide-react';

export default function UserAlertsInbox({ alerts = [], helpRequests = [], userId, lang = 'id', onToggleLang }) {
  const [copiedId, setCopiedId] = useState(null);
  const isId = lang === 'id';

  const handleCopy = async (alert) => {
    const text = isId
      ? `📢 ${alert.titleId}\n${alert.messageId}\nPosko: ${alert.shelter || 'Masjid Jami Al-Ikhlas RW 03'}`
      : `📢 ${alert.titleEn || alert.titleId}\n${alert.messageEn || alert.messageId}\nShelter: ${alert.shelter || 'Al-Ikhlas Mosque'}`;

    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(alert.id);
      setTimeout(() => setCopiedId(null), 2500);
    } catch (e) {
      console.error(e);
    }
  };

  const statusText = {
    pending: isId ? 'Menunggu Konfirmasi SAR' : 'Pending SAR Confirmation',
    assigned: isId ? 'Ditugaskan ke Tim SAR' : 'Assigned to SAR',
    on_the_way: isId ? 'Tim SAR Menuju Lokasi' : 'SAR On The Way',
    in_progress: isId ? 'Sedang Ditangani' : 'In Progress',
    handled: isId ? 'Selesai Ditangani' : 'Handled'
  };

  return (
    <div id="sec-alerts" className="space-y-6 pb-20">

      {/* Editorial Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-forest-900/10 dark:border-white/10">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-forest-600 dark:text-forest-300">
            {isId ? 'Pusat Pesan & Notifikasi' : 'Messages & Notifications'}
          </span>
          <h1 className="mt-0.5 font-display text-3xl sm:text-4xl text-forest-950 dark:text-ivory-50">
            {isId ? (
              <>Peringatan & <em className="italic font-normal text-forest-600 dark:text-forest-300">Pembaruan</em></>
            ) : (
              <>Alerts & <em className="italic font-normal text-forest-600 dark:text-forest-300">Updates</em></>
            )}
          </h1>
          <p className="text-xs text-forest-700/90 dark:text-ivory-300 mt-0.5">
            {isId
              ? 'Peringatan banjir resmi wilayah Anda dan status permintaan bantuan darurat.'
              : 'Official neighborhood flood alerts and emergency help request updates.'}
          </p>
        </div>

        <button
          onClick={onToggleLang}
          className="self-start sm:self-auto px-3.5 py-2 rounded-xl glass-panel text-xs font-bold text-forest-800 dark:text-ivory-100 flex items-center gap-1.5 btn-tactile"
        >
          <Globe className="w-3.5 h-3.5 text-coral-500" />
          <span className="uppercase">{lang}</span>
        </button>
      </div>

      {userId && <PushNotificationSettings userId={userId} lang={lang} />}

      {/* Help Request Updates Section */}
      {helpRequests.length > 0 && (
        <section className="space-y-3" aria-label={isId ? 'Pembaruan Permintaan Bantuan' : 'Help Request Updates'}>
          <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-coral-700 dark:text-coral-300 flex items-center gap-2">
            <HeartHandshake className="w-4 h-4" />
            <span>{isId ? 'Pembaruan Permintaan Bantuan Anda' : 'Your Help Request Updates'}</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {helpRequests.slice(0, 4).map((req) => (
              <article key={req.id} className="glass-card-interactive rounded-2xl p-4 space-y-2 border-coral-200/60 dark:border-coral-800/50">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-forest-950 dark:text-ivory-50">
                    {req.area} · {req.rt}
                  </span>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                    req.status === 'handled'
                      ? 'bg-emerald-100 text-emerald-800'
                      : req.status === 'pending'
                        ? 'bg-amber-100 text-amber-900'
                        : 'bg-blue-100 text-blue-800'
                  }`}>
                    {statusText[req.status] || req.status}
                  </span>
                </div>
                {req.notes && (
                  <p className="text-xs text-forest-700 dark:text-ivory-200 line-clamp-2">"{req.notes}"</p>
                )}
                <p className="text-[11px] text-forest-600 dark:text-ivory-400 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  <span>{req.timestamp ? new Date(req.timestamp).toLocaleString(isId ? 'id-ID' : 'en-US') : '-'}</span>
                </p>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Flood Alerts Stream */}
      <section className="space-y-3.5" aria-label={isId ? 'Daftar Peringatan Banjir' : 'Flood Alerts'}>
        <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-forest-700 dark:text-forest-300">
          {isId ? `Riwayat Peringatan Banjir (${alerts.length})` : `Flood Alert History (${alerts.length})`}
        </h2>

        {alerts.length === 0 ? (
          <div className="py-14 text-center text-forest-600 dark:text-ivory-400 text-xs glass-panel rounded-3xl">
            <MessageSquare className="w-10 h-10 mx-auto mb-2 opacity-50 text-forest-600" />
            <p className="font-bold">{isId ? 'Belum ada peringatan darurat.' : 'No emergency alerts received.'}</p>
          </div>
        ) : (
          <div className="space-y-3.5">
            {alerts.map((alt) => {
              const isBahaya = alt.level === 'BAHAYA';
              const isSiaga = alt.level === 'SIAGA';
              const isWaspada = alt.level === 'WASPADA';

              const title = isId ? alt.titleId : (alt.titleEn || alt.titleId);
              const msg = isId ? alt.messageId : (alt.messageEn || alt.messageId);

              return (
                <article
                  key={alt.id}
                  className="glass-card-interactive rounded-3xl p-5 space-y-3"
                >
                  <div className="flex items-center justify-between text-[11px] font-bold text-forest-600 dark:text-ivory-400">
                    <span className={`px-3 py-0.5 rounded-full text-xs font-extrabold ${
                      isBahaya
                        ? 'bg-coral-600 text-ivory-50 shadow-glow-coral'
                        : isSiaga
                          ? 'bg-orange-500 text-ivory-50'
                          : isWaspada
                            ? 'bg-amber-400 text-forest-950'
                            : 'bg-forest-600 text-ivory-50'
                    }`}>
                      {alt.level}
                    </span>
                    <span className="font-mono">
                      {new Date(alt.timestamp).toLocaleString(isId ? 'id-ID' : 'en-US', {
                        day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
                      })}
                    </span>
                  </div>

                  <div className="text-sm sm:text-base font-bold text-forest-950 dark:text-ivory-50 leading-snug">
                    <div>{title}</div>
                    <div className="font-normal text-xs sm:text-sm text-forest-800 dark:text-ivory-200 mt-1">{msg}</div>
                  </div>

                  <div className="pt-3 border-t border-forest-900/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="text-[11px] text-forest-600 dark:text-ivory-300 flex items-center gap-1.5">
                      <Volume2 className="w-3.5 h-3.5 text-coral-500" />
                      <span>{isId ? 'Log peringatan dari Admin' : 'Alert log from Admin'}</span>
                    </div>

                    <button
                      onClick={() => handleCopy(alt)}
                      className="px-3.5 py-1.5 rounded-xl bg-ivory-200/80 dark:bg-forest-800 hover:bg-ivory-300 text-forest-900 dark:text-ivory-100 text-xs font-bold flex items-center gap-1.5 btn-tactile"
                    >
                      {copiedId === alt.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-forest-600" />
                          <span>{isId ? 'Tersalin' : 'Copied'}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-forest-600" />
                          <span>{isId ? 'Salin Pesan' : 'Copy Message'}</span>
                        </>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
