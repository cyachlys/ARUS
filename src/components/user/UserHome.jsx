import React, { useCallback, useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import CommunityReportModal from './CommunityReportModal';
import IndonesiaWeatherMap from '../IndonesiaWeatherMap';
import { DEFAULT_SHELTERS } from '../../data/store';
import {
  ShieldCheck, AlertTriangle, AlertCircle,
  HeartHandshake, CheckCircle2, Clock, MapPin, ArrowRight,
  HelpCircle, Navigation, Radio, ShieldAlert, Camera
} from 'lucide-react';

export default function UserHome({
  user,
  waterLevel,
  alertTier,
  timeToDanger,
  onMarkSafe,
  onRequestHelp,
  onSubmitFloodReport,
  onOpenShelters,
  onOpenTutorial,
  shelters = DEFAULT_SHELTERS,
  lang = 'id'
}) {
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [showFloodModal, setShowFloodModal] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState('');
  const isId = lang === 'id';

  const handleSafeClick = async () => {
    const result = await onMarkSafe();
    if (!result) {
      setFeedbackMsg(
        isId
          ? 'Gagal memperbarui status. Silakan coba lagi.'
          : 'Failed to update status. Please try again.'
      );
      return;
    }
    setFeedbackMsg(isId ? 'Status tersimpan: Anda dalam kondisi Aman.' : 'Status saved: You are marked Safe.');
    setTimeout(() => setFeedbackMsg(''), 4000);
  };

  const handleHelpSubmit = async (payload) => {
    const result = await onRequestHelp(payload);
    if (!result) throw new Error('Gagal mengirim permintaan bantuan. Silakan coba lagi.');
    setFeedbackMsg(isId ? 'Permintaan bantuan terkirim ke Admin dan Tim SAR.' : 'Help request sent to Admin and SAR Team.');
    setTimeout(() => setFeedbackMsg(''), 5000);
    return result;
  };

  const nearestShelter = shelters[0] || DEFAULT_SHELTERS[0];
  const levelPct = Math.min(100, Math.max(8, Math.round(((waterLevel - 40) / 260) * 100)));

  return (
    <div id="sec-home" className="space-y-4 sm:space-y-6 pb-4">
      <EmergencyTracking user={user} lang={lang} />

      {/* Confirmation Feedback Banner */}
      {feedbackMsg && (
        <div className="p-3.5 rounded-2xl bg-forest-700 text-ivory-50 text-xs font-bold flex items-center justify-between shadow-card-lift border border-forest-500/40 animate-in">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-forest-200 shrink-0" />
            <span>{feedbackMsg}</span>
          </div>
          <button onClick={() => setFeedbackMsg('')} className="text-ivory-200 hover:text-white font-bold px-2">×</button>
        </div>
      )}

      {/* Editorial Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5">
        <div>
          <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.16em] text-forest-600 dark:text-forest-300">
            {isId ? 'Beranda Pemantauan Warga' : 'Resident Monitoring Home'}
          </span>
          <h1 className="mt-0.5 font-display text-2xl sm:text-4xl text-forest-950 dark:text-ivory-50">
            {isId ? 'Halo,' : 'Hello,'}{' '}
            <em className="italic font-normal text-forest-600 dark:text-forest-300">{user?.name || 'Warga'}</em>
          </h1>
          <p className="text-xs text-forest-700/90 dark:text-ivory-300 mt-0.5">
            {isId ? 'Wilayah:' : 'Area:'}{' '}
            <strong className="text-forest-950 dark:text-ivory-100">{user?.area || 'RW 03'} · {user?.rt || 'RT 01'}</strong>
          </p>
        </div>

        <button
          onClick={onOpenTutorial}
          className="self-start sm:self-auto px-3 py-1.5 rounded-xl glass-panel text-xs text-forest-800 dark:text-ivory-100 hover:border-coral-300 font-semibold flex items-center gap-1.5 btn-tactile"
        >
          <HelpCircle className="w-3.5 h-3.5 text-coral-500" />
          <span>{isId ? 'Panduan Cepat' : 'Quick Guide'}</span>
        </button>
      </div>

      {/* TOP BENTO GRID: Flood Status + Actions & Shelter */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">

        {/* Flood Status & River Water Level Card */}
        <section
          className={`lg:col-span-7 rounded-2xl sm:rounded-3xl p-4.5 sm:p-7 border shadow-glass transition-all duration-300 relative overflow-hidden flex flex-col justify-between ${alertTier.bgClass}`}
          aria-label="Status Ketinggian Air Sungai Wilayah Anda"
        >
          <div className="absolute -top-16 -right-16 w-52 h-52 bg-white/30 dark:bg-black/20 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.14em] font-bold opacity-80">
                  {isId ? 'Tinggi Muka Air Sungai' : 'River Water Level'}
                </span>
                <div className="flex flex-wrap items-center gap-2.5 mt-1.5">
                  <span className="text-3xl sm:text-5xl font-extrabold font-mono tracking-tight">
                    {waterLevel} <span className="text-base sm:text-lg font-semibold opacity-75">cm</span>
                  </span>
                  <span className={`px-3 py-0.5 sm:px-3.5 sm:py-1 rounded-full text-[11px] sm:text-xs font-extrabold tracking-wide ${alertTier.badgeClass}`}>
                    {alertTier.labelId.toUpperCase()}
                  </span>
                </div>
              </div>

              <div className="w-13 h-13 rounded-2xl glass-panel flex items-center justify-center shrink-0">
                {alertTier.id === 'BAHAYA' ? (
                  <AlertCircle className="w-7 h-7 text-coral-600 animate-pulse" />
                ) : alertTier.id === 'SIAGA' ? (
                  <AlertTriangle className="w-7 h-7 text-orange-600" />
                ) : alertTier.id === 'WASPADA' ? (
                  <AlertTriangle className="w-7 h-7 text-amber-500" />
                ) : (
                  <ShieldCheck className="w-7 h-7 text-forest-600 dark:text-forest-300" />
                )}
              </div>
            </div>

            {/* Subtle Water Level Meter */}
            <div className="space-y-1.5">
              <div className="h-2.5 w-full rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{ width: `${levelPct}%`, backgroundColor: alertTier.colorHex }}
                />
              </div>
              <div className="flex justify-between text-[10px] font-mono opacity-75">
                <span>Normal</span>
                <span>Waspada</span>
                <span>Siaga</span>
                <span>Bahaya</span>
              </div>
            </div>

            {/* Action Instruction */}
            <div className="p-4 rounded-2xl glass-panel space-y-1">
              <div className="text-[10px] font-bold uppercase tracking-wider opacity-75">
                {isId ? 'Tindakan Anda Sekarang' : 'Recommended Action'}
              </div>
              <p className="text-sm sm:text-base font-bold leading-snug">
                {isId ? alertTier.actionId : alertTier.actionEn}
              </p>
            </div>
          </div>

          <div className="relative z-10 flex items-center gap-2 text-xs font-semibold pt-4 mt-4 border-t border-black/10 dark:border-white/10">
            <Clock className="w-4 h-4 text-coral-600 dark:text-coral-400 shrink-0" />
            <span>{isId ? timeToDanger.shortLabelId : timeToDanger.shortLabelEn}</span>
          </div>
        </section>

        {/* Right Column: Safety Actions, Community Report, Nearest Shelter */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-4">

          {/* Saya Aman & Butuh Bantuan */}
          <section className="glass-panel rounded-3xl p-5 space-y-3" aria-label="Aksi Keamanan Warga">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl text-forest-950 dark:text-ivory-50">
                {isId ? <>Status <em className="italic font-normal text-forest-600 dark:text-forest-300">Keluarga</em></> : <>Household <em className="italic font-normal text-forest-600 dark:text-forest-300">Status</em></>}
              </h2>
              <span className="text-[11px] font-semibold text-forest-600 dark:text-ivory-300">
                {isId ? 'Respon Cepat' : 'Quick Action'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-3">
              <button
                onClick={handleSafeClick}
                className="py-3.5 px-4 rounded-2xl bg-forest-600 hover:bg-forest-700 text-ivory-50 text-sm font-bold shadow-glow-forest flex items-center justify-center gap-2 touch-target btn-tactile"
              >
                <CheckCircle2 className="w-5 h-5 text-forest-200" />
                <span>{isId ? 'Saya Aman' : 'I am Safe'}</span>
              </button>

              <button
                onClick={() => setShowHelpModal(true)}
                className="py-3.5 px-4 rounded-2xl bg-coral-500 hover:bg-coral-600 text-ivory-50 text-sm font-bold shadow-glow-coral flex items-center justify-center gap-2 touch-target btn-tactile"
              >
                <HeartHandshake className="w-5 h-5 text-coral-100" />
                <span>{isId ? 'Butuh Bantuan' : 'Need Help'}</span>
              </button>
            </div>
          </section>

          {/* Community Flood Report Trigger */}
          <button
            onClick={() => setShowFloodModal(true)}
            className="w-full p-4.5 rounded-3xl glass-card-interactive border-amber-300/60 dark:border-amber-700/50 text-left flex items-center justify-between gap-3"
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
                <Camera className="w-5 h-5" />
              </div>
              <div>
                <strong className="block text-sm font-bold text-forest-950 dark:text-ivory-50">
                  {isId ? 'Laporkan Kondisi Banjir' : 'Community Flood Report'}
                </strong>
                <span className="text-xs text-forest-700/85 dark:text-ivory-300 leading-snug block mt-0.5">
                  {isId
                    ? 'Kirim foto & kondisi lapangan untuk diverifikasi Admin.'
                    : 'Submit photos & field conditions for Admin verification.'}
                </span>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-amber-700 dark:text-amber-300 shrink-0" />
          </button>

          {/* Nearest Evacuation Shelter */}
          <div className="p-4.5 rounded-3xl glass-card-interactive flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-2xl bg-forest-100 dark:bg-forest-900/60 text-forest-700 dark:text-forest-300 flex items-center justify-center flex-shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-bold uppercase tracking-wider text-forest-600 dark:text-forest-300">
                  {isId ? 'Posko Evakuasi Terdekat' : 'Nearest Safe Shelter'}
                </div>
                <div className="text-sm font-bold text-forest-950 dark:text-ivory-50 truncate">
                  {nearestShelter.name}
                </div>
                <div className="text-xs text-forest-700/85 dark:text-ivory-300 truncate">
                  {nearestShelter.address} · {nearestShelter.elevation}
                </div>
              </div>
            </div>

            <button
              onClick={onOpenShelters}
              className="px-3.5 py-2 rounded-xl bg-forest-50 hover:bg-forest-100 dark:bg-forest-800 text-xs font-bold text-forest-800 dark:text-ivory-100 flex items-center gap-1 flex-shrink-0 btn-tactile border border-forest-200/70 dark:border-forest-700"
            >
              <span>{isId ? 'Lihat' : 'View'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* SIGNATURE FEATURE: INTERACTIVE INDONESIA BMKG MAP */}
      <IndonesiaWeatherMap lang={lang} audience="user" />

      {showHelpModal && (
        <CommunityReportModal
          mode="help"
          user={user}
          lang={lang}
          onClose={() => setShowHelpModal(false)}
          onSubmit={handleHelpSubmit}
        />
      )}
      {showFloodModal && (
        <CommunityReportModal
          mode="flood"
          user={user}
          lang={lang}
          onClose={() => setShowFloodModal(false)}
          onSubmit={async (payload) => {
            const result = await onSubmitFloodReport(payload);
            if (!result) throw new Error('Laporan gagal dikirim.');
            setFeedbackMsg(
              isId
                ? 'Laporan kondisi banjir terkirim dan menunggu verifikasi Admin.'
                : 'Flood report submitted and awaiting Admin verification.'
            );
            setTimeout(() => setFeedbackMsg(''), 5000);
            return result;
          }}
        />
      )}
    </div>
  );
}

function EmergencyTracking({ user, lang = 'id' }) {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const isId = lang === 'id';

  const load = useCallback(async () => {
    if (!supabase || !user?.id) { setLoading(false); return; }
    const { data, error: queryError } = await supabase
      .from('help_requests')
      .select('*')
      .eq('user_id', user.id)
      .order('timestamp', { ascending: false })
      .limit(5);
    if (queryError) setError(queryError.message);
    else { setRequests(data || []); setError(''); }
    setLoading(false);
  }, [user?.id]);

  useEffect(() => {
    load();
    if (!supabase || !user?.id) return undefined;
    const channel = supabase
      .channel(`user-help-tracking-${user.id}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'help_requests', filter: `user_id=eq.${user.id}` }, load)
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [load, user?.id]);

  const active = requests.filter((r) => r.status !== 'handled');
  const visibleRequests = requests.slice(0, 3);
  if (loading || (!visibleRequests.length && !error)) return null;

  const labels = {
    pending: isId ? 'Menunggu konfirmasi Tim SAR' : 'Waiting for SAR confirmation',
    assigned: isId ? 'Permintaan dikonfirmasi Tim SAR' : 'Confirmed by SAR team',
    on_the_way: isId ? 'Tim SAR sedang menuju lokasimu' : 'SAR team is on the way',
    in_progress: isId ? 'Tim SAR sedang melakukan penanganan' : 'SAR team is assisting',
    handled: isId ? 'Penanganan selesai' : 'Assistance completed'
  };
  const stages = ['pending', 'assigned', 'on_the_way', 'in_progress', 'handled'];

  return (
    <section className="glass-panel rounded-3xl border-coral-300/70 dark:border-coral-800/70 p-5 sm:p-6 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-coral-600 dark:text-coral-300">
            Emergency Help Tracking
          </p>
          <h3 className="font-display text-2xl text-forest-950 dark:text-ivory-50">
            {isId ? 'Perkembangan Bantuan Anda' : 'Your Rescue Progress'}
          </h3>
        </div>
        <span className="rounded-full bg-coral-100 dark:bg-coral-950/60 px-3 py-1 text-xs font-bold text-coral-800 dark:text-coral-200">
          {active.length} {isId ? 'aktif' : 'active'}
        </span>
      </div>

      {error && <p role="alert" className="text-xs text-coral-700">{isId ? 'Gagal memuat tracking:' : 'Tracking load failed:'} {error}</p>}

      {visibleRequests.map((request) => {
        const index = Math.max(0, stages.indexOf(request.status));
        const hasLocation = request.sar_latitude != null && request.sar_longitude != null;
        const lastUpdate = request.sar_location_updated_at ? new Date(request.sar_location_updated_at) : null;
        const fresh = lastUpdate && Date.now() - lastUpdate.getTime() < 120000;

        return (
          <article key={request.id} className="rounded-2xl bg-white/70 dark:bg-white/5 border border-forest-900/10 dark:border-white/10 p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-bold text-sm text-forest-950 dark:text-ivory-50">{labels[request.status] || request.status}</p>
                <p className="text-[11px] text-forest-600 dark:text-ivory-300">
                  {request.area} · {request.rt} · {request.timestamp ? new Date(request.timestamp).toLocaleString(isId ? 'id-ID' : 'en-US') : ''}
                </p>
              </div>
              <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                request.status === 'handled'
                  ? 'bg-emerald-100 text-emerald-800'
                  : request.status === 'in_progress' || request.status === 'on_the_way'
                    ? 'bg-amber-100 text-amber-900'
                    : 'bg-blue-100 text-blue-800'
              }`}>
                {request.status.replace(/_/g, ' ').toUpperCase()}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              {stages.map((stage, i) => (
                <div key={stage} className={`h-1.5 flex-1 rounded-full ${i <= index ? 'bg-forest-600' : 'bg-forest-200 dark:bg-forest-800'}`} />
              ))}
            </div>

            {hasLocation ? (
              <div className="rounded-xl border border-blue-200 dark:border-blue-900 bg-blue-50/80 dark:bg-blue-950/30 p-3 space-y-2">
                <div className="flex items-center gap-2 text-sm font-bold text-blue-950 dark:text-blue-100">
                  <Navigation className="w-4 h-4" />
                  <span>{isId ? 'Lokasi terakhir Tim SAR' : 'Last SAR team location'}</span>
                  <span className={`ml-auto text-[10px] ${fresh ? 'text-emerald-700' : 'text-amber-700'}`}>
                    {fresh ? (isId ? 'Terbaru' : 'Live update') : (isId ? 'Mungkin sudah berubah' : 'May be outdated')}
                  </span>
                </div>
                <div className="overflow-hidden rounded-xl border border-blue-200 dark:border-blue-900">
                  <iframe
                    title={isId ? 'Peta posisi Tim SAR' : 'SAR team location map'}
                    src={`https://maps.google.com/maps?q=${request.sar_latitude},${request.sar_longitude}&z=15&output=embed`}
                    className="w-full h-40 border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
                <a className="text-xs font-bold underline text-blue-800 dark:text-blue-200" href={`https://www.google.com/maps?q=${request.sar_latitude},${request.sar_longitude}`} target="_blank" rel="noreferrer">
                  {isId ? 'Buka peta lebih besar' : 'Open larger map'}
                </a>
              </div>
            ) : (
              <p className="text-xs text-forest-600 dark:text-ivory-300 flex items-center gap-2">
                <Radio className="w-4 h-4" />
                {isId ? 'Posisi GPS Tim SAR belum dibagikan.' : 'SAR team GPS location has not been shared yet.'}
              </p>
            )}

            {['on_the_way', 'in_progress'].includes(request.status) && (
              <div className="rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50/90 dark:bg-amber-950/30 p-3 space-y-1.5">
                <p className="flex items-center gap-2 text-xs font-extrabold text-amber-950 dark:text-amber-100">
                  <ShieldAlert className="w-4 h-4" />
                  {isId ? 'Tetap jaga keselamatan sambil menunggu' : 'Stay safe while waiting'}
                </p>
                <ul className="list-disc pl-5 text-[11px] leading-relaxed text-amber-950 dark:text-amber-100 space-y-0.5">
                  {(isId
                    ? ['Tetap di tempat yang relatif aman dan lebih tinggi.', 'Jangan menerobos arus banjir.', 'Jauhi kabel listrik dan peralatan yang terendam.', 'Jaga HP tetap aktif.']
                    : ['Stay in a safe, higher place.', 'Do not walk or drive through floodwater.', 'Stay away from power lines.', 'Keep your phone active.']
                  ).map((t) => <li key={t}>{t}</li>)}
                </ul>
              </div>
            )}
          </article>
        );
      })}
    </section>
  );
}
