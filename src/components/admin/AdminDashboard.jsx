import React, { useState, useEffect } from 'react';
import IncidentReportsPanel from '../IncidentReportsPanel';
import IndonesiaWeatherMap from '../IndonesiaWeatherMap';
import {
  Sliders, CloudRain, Pause, RotateCcw,
  Clock, CheckCircle2, Waves
} from 'lucide-react';

export default function AdminDashboard({
  waterLevel,
  alertTier,
  timeToDanger,
  isRaining,
  onToggleRain,
  onStartSimulation,
  onStopSimulation,
  onChangeLevel,
  onResetLevel,
  thresholds,
  metrics,
  lang = 'id'
}) {
  const [sliderVal, setSliderVal] = useState(waterLevel);
  const [bmkgData, setBmkgData] = useState(null);
  const [bmkgLoading, setBmkgLoading] = useState(true);
  const [bmkgError, setBmkgError] = useState('');
  const [bmkgMode, setBmkgMode] = useState('real');
  const [simulation, setSimulation] = useState({ condition: 'Hujan Ringan', temperature: 27, rainfall: 5, humidity: 85 });

  useEffect(() => {
    setSliderVal(waterLevel);
  }, [waterLevel]);

  // Mengambil prakiraan cuaca BMKG untuk Mekarmukti, Cikarang Utara.
  useEffect(() => {
    if (bmkgMode !== 'real') return;

    let isMounted = true;

    const fetchBMKG = async () => {
      try {
        if (isMounted) {
          setBmkgLoading(true);
          setBmkgError('');
        }

        const response = await fetch(
          'https://api.bmkg.go.id/publik/prakiraan-cuaca?adm4=32.16.09.2010'
        );

        if (!response.ok) {
          throw new Error(`Permintaan BMKG gagal (${response.status})`);
        }

        const result = await response.json();
        const forecasts = (result.data || [])
          .flatMap((item) => item.cuaca || [])
          .flat()
          .filter(Boolean)
          .sort(
            (a, b) =>
              new Date(a.local_datetime) - new Date(b.local_datetime)
          );

        const now = new Date();
        const nextForecast = forecasts.find(
          (item) => new Date(item.local_datetime) >= now
        );

        if (!nextForecast) {
          throw new Error('Prakiraan cuaca BMKG belum tersedia.');
        }

        if (isMounted) {
          setBmkgData({
            location: result.lokasi?.desa || 'Mekarmukti',
            temperature: nextForecast.t,
            condition: nextForecast.weather_desc || nextForecast.weather_desc_en || 'Tidak diketahui',
            rainfall: nextForecast.tp,
            humidity: nextForecast.hu,
            time: nextForecast.local_datetime
          });
        }
      } catch (error) {
        if (isMounted) setBmkgError(error.message || 'Gagal mengambil data BMKG.');
      } finally {
        if (isMounted) setBmkgLoading(false);
      }
    };

    fetchBMKG();
    const intervalId = setInterval(fetchBMKG, 30 * 60 * 1000);

    return () => {
      isMounted = false;
      clearInterval(intervalId);
    };
  }, [bmkgMode]);

  const handleSlider = (e) => {
    const val = Number(e.target.value);
    setSliderVal(val);
    onChangeLevel(val);
  };

  const minCm = 50;
  const maxCm = 300;
  const clamped = Math.min(Math.max(waterLevel, minCm), maxCm);
  const fillPct = Math.round(((clamped - minCm) / (maxCm - minCm)) * 100);

  return (
    <div id="sec-dashboard" className="space-y-6 pb-24">

      {/* Hero Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-forest-900/10 dark:border-white/10">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-forest-600 dark:text-forest-300">
            {lang === 'id' ? 'Pusat Kendali Wilayah' : 'Regional Control Center'}
          </span>
          <h1 className="mt-0.5 font-display text-3xl sm:text-4xl text-forest-950 dark:text-ivory-50">
            {lang === 'id' ? (
              <>Pemantau Debit <em className="italic font-normal text-forest-600 dark:text-forest-300">Sungai</em></>
            ) : (
              <>River Water <em className="italic font-normal text-forest-600 dark:text-forest-300">Monitor</em></>
            )}
          </h1>
          <p className="text-xs text-forest-700/90 dark:text-ivory-300 mt-0.5">
            {lang === 'id' ? 'Simulator sensor air dan sinkronisasi status siaga ke warga & Tim SAR.' : 'Water sensor simulator and live status synchronization to residents & SAR.'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-forest-600 dark:text-ivory-400">Status:</span>
          <span className={`px-3.5 py-1 rounded-full text-xs font-black shadow-sm ${alertTier.badgeClass}`}>
            {alertTier.labelId}
          </span>
        </div>
      </div>

      {/* HERO WATER GAUGE & 30-MIN TARGET */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
        
        {/* Calibrated Vertical Water Gauge Glass */}
        <div className="md:col-span-5 flex flex-col items-center justify-center">
          <div 
            className="relative w-44 h-64 sm:w-48 sm:h-72 rounded-3xl glass-panel border-2 border-forest-300/60 dark:border-forest-700/60 overflow-hidden flex flex-col justify-end shadow-card-lift"
            role="img"
            aria-label={`Water level: ${waterLevel} cm`}
          >
            {/* Threshold Benchmark Lines */}
            <div className="absolute inset-0 flex flex-col justify-between p-3 pointer-events-none z-20 text-[10px] font-mono font-bold">
              <div className="flex justify-between border-b border-coral-500/60 text-coral-700 dark:text-coral-400">
                <span className="px-1.5 py-0.5 rounded-md bg-white/85 dark:bg-forest-950/75">{thresholds.bahaya} cm (Bahaya)</span>
                <span className="px-1.5 py-0.5 rounded-md bg-white/85 dark:bg-forest-950/75">100%</span>
              </div>
              <div className="flex justify-between border-b border-orange-500/60 text-orange-600 dark:text-orange-400">
                <span className="px-1.5 py-0.5 rounded-md bg-white/85 dark:bg-forest-950/75">{thresholds.siaga} cm (Siaga)</span>
                <span className="px-1.5 py-0.5 rounded-md bg-white/85 dark:bg-forest-950/75">65%</span>
              </div>
              <div className="flex justify-between border-b border-amber-500/60 text-amber-600 dark:text-amber-400">
                <span className="px-1.5 py-0.5 rounded-md bg-white/85 dark:bg-forest-950/75">{thresholds.waspada} cm (Waspada)</span>
                <span className="px-1.5 py-0.5 rounded-md bg-white/85 dark:bg-forest-950/75">40%</span>
              </div>
              <div className="flex justify-between border-b border-forest-500/60 text-forest-700 dark:text-forest-300">
                <span className="px-1.5 py-0.5 rounded-md bg-white/85 dark:bg-forest-950/75">Normal (&lt;{thresholds.waspada}cm)</span>
                <span className="px-1.5 py-0.5 rounded-md bg-white/85 dark:bg-forest-950/75">0%</span>
              </div>
            </div>

            {/* Liquid Fill with Calm Wave */}
            <div 
              className="w-full transition-all duration-700 ease-out relative overflow-hidden flex items-start justify-center shadow-lg"
              style={{
                height: `${fillPct}%`,
                backgroundColor: alertTier.colorHex,
                opacity: 0.92
              }}
            >
              <div className="w-[200%] h-4 bg-white/35 absolute top-0 left-0 animate-calm-wave rounded-full blur-[1px]" />
              {fillPct >= 30 && (
                <div className="pt-2 text-ivory-50 font-black text-xs drop-shadow-md flex items-center gap-1">
                  <Waves className="w-3.5 h-3.5" />
                  <span>{waterLevel} cm</span>
                </div>
              )}
            </div>
          </div>

          <div className="mt-2.5 text-center">
            <span className="text-3xl sm:text-4xl font-extrabold font-mono text-forest-950 dark:text-ivory-50">
              {waterLevel} <span className="text-sm font-normal text-forest-600 dark:text-ivory-400">cm</span>
            </span>
          </div>
        </div>

        {/* 30-Minute Safety Target & Quick Stats */}
        <div className="md:col-span-7 space-y-4">
          
          {/* 30-Minute Warning Window Card */}
          <div className={`p-5 rounded-3xl glass-panel border transition-all duration-300 ${
            timeToDanger.isDangerReached
              ? 'border-coral-400 bg-coral-50/70 dark:bg-coral-950/40 shadow-glow-coral'
              : timeToDanger.isMoreThan30Mins
                ? 'border-forest-300 bg-forest-50/70 dark:bg-forest-950/40 shadow-glow-forest'
                : 'border-amber-300 bg-amber-50/70 dark:bg-amber-950/40'
          }`}>
            <div className="flex items-start gap-3">
              <div className={`p-2.5 rounded-2xl text-ivory-50 shadow-md ${
                timeToDanger.isDangerReached ? 'bg-coral-600' : timeToDanger.isMoreThan30Mins ? 'bg-forest-600' : 'bg-amber-500'
              }`}>
                <Clock className="w-5 h-5" />
              </div>

              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-forest-950 dark:text-ivory-50">
                    Target Keselamatan: 30 Menit Awal
                  </h3>
                  <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-full glass-panel shadow-2xs">
                    {timeToDanger.isDangerReached ? '0 min' : `~${timeToDanger.minutesRemaining} min`}
                  </span>
                </div>

                <p className="text-xs text-forest-800 dark:text-ivory-200 mt-1 leading-snug">
                  {lang === 'id' ? timeToDanger.shortLabelId : timeToDanger.shortLabelEn}
                </p>

                <div className="mt-2 text-[11px] font-semibold flex items-center gap-1.5 text-forest-700 dark:text-ivory-300">
                  <CheckCircle2 className={`w-3.5 h-3.5 ${timeToDanger.isMoreThan30Mins ? 'text-forest-600 dark:text-forest-400' : 'text-coral-500'}`} />
                  <span>
                    Indikator: ≥90% warga menerima peringatan ≥30 menit sebelum batas bahaya ({thresholds.bahaya} cm).
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Metrics Cards */}
          <div className="grid grid-cols-2 gap-3.5">
            <div className="p-4 rounded-3xl glass-card-interactive">
              <div className="text-[11px] text-forest-600 dark:text-ivory-400 font-bold">Total Warga</div>
              <div className="text-2xl font-black text-forest-950 dark:text-ivory-50 mt-0.5">
                {metrics.totalResidents} <span className="text-xs font-normal text-forest-600 dark:text-ivory-400">jiwa</span>
              </div>
            </div>

            <div className="p-4 rounded-3xl glass-card-interactive border-coral-200/60 dark:border-coral-800/60">
              <div className="text-[11px] text-coral-800 dark:text-coral-300 font-bold">Inklusi (Pengeras & RT)</div>
              <div className="text-2xl font-black text-coral-700 dark:text-coral-400 mt-0.5">
                {metrics.vulnerableCount} <span className="text-xs font-normal text-forest-600 dark:text-ivory-400">warga</span>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* PRAKIRAAN CUACA BMKG + SIMULASI */}
      <section className="p-5 sm:p-6 rounded-3xl glass-panel space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-forest-950 dark:text-ivory-50">
              Prakiraan Cuaca BMKG
            </h3>
            <p className="text-xs text-forest-600 dark:text-ivory-400">
              Mekarmukti, Cikarang Utara, Bekasi
            </p>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => setBmkgMode('real')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${bmkgMode === 'real' ? 'bg-forest-700 text-white' : 'bg-ivory-200 text-forest-800 dark:bg-forest-900 dark:text-ivory-200'}`}>
              Real-Time BMKG
            </button>
            <button type="button" onClick={() => setBmkgMode('simulation')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${bmkgMode === 'simulation' ? 'bg-amber-500 text-forest-950' : 'bg-ivory-200 text-forest-800 dark:bg-forest-900 dark:text-ivory-200'}`}>
              Simulasi
            </button>
          </div>
        </div>

        {bmkgMode === 'real' ? (
          <>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-forest-500" />
              <span className="text-xs font-semibold text-forest-700 dark:text-ivory-300">Data prakiraan dari BMKG</span>
            </div>
            {bmkgLoading ? (
              <p className="text-sm text-forest-700 dark:text-ivory-200">Memuat prakiraan cuaca BMKG...</p>
            ) : bmkgError ? (
              <div className="p-3 rounded-2xl bg-coral-50 dark:bg-coral-950/30">
                <p className="text-sm text-coral-700 dark:text-coral-300">{bmkgError}</p>
                <button type="button" onClick={() => setBmkgMode('simulation')} className="mt-2 text-xs font-bold underline text-forest-700 dark:text-ivory-200">Gunakan mode simulasi</button>
              </div>
            ) : bmkgData ? (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3 rounded-2xl glass-card-interactive"><p className="text-[11px] text-forest-600 dark:text-ivory-400">Suhu</p><p className="text-xl font-bold text-forest-950 dark:text-ivory-50">{bmkgData.temperature ?? '-'}°C</p></div>
                  <div className="p-3 rounded-2xl glass-card-interactive"><p className="text-[11px] text-forest-600 dark:text-ivory-400">Kondisi Cuaca</p><p className="text-sm font-bold text-forest-950 dark:text-ivory-50">{bmkgData.condition}</p></div>
                  <div className="p-3 rounded-2xl glass-card-interactive"><p className="text-[11px] text-forest-600 dark:text-ivory-400">Curah Hujan</p><p className="text-xl font-bold text-forest-950 dark:text-ivory-50">{bmkgData.rainfall ?? '-'} mm</p></div>
                  <div className="p-3 rounded-2xl glass-card-interactive"><p className="text-[11px] text-forest-600 dark:text-ivory-400">Kelembapan</p><p className="text-xl font-bold text-forest-950 dark:text-ivory-50">{bmkgData.humidity ?? '-'}%</p></div>
                </div>
                <p className="text-[11px] text-forest-600 dark:text-ivory-400">Waktu prakiraan: {bmkgData.time}</p>
              </>
            ) : null}
          </>
        ) : (
          <>
            <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/30">
              <p className="text-xs font-bold text-amber-800 dark:text-amber-200">MODE SIMULASI AKTIF</p>
              <p className="text-[11px] text-amber-700 dark:text-amber-300">Data di bawah ini dibuat manual untuk demo, bukan data BMKG asli.</p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-2xl glass-card-interactive"><p className="text-[11px] text-forest-600 dark:text-ivory-400">Suhu</p><p className="text-xl font-bold text-forest-950 dark:text-ivory-50">{simulation.temperature}°C</p></div>
              <div className="p-3 rounded-2xl glass-card-interactive"><p className="text-[11px] text-forest-600 dark:text-ivory-400">Kondisi Cuaca</p><p className="text-sm font-bold text-forest-950 dark:text-ivory-50">{simulation.condition}</p></div>
              <div className="p-3 rounded-2xl glass-card-interactive"><p className="text-[11px] text-forest-600 dark:text-ivory-400">Curah Hujan</p><p className="text-xl font-bold text-forest-950 dark:text-ivory-50">{simulation.rainfall} mm</p></div>
              <div className="p-3 rounded-2xl glass-card-interactive"><p className="text-[11px] text-forest-600 dark:text-ivory-400">Kelembapan</p><p className="text-xl font-bold text-forest-950 dark:text-ivory-50">{simulation.humidity}%</p></div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-forest-100 dark:border-forest-800">
              <label className="text-xs font-semibold text-forest-700 dark:text-ivory-200">Kondisi cuaca
                <select value={simulation.condition} onChange={(e) => setSimulation((prev) => ({ ...prev, condition: e.target.value }))} className="mt-1 w-full rounded-xl p-3 bg-white/80 dark:bg-forest-950 border border-forest-200 dark:border-forest-700">
                  <option>Cerah</option><option>Berawan</option><option>Mendung</option><option>Hujan Ringan</option><option>Hujan Sedang</option><option>Hujan Lebat</option>
                </select>
              </label>
              <label className="text-xs font-semibold text-forest-700 dark:text-ivory-200">Suhu: {simulation.temperature}°C
                <input type="range" min="20" max="40" value={simulation.temperature} onChange={(e) => setSimulation((prev) => ({ ...prev, temperature: Number(e.target.value) }))} className="mt-3 w-full accent-forest-600" />
              </label>
              <label className="text-xs font-semibold text-forest-700 dark:text-ivory-200">Curah hujan: {simulation.rainfall} mm
                <input type="range" min="0" max="100" value={simulation.rainfall} onChange={(e) => setSimulation((prev) => ({ ...prev, rainfall: Number(e.target.value) }))} className="mt-3 w-full accent-forest-600" />
              </label>
              <label className="text-xs font-semibold text-forest-700 dark:text-ivory-200">Kelembapan: {simulation.humidity}%
                <input type="range" min="30" max="100" value={simulation.humidity} onChange={(e) => setSimulation((prev) => ({ ...prev, humidity: Number(e.target.value) }))} className="mt-3 w-full accent-forest-600" />
              </label>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {!isRaining ? (
                <button
                  type="button"
                  onClick={onStartSimulation}
                  disabled={simulation.rainfall <= 0 || !simulation.condition.toLowerCase().includes('hujan')}
                  className="px-4 py-3 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-600 disabled:opacity-50 disabled:cursor-not-allowed text-forest-950"
                >
                  <CloudRain className="inline w-4 h-4 mr-1" /> Mulai Alur Simulasi Hujan
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onStopSimulation}
                  className="px-4 py-3 rounded-xl text-xs font-bold bg-coral-600 hover:bg-coral-700 text-white"
                >
                  <Pause className="inline w-4 h-4 mr-1" /> Hentikan Simulasi
                </button>
              )}
              <button type="button" onClick={() => setSimulation({ condition: 'Cerah', temperature: 28, rainfall: 0, humidity: 65 })} className="px-4 py-3 rounded-xl text-xs font-bold bg-ivory-200 hover:bg-ivory-300 text-forest-900 dark:bg-forest-900 dark:text-ivory-100">
                <RotateCcw className="inline w-3.5 h-3.5 mr-1" /> Reset cuaca simulasi
              </button>
            </div>
            <p className="text-[11px] text-amber-800 dark:text-amber-200">
              Saat dimulai, ARUS akan menaikkan sensor air otomatis. Status Normal, Waspada, Siaga, dan Bahaya dihitung dari ambang batas.
            </p>
          </>
        )}

        <p className="text-[10px] text-forest-500 dark:text-ivory-400">Sumber mode Real-Time: BMKG. Mode Simulasi hanya untuk demo/pengujian. Saat alur simulasi dimulai, data sensor air simulasi akan bergerak otomatis.</p>
      </section>

      {/* SENSOR SIMULATOR CONTROLS */}
      <section className="p-5 sm:p-6 rounded-3xl glass-panel space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-forest-600 dark:text-forest-400" />
            <h3 className="text-sm sm:text-base font-bold text-forest-950 dark:text-ivory-50">
              Simulator Sensor Air Sungai
            </h3>
          </div>
          <span className="text-[11px] text-forest-600 dark:text-ivory-400 font-mono">Sinkronisasi Langsung ke Warga</span>
        </div>

        {/* Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            onClick={onToggleRain}
            className={`py-3.5 px-4 rounded-2xl text-xs font-bold flex items-center justify-center gap-2 shadow-md transition-all touch-target btn-tactile ${
              isRaining
                ? 'bg-amber-500 hover:bg-amber-600 text-forest-950 font-black animate-pulse'
                : 'bg-forest-700 hover:bg-forest-800 text-ivory-50'
            }`}
          >
            {isRaining ? (
              <>
                <Pause className="w-4 h-4" />
                <span>Jeda Hujan Deras</span>
              </>
            ) : (
              <>
                <CloudRain className="w-4 h-4" />
                <span>Mulai Hujan Deras</span>
              </>
            )}
          </button>

          <button
            onClick={onResetLevel}
            className="py-3.5 px-4 rounded-2xl bg-ivory-200 hover:bg-ivory-300 dark:bg-forest-900 dark:hover:bg-forest-800 text-xs font-bold text-forest-900 dark:text-ivory-100 flex items-center justify-center gap-2 touch-target btn-tactile"
          >
            <RotateCcw className="w-4 h-4 text-forest-600" />
            <span>Reset Normal (95 cm)</span>
          </button>
        </div>

        {/* Manual Slider */}
        <div className="space-y-1.5 pt-2 border-t border-forest-100 dark:border-forest-800">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-forest-700 dark:text-ivory-200">Geser Ketinggian Manual:</span>
            <span className="font-mono text-coral-700 dark:text-coral-400 font-bold">{sliderVal} cm</span>
          </div>

          <input
            type="range"
            min={50}
            max={300}
            step={1}
            value={sliderVal}
            onChange={handleSlider}
            className="w-full h-2.5 bg-ivory-300 dark:bg-forest-800 rounded-lg appearance-none cursor-pointer accent-coral-600"
            aria-label="Manual water level slider"
          />

          <div className="flex justify-between text-[10px] text-forest-600 dark:text-ivory-400 font-mono">
            <span>50 cm</span>
            <span>{thresholds.waspada} cm</span>
            <span>{thresholds.siaga} cm</span>
            <span>{thresholds.bahaya} cm</span>
            <span>300 cm</span>
          </div>
        </div>

        {/* Quick Jump Buttons */}
        <div className="flex flex-wrap items-center gap-2 pt-2">
          <span className="text-[11px] font-semibold text-forest-600 dark:text-ivory-400">Lompat Cepat:</span>
          <button
            onClick={() => onChangeLevel(120)}
            className="px-3 py-1 rounded-xl text-[11px] font-bold bg-forest-100 text-forest-800 dark:bg-forest-900 dark:text-forest-200 btn-tactile"
          >
            120 cm (Normal)
          </button>
          <button
            onClick={() => onChangeLevel(170)}
            className="px-3 py-1 rounded-xl text-[11px] font-bold bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200 btn-tactile"
          >
            170 cm (Waspada)
          </button>
          <button
            onClick={() => onChangeLevel(220)}
            className="px-3 py-1 rounded-xl text-[11px] font-bold bg-orange-100 text-orange-900 dark:bg-orange-950 dark:text-orange-200 btn-tactile"
          >
            220 cm (Siaga)
          </button>
          <button
            onClick={() => onChangeLevel(265)}
            className="px-3 py-1 rounded-xl text-[11px] font-bold bg-coral-100 text-coral-900 dark:bg-coral-950 dark:text-coral-200 btn-tactile"
          >
            265 cm (Bahaya)
          </button>
        </div>
      </section>

      {/* INTERACTIVE INDONESIA MAP & BMKG FORECAST */}
      <IndonesiaWeatherMap lang={lang} audience="admin" />

      <IncidentReportsPanel role="admin" lang={lang} />
    </div>
  );
}