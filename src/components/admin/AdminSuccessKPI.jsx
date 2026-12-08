import React from 'react';
import { Award, CheckCircle2, Users, Volume2, ShieldCheck, Target } from 'lucide-react';

export default function AdminSuccessKPI({ metrics, lang = 'id' }) {
  return (
    <div id="sec-kpi" className="space-y-6 pb-24">
      
      {/* Title */}
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-forest-950 dark:text-ivory-50 font-display">
          {lang === 'id' ? 'Indikator Sukses Peringatan Dini' : 'Early Warning Success Indicator'}
        </h2>
        <p className="text-xs text-forest-700/90 dark:text-ivory-300">
          {lang === 'id' ? 'Evaluasi target ketercapaian peringatan 30 menit sebelum bahaya' : 'Evaluate target coverage 30+ minutes prior to danger level'}
        </p>
      </div>

      {/* Main KPI Glass Card */}
      <section className="p-6 sm:p-7 rounded-3xl glass-panel space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Target className="w-6 h-6 text-coral-700 dark:text-coral-400" />
            <h3 className="font-bold text-sm sm:text-base text-forest-950 dark:text-ivory-50">
              Capaian Target Peringatan Dini
            </h3>
          </div>

          <span className={`px-3 py-1 rounded-full text-xs font-black shadow-sm ${
            metrics.isTargetMet 
              ? 'bg-forest-100 text-forest-800 dark:bg-forest-950 dark:text-forest-200 border border-forest-300' 
              : 'bg-amber-100 text-amber-900 border border-amber-300'
          }`}>
            {metrics.isTargetMet ? 'Simulasi: ≥ 90% (target)' : 'Simulasi: di bawah target'}
          </span>
        </div>

        {/* Progress Bar with Gradient */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-forest-800 dark:text-ivory-200">Perkiraan simulasi warga terjangkau ≥30 menit awal:</span>
            <span className="text-2xl sm:text-3xl font-black font-mono text-forest-600 dark:text-forest-300">{metrics.successPercentage}%</span>
          </div>

          <div className="w-full h-4 bg-ivory-300/80 dark:bg-forest-950 rounded-full overflow-hidden p-0.5 border border-forest-200/60 dark:border-forest-800">
            <div 
              className={`h-full rounded-full transition-all duration-700 ${
                metrics.isTargetMet ? 'bg-gradient-to-r from-forest-600 to-forest-400' : 'bg-gradient-to-r from-amber-500 to-coral-500'
              }`}
              style={{ width: `${Math.min(metrics.successPercentage, 100)}%` }}
            />
          </div>

          <div className="flex justify-between text-[11px] text-forest-600 dark:text-ivory-400 font-mono">
            <span>0%</span>
            <span className="font-bold text-forest-700 dark:text-ivory-200">Target Minimal: 90%</span>
            <span>100%</span>
          </div>
        </div>

        <p className="text-xs text-forest-700 dark:text-ivory-300 leading-relaxed pt-2 border-t border-forest-100 dark:border-forest-800">
          Target proposal mengharuskan <strong>minimal 90% warga</strong> di bantaran sungai menerima informasi minimal 30 menit sebelum luapan air mencapai permukiman.
          {' '}<strong>Angka di atas adalah perhitungan simulasi prototipe, bukan hasil pengukuran pengiriman nyata.</strong>
        </p>
      </section>

      {/* Breakdown Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="p-4.5 rounded-3xl glass-card-interactive">
          <div className="text-xs text-forest-600 dark:text-ivory-400 font-bold">Total Warga Wilayah</div>
          <div className="text-2xl font-black text-forest-950 dark:text-ivory-50 mt-1">
            {metrics.totalResidents} <span className="text-xs font-normal text-forest-600 dark:text-ivory-400">jiwa</span>
          </div>
        </div>

        <div className="p-4.5 rounded-3xl glass-card-interactive">
          <div className="text-xs text-forest-600 dark:text-ivory-400 font-bold">Jalur WhatsApp / App</div>
          <div className="text-2xl font-black text-forest-700 dark:text-forest-400 mt-1">
            {metrics.digitalCount} <span className="text-xs font-normal text-forest-600 dark:text-ivory-400">gawai</span>
          </div>
        </div>

        <div className="p-4.5 rounded-3xl glass-card-interactive border-coral-200/60 dark:border-coral-800/60">
          <div className="text-xs text-coral-800 dark:text-coral-300 font-bold">Jalur Pengeras & RT</div>
          <div className="text-2xl font-black text-coral-700 dark:text-coral-400 mt-1">
            {metrics.physicalEscortCount} <span className="text-xs font-normal text-forest-600 dark:text-ivory-400">warga rentan</span>
          </div>
        </div>
      </div>

    </div>
  );
}
