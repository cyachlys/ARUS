import React from 'react';
import { 
  ShieldCheck, AlertTriangle, AlertCircle, Info, MapPin, 
  PhoneCall, Users, CheckSquare2, Radio, LifeBuoy, ArrowUpRight, 
  Building2, Home, HeartHandshake, Volume2 
} from 'lucide-react';
import { ALERT_LEVELS } from '../utils/alertRules';
import { DEMO_EVACUATION_POINTS } from '../data/store';

export default function GuidePage({ lang }) {
  return (
    <div className="space-y-6 pb-24">
      
      {/* Introduction Header */}
      <section 
        className="bg-cream-card dark:bg-stone-900 rounded-3xl p-5 sm:p-7 border border-stone-200/80 dark:border-stone-800 shadow-card"
        aria-labelledby="guide-title"
      >
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-orange/20 text-brand-orange text-xs font-semibold mb-2">
            <LifeBuoy className="w-3.5 h-3.5" />
            <span>{lang === 'id' ? 'Panduan Mitigasi & Evakuasi Komunitas' : 'Community Mitigation & Evacuation Manual'}</span>
          </div>
          <h2 id="guide-title" className="text-xl sm:text-2xl font-bold tracking-tight text-ink dark:text-stone-100 heading-italic">
            {lang === 'id' ? 'Pedoman Kesiapsiagaan Banjir' : 'Flood Preparedness Protocol'}
          </h2>
          <p className="text-xs sm:text-sm text-ink-muted dark:text-stone-400 mt-1 leading-relaxed">
            {lang === 'id' 
              ? 'Pahami arti setiap tingkatan status debit air, langkah penyelamatan mandiri, dan lokasi posko evakuasi aman di lingkungan kita.' 
              : 'Understand each alert tier, personal safety steps, and designated neighborhood evacuation shelters.'}
          </p>
        </div>
      </section>

      {/* Alert Levels Deep-Dive (Normal, Waspada, Siaga, Bahaya) */}
      <section 
        className="bg-cream-card dark:bg-stone-900 rounded-3xl p-5 sm:p-7 border border-stone-200/80 dark:border-stone-800 shadow-card space-y-4"
        aria-labelledby="levels-heading"
      >
        <div className="flex items-center gap-2 pb-3 border-b border-stone-100 dark:border-stone-800">
          <Info className="w-5 h-5 text-brand-orange" />
          <h3 id="levels-heading" className="text-base sm:text-lg font-bold text-ink dark:text-stone-100">
            {lang === 'id' ? 'Tingkatan Status & Tindakan Warga' : 'Alert Tiers & Recommended Actions'}
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* Level: Normal */}
          <div className="p-4 rounded-2xl border border-emerald-200 dark:border-emerald-800/80 bg-emerald-50/40 dark:bg-emerald-950/20 space-y-2">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-600 text-white flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Normal (&lt; 150 cm)</span>
              </span>
              <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                {lang === 'id' ? 'Aman' : 'Safe'}
              </span>
            </div>
            <h4 className="text-sm font-bold text-ink dark:text-white">
              {lang === 'id' ? 'Kondisi Normal / Siaga Rutin' : 'Normal Operational State'}
            </h4>
            <p className="text-xs text-stone-600 dark:text-stone-300">
              {lang === 'id' 
                ? 'Debit air sungai stabil. Saluran drainase lingkungan berfungsi dengan lancar.' 
                : 'River water flow is stable. Neighborhood drains are running without impediment.'}
            </p>
            <div className="text-[11px] text-stone-700 dark:text-stone-300 pt-1 border-t border-emerald-200/60 dark:border-emerald-800/60">
              <strong>{lang === 'id' ? 'Tindakan:' : 'Action:'}</strong> {lang === 'id' ? 'Bersihkan selokan, pantau informasi cuaca, simpan berkas keluarga di tempat kering.' : 'Clear gutters, keep emergency go-bag prepared, monitor seasonal weather updates.'}
            </div>
          </div>

          {/* Level: Waspada */}
          <div className="p-4 rounded-2xl border border-amber-200 dark:border-amber-800/80 bg-amber-50/40 dark:bg-amber-950/20 space-y-2">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#FFC875] text-[#2B2B2B] flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Waspada (150 - 199 cm)</span>
              </span>
              <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-400">
                {lang === 'id' ? 'Siaga 3' : 'Level 3'}
              </span>
            </div>
            <h4 className="text-sm font-bold text-ink dark:text-white">
              {lang === 'id' ? 'Peningkatan Ketinggian Air' : 'Water Level Elevation'}
            </h4>
            <p className="text-xs text-stone-600 dark:text-stone-300">
              {lang === 'id' 
                ? 'Air mendekati bibir tanggul. Potensi genangan di halaman rumah bantaran sungai.' 
                : 'Water approaching embankment edge. Potential pooling in riverside frontyards.'}
            </p>
            <div className="text-[11px] text-stone-700 dark:text-stone-300 pt-1 border-t border-amber-200/60 dark:border-amber-800/60">
              <strong>{lang === 'id' ? 'Tindakan:' : 'Action:'}</strong> {lang === 'id' ? 'Pindahkan motor/mobil ke dataran tinggi. Amankan obat-obatan rutin lansia.' : 'Move vehicles to high ground. Pack prescribed medicines and vital IDs in waterproof bag.'}
            </div>
          </div>

          {/* Level: Siaga */}
          <div className="p-4 rounded-2xl border border-orange-300 dark:border-orange-800/80 bg-orange-50/50 dark:bg-orange-950/20 space-y-2">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#FFA872] text-[#2B2B2B] flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Siaga (200 - 249 cm)</span>
              </span>
              <span className="text-[11px] font-semibold text-orange-700 dark:text-orange-400">
                {lang === 'id' ? 'Siaga 2' : 'Level 2'}
              </span>
            </div>
            <h4 className="text-sm font-bold text-ink dark:text-white">
              {lang === 'id' ? 'Luapan Mulai Memasuki Jalan Warga' : 'Water Spilling Into Streets'}
            </h4>
            <p className="text-xs text-stone-600 dark:text-stone-300">
              {lang === 'id' 
                ? 'Tanggul kritis. Genangan mencapai 20-40 cm di jalan lingkungan.' 
                : 'Embankment overflow imminent. 20-40 cm pooling in alleys.'}
            </p>
            <div className="text-[11px] text-stone-700 dark:text-stone-300 pt-1 border-t border-orange-200 dark:border-orange-800/60">
              <strong>{lang === 'id' ? 'Tindakan:' : 'Action:'}</strong> {lang === 'id' ? 'Evakuasi awal anak-anak dan lansia ke Masjid Al-Ikhlas atau SDN 01. Kader RT mulai menyisir rumah.' : 'Pre-evacuate elderly, pregnant mothers, and infants. RT wardens begin door-to-door welfare checks.'}
            </div>
          </div>

          {/* Level: Bahaya */}
          <div className="p-4 rounded-2xl border border-red-300 dark:border-red-800/80 bg-red-50/60 dark:bg-red-950/30 space-y-2">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#EF6363] text-white flex items-center gap-1 animate-pulse">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>Bahaya (250+ cm)</span>
              </span>
              <span className="text-[11px] font-semibold text-red-600 dark:text-red-400">
                {lang === 'id' ? 'Siaga 1 (Darurat)' : 'Level 1 (Emergency)'}
              </span>
            </div>
            <h4 className="text-sm font-bold text-red-950 dark:text-red-200">
              {lang === 'id' ? 'Banjir Darurat - Evakuasi Penuh' : 'Critical Flood - Full Evacuation'}
            </h4>
            <p className="text-xs text-stone-700 dark:text-stone-300">
              {lang === 'id' 
                ? 'Air deras masuk ke dalam rumah warga (> 60 cm). Arus kencang di gang sempit.' 
                : 'Rapid water intrusion into homes (> 60 cm). Swift currents in corridors.'}
            </p>
            <div className="text-[11px] text-red-950 dark:text-red-200 font-semibold pt-1 border-t border-red-200 dark:border-red-800/60">
              <strong>{lang === 'id' ? 'Tindakan Wajib:' : 'Mandatory Action:'}</strong> {lang === 'id' ? 'Matikan saklar listrik utama! Tinggalkan rumah segera menuju posko utama. Jangan berjalan di arus deras.' : 'Switch off main electricity breaker! Proceed immediately to elevated shelters.'}
            </div>
          </div>

        </div>
      </section>

      {/* Evacuation Points List (Demo) */}
      <section 
        className="bg-cream-card dark:bg-stone-900 rounded-3xl p-5 sm:p-7 border border-stone-200/80 dark:border-stone-800 shadow-card"
        aria-labelledby="shelters-heading"
      >
        <div className="flex items-center justify-between pb-3 border-b border-stone-100 dark:border-stone-800 mb-4">
          <div className="flex items-center gap-2">
            <Building2 className="w-5 h-5 text-brand-orange" />
            <h3 id="shelters-heading" className="text-base sm:text-lg font-bold text-ink dark:text-stone-100">
              {lang === 'id' ? 'Titik Evakuasi Aman (Demo Shelters)' : 'Designated Safe Evacuation Shelters (Demo)'}
            </h3>
          </div>
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300">
            {lang === 'id' ? 'Dataran Tinggi Bebas Banjir' : 'High Ground Protected'}
          </span>
        </div>

        <div className="space-y-3">
          {DEMO_EVACUATION_POINTS.map((shelter) => (
            <div
              key={shelter.id}
              className="p-4 rounded-2xl bg-white dark:bg-stone-800/90 border border-stone-200/70 dark:border-stone-700 space-y-2.5 shadow-2xs"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm sm:text-base text-ink dark:text-white">
                    {shelter.name}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-brand-orange/20 text-brand-orange text-[10px] font-bold">
                    {shelter.elevation}
                  </span>
                </div>
                <div className="text-xs font-semibold text-stone-500 dark:text-stone-400">
                  {lang === 'id' ? `Kapasitas: ${shelter.capacity}` : `Capacity: ${shelter.capacity}`}
                </div>
              </div>

              <div className="text-xs text-stone-600 dark:text-stone-300 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-stone-400 flex-shrink-0" />
                <span>{shelter.address} • Wilayah Layanan: {shelter.rw}</span>
              </div>

              {/* Facilities pills */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                {shelter.facilities.map((fac, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-0.5 rounded-md bg-stone-100 dark:bg-stone-700/80 text-[10px] text-stone-700 dark:text-stone-300"
                  >
                    ✓ {fac}
                  </span>
                ))}
              </div>

              <div className="pt-2 border-t border-stone-100 dark:border-stone-700/60 flex items-center justify-between text-[11px] text-stone-500 dark:text-stone-400">
                <span>{lang === 'id' ? 'Penanggung Jawab Posko:' : 'Shelter Coordinator:'} <strong>{shelter.contactPerson}</strong></span>
                <span className="text-emerald-600 dark:text-emerald-400 font-semibold">● {shelter.currentOccupancy}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Inclusive Protocol: The Power of Community + Loudspeakers */}
      <section 
        className="bg-gradient-to-br from-orange-50/70 via-pink-50/50 to-stone-100 dark:from-stone-900 dark:via-stone-800 dark:to-stone-900 rounded-3xl p-5 sm:p-7 border border-brand-orange/30 shadow-card"
        aria-labelledby="inclusion-protocol-heading"
      >
        <div className="flex items-center gap-2 mb-3">
          <Volume2 className="w-5 h-5 text-brand-orange" />
          <h3 id="inclusion-protocol-heading" className="text-base font-bold text-ink dark:text-stone-100">
            {lang === 'id' ? 'Protokol Inklusi: Mitigasi Keterbatasan Gawai & Jaringan' : 'Inclusion Protocol: Non-Smartphone & Vulnerable Routing'}
          </h3>
        </div>

        <p className="text-xs sm:text-sm text-stone-700 dark:text-stone-300 leading-relaxed mb-4">
          {lang === 'id'
            ? 'Tidak semua warga lansia memiliki gawai pintar, dan sinyal internet dapat terputus saat badai petir. Oleh karena itu, arsitektur sistem kami mengintegrasikan jalur digital dan fisik tanpa celah:'
            : 'Not all riverside seniors carry smartphones, and mobile data can drop during storms. Our architecture bridges digital and physical neighborhood solidarity:'}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3 rounded-2xl bg-white/80 dark:bg-stone-800/80 border border-stone-200/60 dark:border-stone-700">
            <span className="font-bold text-ink dark:text-white block mb-1">
              📢 1. Pengeras Suara Masjid
            </span>
            <p className="text-stone-600 dark:text-stone-300 text-[11px]">
              {lang === 'id' 
                ? 'Sirine & siaran suara lokal diaktifkan saat air mencapai 200 cm (Siaga).' 
                : 'Siren & spoken alerts over mosque minaret loudspeakers trigger at 200 cm.'}
            </p>
          </div>

          <div className="p-3 rounded-2xl bg-white/80 dark:bg-stone-800/80 border border-stone-200/60 dark:border-stone-700">
            <span className="font-bold text-ink dark:text-white block mb-1">
              🤝 2. Kader RT Door-to-Door
            </span>
            <p className="text-stone-600 dark:text-stone-300 text-[11px]">
              {lang === 'id' 
                ? 'Daftar rumah lansia & disabilitas diverifikasi langsung oleh relawan RT setempat.' 
                : 'RT leaders visit pre-mapped households with elderly or disabled occupants.'}
            </p>
          </div>

          <div className="p-3 rounded-2xl bg-white/80 dark:bg-stone-800/80 border border-stone-200/60 dark:border-stone-700">
            <span className="font-bold text-ink dark:text-white block mb-1">
              ⚡ 3. Jalur Bebas Listrik
            </span>
            <p className="text-stone-600 dark:text-stone-300 text-[11px]">
              {lang === 'id' 
                ? 'Kentongan bambu tradisional tetap disiagakan di setiap pos ronda RT.' 
                : 'Traditional bamboo slit-drums (kentongan) stand ready if grid power is severed.'}
            </p>
          </div>
        </div>
      </section>

    </div>
  );
}
