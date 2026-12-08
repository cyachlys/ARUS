import React, { useState } from 'react';
import { 
  CloudRain, Play, Pause, RotateCcw, AlertTriangle, Users, 
  Megaphone, Clock, CheckCircle2, ChevronRight, MessageSquare, 
  Sliders, Waves, ArrowUpRight, ShieldCheck, Info
} from 'lucide-react';
import { ALERT_LEVELS, DANGER_THRESHOLD_CM } from '../utils/alertRules';

export default function WaterMonitor({
  waterLevel,
  alertTier,
  timeToDanger,
  isRaining,
  onToggleRain,
  onChangeLevel,
  onResetLevel,
  stats,
  alertsFeed,
  onOpenWhatsAppPreview,
  lang
}) {
  const [sliderValue, setSliderValue] = useState(waterLevel);

  // Sync internal slider value if waterLevel changed from external rain simulation
  React.useEffect(() => {
    setSliderValue(waterLevel);
  }, [waterLevel]);

  const handleSliderChange = (e) => {
    const val = Number(e.target.value);
    setSliderValue(val);
    onChangeLevel(val);
  };

  // Water level percentage for gauge visualization (range 50 to 300 cm)
  const minCm = 50;
  const maxCm = 300;
  const clampedCm = Math.min(Math.max(waterLevel, minCm), maxCm);
  const fillPercentage = Math.round(((clampedCm - minCm) / (maxCm - minCm)) * 100);

  return (
    <div className="space-y-6 pb-24">
      
      {/* Station Overview & Status Card */}
      <section 
        className="bg-cream-card dark:bg-stone-900 rounded-3xl p-5 sm:p-7 border border-stone-200/80 dark:border-stone-800 shadow-card transition-all"
        aria-labelledby="station-heading"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-stone-100 dark:border-stone-800">
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-stone-100 dark:bg-stone-800 text-[11px] font-semibold text-stone-600 dark:text-stone-300 mb-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
              <span>{lang === 'id' ? 'Sensor IoT Real-Time (Simulasi)' : 'Real-Time IoT Sensor (Simulated)'}</span>
            </div>
            <h2 id="station-heading" className="text-xl sm:text-2xl font-bold tracking-tight text-ink dark:text-stone-100 heading-italic">
              Pos Pantau Ciliwung - Kampung Pulo
            </h2>
            <p className="text-xs sm:text-sm text-ink-muted dark:text-stone-400">
              {lang === 'id' 
                ? 'Stasiun Pemantau Debit Air Hulu & Hilir DKI Jakarta (Demo)' 
                : 'River Basin Early Monitoring Gauge Station (Demo)'}
            </p>
          </div>

          {/* Alert Status Badge */}
          <div className="flex sm:flex-col items-center sm:items-end justify-between">
            <span className="text-[11px] text-stone-500 dark:text-stone-400 uppercase tracking-wider font-semibold">
              {lang === 'id' ? 'Status Saat Ini' : 'Current Status'}
            </span>
            <div 
              className={`px-4 py-1.5 rounded-2xl text-xs sm:text-sm font-bold tracking-wide shadow-xs flex items-center gap-1.5 ${alertTier.badgeClass}`}
            >
              <AlertTriangle className="w-4 h-4" />
              <span>{lang === 'id' ? alertTier.labelId : alertTier.labelEn}</span>
            </div>
          </div>
        </div>

        {/* Gauge & Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pt-6 items-center">
          
          {/* Visual Water Gauge Column */}
          <div className="md:col-span-5 flex flex-col items-center justify-center">
            <div 
              className="relative w-44 h-64 sm:w-48 sm:h-72 rounded-3xl bg-stone-100 dark:bg-stone-800/80 border-4 border-stone-200 dark:border-stone-700 overflow-hidden flex flex-col justify-end shadow-inner"
              role="img"
              aria-label={`Water level gauge: ${waterLevel} centimeters, status ${alertTier.labelEn}`}
            >
              {/* Threshold benchmark markings */}
              <div className="absolute inset-0 flex flex-col justify-between p-3 pointer-events-none z-20 text-[10px] font-mono font-bold text-stone-500 dark:text-stone-400">
                <div className="flex justify-between items-center border-b border-red-400/80 text-red-600 dark:text-red-400">
                  <span>250 cm (Bahaya)</span>
                  <span>100%</span>
                </div>
                <div className="flex justify-between items-center border-b border-orange-400/80 text-orange-600 dark:text-orange-400">
                  <span>200 cm (Siaga)</span>
                  <span>60%</span>
                </div>
                <div className="flex justify-between items-center border-b border-amber-400/80 text-amber-600 dark:text-amber-400">
                  <span>150 cm (Waspada)</span>
                  <span>40%</span>
                </div>
                <div className="flex justify-between items-center border-b border-emerald-400/80 text-emerald-600 dark:text-emerald-400">
                  <span>Normal (&lt;150cm)</span>
                  <span>0%</span>
                </div>
              </div>

              {/* Water Liquid Fill with dynamic color and wave */}
              <div 
                className="w-full transition-all duration-700 ease-out relative overflow-hidden flex items-start justify-center"
                style={{ 
                  height: `${fillPercentage}%`,
                  backgroundColor: alertTier.gaugeColor,
                  opacity: 0.88
                }}
              >
                {/* Visual wavy surface effect */}
                <div className="w-[200%] h-4 bg-white/30 absolute top-0 left-0 water-wave rounded-full blur-[1px]"></div>
                <div className="pt-2 text-white font-black text-xs drop-shadow-sm flex items-center gap-1">
                  <Waves className="w-3.5 h-3.5" />
                  <span>{waterLevel} cm</span>
                </div>
              </div>
            </div>

            {/* Current Reading Label */}
            <div className="mt-3 text-center">
              <span className="text-3xl sm:text-4xl font-extrabold tracking-tight text-ink dark:text-white">
                {waterLevel}
              </span>
              <span className="text-base font-semibold text-stone-500 dark:text-stone-400 ml-1.5">
                cm
              </span>
              <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                {lang === 'id' ? 'Ketinggian Permukaan Air' : 'Water Surface Level'}
              </p>
            </div>
          </div>

          {/* Time to Danger & Success Indicator Window */}
          <div className="md:col-span-7 space-y-4">
            
            {/* 30-Minute Safety Indicator Card (Course Success Target) */}
            <div 
              className={`p-4 sm:p-5 rounded-2xl border transition-all ${
                timeToDanger.isDangerReached 
                  ? 'bg-red-50 dark:bg-red-950/40 border-red-300 dark:border-red-800'
                  : timeToDanger.isMoreThan30Mins
                    ? 'bg-emerald-50/90 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800'
                    : 'bg-amber-50 dark:bg-amber-950/30 border-amber-300 dark:border-amber-700'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className={`p-2.5 rounded-xl ${
                  timeToDanger.isDangerReached
                    ? 'bg-red-500 text-white'
                    : timeToDanger.isMoreThan30Mins
                      ? 'bg-emerald-500 text-white'
                      : 'bg-amber-500 text-white'
                }`}>
                  <Clock className="w-5 h-5" />
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-ink dark:text-white">
                      {lang === 'id' ? 'Jendela Waktu Keselamatan (Target 30 Menit)' : 'Safety Evacuation Window (30-Min Target)'}
                    </h3>
                    <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-full bg-white/80 dark:bg-stone-800 border border-black/5 dark:border-white/10">
                      {timeToDanger.isDangerReached ? '0 min' : `~${timeToDanger.minutesRemaining} min`}
                    </span>
                  </div>

                  <p className="text-xs mt-1 text-stone-700 dark:text-stone-300 leading-relaxed">
                    {lang === 'id' ? timeToDanger.statusTextId : timeToDanger.statusTextEn}
                  </p>

                  {/* Indicator alignment to proposal KPI */}
                  <div className="mt-2.5 pt-2 border-t border-black/5 dark:border-white/10 flex items-center gap-1.5 text-[11px] font-semibold text-stone-600 dark:text-stone-300">
                    <CheckCircle2 className={`w-3.5 h-3.5 ${timeToDanger.isMoreThan30Mins ? 'text-emerald-600' : 'text-amber-600'}`} />
                    <span>
                      {lang === 'id' 
                        ? 'Indikator Sukses: ≥90% warga menerima peringatan ≥30 menit sebelum banjir tiba.' 
                        : 'Success Indicator: ≥90% residents warned ≥30 mins prior to flood arrival.'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Inclusion Routing Summary Breakdown */}
            <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200/70 dark:border-stone-700/60">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs font-bold text-ink dark:text-stone-200 flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-brand-orange" />
                  {lang === 'id' ? 'Penyaluran Peringatan Inklusif' : 'Inclusive Alert Distribution'}
                </span>
                <span className="text-[11px] text-stone-500 dark:text-stone-400">
                  {lang === 'id' ? `Total Terdaftar: ${stats.total}` : `Total Registered: ${stats.total}`}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {/* Digital Direct Routing */}
                <div className="p-2.5 rounded-xl bg-white dark:bg-stone-800 border border-stone-200/60 dark:border-stone-700">
                  <div className="text-[11px] text-stone-500 dark:text-stone-400 flex items-center gap-1">
                    <MessageSquare className="w-3.5 h-3.5 text-emerald-500" />
                    <span>WhatsApp / App</span>
                  </div>
                  <div className="text-lg font-bold text-ink dark:text-white mt-0.5">
                    {stats.digitalDirectCount} <span className="text-xs font-normal text-stone-500">warga</span>
                  </div>
                </div>

                {/* Physical Loudspeaker + RT/RW Routing */}
                <div className="p-2.5 rounded-xl bg-white dark:bg-stone-800 border border-brand-orange/40 dark:border-brand-orange/30 bg-orange-50/20">
                  <div className="text-[11px] text-brand-orange font-medium flex items-center gap-1">
                    <Megaphone className="w-3.5 h-3.5 text-brand-orange" />
                    <span>Pengeras & RT/RW</span>
                  </div>
                  <div className="text-lg font-bold text-ink dark:text-white mt-0.5">
                    {stats.loudspeakerAndLeaderRoutingCount} <span className="text-xs font-normal text-stone-500">warga</span>
                  </div>
                </div>
              </div>

              <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-2 leading-tight">
                {lang === 'id'
                  ? 'Warga lansia, disabilitas, atau tanpa gawai otomatis diarahkan ke pengeras suara & kunjungan kader RT.'
                  : 'Vulnerable residents are routed to neighborhood loudspeakers and door-to-door RT visits.'}
              </p>
            </div>

            {/* Quick Trigger WhatsApp Simulation Button */}
            <button
              onClick={() => onOpenWhatsAppPreview({
                stationName: 'Pos Pantau Kali Ciliwung - Kampung Pulo (Demo)',
                waterLevel,
                tier: alertTier,
                timeToDanger,
                timestamp: new Date().toISOString()
              })}
              className="w-full py-2.5 px-4 rounded-xl bg-[#075E54] hover:bg-[#064e46] text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 shadow-sm transition-all focus-visible:ring-2"
            >
              <MessageSquare className="w-4 h-4 text-emerald-200" />
              <span>
                {lang === 'id' 
                  ? `Lihat Pratinjau Pesan Siaran WhatsApp (${alertTier.labelId})` 
                  : `View WhatsApp Broadcast Message Preview (${alertTier.labelEn})`}
              </span>
            </button>

          </div>

        </div>

      </section>

      {/* Sensor Simulation Control Panel */}
      <section 
        className="bg-cream-card dark:bg-stone-900 rounded-3xl p-5 sm:p-6 border border-stone-200/80 dark:border-stone-800 shadow-card"
        aria-labelledby="simulator-heading"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-brand-orange" />
            <h3 id="simulator-heading" className="text-base font-bold text-ink dark:text-stone-100">
              {lang === 'id' ? 'Panel Kontrol Simulasi Sensor IoT' : 'IoT Sensor Simulation Control'}
            </h3>
          </div>
          <span className="text-xs text-stone-500 dark:text-stone-400 font-mono">
            {lang === 'id' ? 'Mode Evaluasi Tugas' : 'Assignment Testing Mode'}
          </span>
        </div>

        {/* Primary Simulation Action Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
          <button
            onClick={onToggleRain}
            className={`py-3 px-4 rounded-2xl text-sm font-bold flex items-center justify-center gap-2 transition-all shadow-soft focus-visible:ring-2 ${
              isRaining
                ? 'bg-amber-500 hover:bg-amber-600 text-white animate-pulse'
                : 'bg-gradient-to-r from-[#FFA872] to-[#EF6363] hover:opacity-95 text-white'
            }`}
          >
            {isRaining ? (
              <>
                <Pause className="w-4 h-4" />
                <span>{lang === 'id' ? 'Jeda Simulasi Hujan Deras' : 'Pause Heavy Rain Simulation'}</span>
              </>
            ) : (
              <>
                <CloudRain className="w-4 h-4" />
                <span>{lang === 'id' ? 'Mulai Simulasi Hujan Deras' : 'Start Heavy Rain Simulation'}</span>
              </>
            )}
          </button>

          <button
            onClick={onResetLevel}
            className="py-3 px-4 rounded-2xl text-sm font-semibold bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-ink dark:text-stone-200 flex items-center justify-center gap-2 transition-all focus-visible:ring-2"
          >
            <RotateCcw className="w-4 h-4 text-stone-500" />
            <span>{lang === 'id' ? 'Reset ke Normal (95 cm)' : 'Reset to Normal (95 cm)'}</span>
          </button>
        </div>

        {/* Manual Slider Control */}
        <div className="space-y-2 pt-2 border-t border-stone-100 dark:border-stone-800">
          <div className="flex items-center justify-between text-xs font-semibold text-stone-600 dark:text-stone-300">
            <span>{lang === 'id' ? 'Atur Ketinggian Manual:' : 'Manual Water Level Slider:'}</span>
            <span className="font-mono text-ink dark:text-white font-bold">{sliderValue} cm</span>
          </div>
          
          <input
            type="range"
            min={50}
            max={300}
            step={1}
            value={sliderValue}
            onChange={handleSliderChange}
            className="w-full h-2.5 bg-stone-200 dark:bg-stone-700 rounded-lg appearance-none cursor-pointer accent-[#EF6363] focus-visible:ring-2"
            aria-label="Manual water level slider in centimeters"
          />

          <div className="flex justify-between text-[10px] text-stone-400 font-mono">
            <span>50 cm</span>
            <span>150 cm (Waspada)</span>
            <span>200 cm (Siaga)</span>
            <span>250 cm (Bahaya)</span>
            <span>300 cm</span>
          </div>
        </div>

        {/* Fast Benchmark Jump Buttons for Easy Professor / Evaluator Grading */}
        <div className="mt-4 pt-3 border-t border-stone-100 dark:border-stone-800 flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-semibold text-stone-500 dark:text-stone-400">
            {lang === 'id' ? 'Uji Cepat Ambang Batas:' : 'Quick Threshold Jumps:'}
          </span>
          <button
            onClick={() => onChangeLevel(120)}
            className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 hover:opacity-80 transition-opacity"
          >
            120 cm (Normal)
          </button>
          <button
            onClick={() => onChangeLevel(170)}
            className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 hover:opacity-80 transition-opacity"
          >
            170 cm (Waspada)
          </button>
          <button
            onClick={() => onChangeLevel(220)}
            className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-orange-100 dark:bg-orange-950/60 text-orange-950 dark:text-orange-200 hover:opacity-80 transition-opacity"
          >
            220 cm (Siaga)
          </button>
          <button
            onClick={() => onChangeLevel(265)}
            className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-red-100 dark:bg-red-950/60 text-red-900 dark:text-red-200 hover:opacity-80 transition-opacity"
          >
            265 cm (Bahaya)
          </button>
        </div>
      </section>

      {/* Alerts Sent Live Feed */}
      <section 
        className="bg-cream-card dark:bg-stone-900 rounded-3xl p-5 sm:p-6 border border-stone-200/80 dark:border-stone-800 shadow-card"
        aria-labelledby="feed-heading"
      >
        <div className="flex items-center justify-between pb-3 border-b border-stone-100 dark:border-stone-800 mb-4">
          <div className="flex items-center gap-2">
            <h3 id="feed-heading" className="text-base font-bold text-ink dark:text-stone-100">
              {lang === 'id' ? 'Riwayat Notifikasi Terkirim' : 'Alerts Sent Feed'}
            </h3>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300">
              {alertsFeed.length}
            </span>
          </div>

          <span className="text-[11px] text-stone-400">
            {lang === 'id' ? 'Tersimpan otomatis' : 'Persisted automatically'}
          </span>
        </div>

        {alertsFeed.length === 0 ? (
          <div className="py-8 text-center text-stone-400 text-xs">
            <Info className="w-6 h-6 mx-auto mb-1.5 opacity-50" />
            <p>{lang === 'id' ? 'Belum ada peringatan yang terpicu.' : 'No alerts triggered yet.'}</p>
            <p className="text-[11px] mt-0.5">
              {lang === 'id' 
                ? 'Gunakan tombol simulasi hujan atau slider untuk menaikkan air ke level Waspada/Siaga/Bahaya.' 
                : 'Use rain simulation or slider to raise water level to Watch/Alert/Danger.'}
            </p>
          </div>
        ) : (
          <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
            {alertsFeed.map((alert) => (
              <div
                key={alert.id}
                className="p-3 rounded-2xl bg-white dark:bg-stone-800/80 border border-stone-200/60 dark:border-stone-700 flex items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-3">
                  <div className={`w-2.5 h-10 rounded-full flex-shrink-0 ${
                    alert.tier?.id === 'BAHAYA' 
                      ? 'bg-red-500' 
                      : alert.tier?.id === 'SIAGA' 
                        ? 'bg-orange-500' 
                        : alert.tier?.id === 'WASPADA' 
                          ? 'bg-amber-400' 
                          : 'bg-emerald-500'
                  }`} />
                  <div>
                    <div className="font-bold text-ink dark:text-white flex items-center gap-1.5">
                      <span>{alert.tier?.labelId || alert.tier?.labelEn} ({alert.waterLevel} cm)</span>
                    </div>
                    <p className="text-[11px] text-stone-500 dark:text-stone-400">
                      {new Date(alert.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })} • {alert.recipientsCount || stats.total} warga ternotifikasi ({alert.routedSpecialCount || stats.loudspeakerAndLeaderRoutingCount} via pengeras/RT)
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => onOpenWhatsAppPreview(alert)}
                  className="px-2.5 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 dark:bg-stone-700 dark:hover:bg-stone-600 text-stone-700 dark:text-stone-200 text-[11px] font-semibold flex items-center gap-1 flex-shrink-0 transition-colors"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="hidden sm:inline">{lang === 'id' ? 'Pratinjau WA' : 'WA Preview'}</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

    </div>
  );
}
