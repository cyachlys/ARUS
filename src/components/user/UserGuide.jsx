import React, { useState } from 'react';
import {
  ShieldCheck, AlertTriangle, Building2,
  MapPin, Phone, ChevronDown, ChevronUp, LifeBuoy, Sparkles
} from 'lucide-react';
import { DEFAULT_SHELTERS } from '../../data/store';

export default function UserGuide({ shelters = DEFAULT_SHELTERS, lang = 'id' }) {
  const [openDetail, setOpenDetail] = useState(null);
  const isId = lang === 'id';

  const toggleDetail = (id) => {
    setOpenDetail((prev) => (prev === id ? null : id));
  };

  const phases = [
    {
      id: 'before',
      tag: isId ? 'Pra-Banjir' : 'Before Flood',
      title: isId ? 'Persiapan Sebelum Air Naik' : 'Preparation Before Flooding',
      icon: ShieldCheck,
      tone: 'text-forest-700 dark:text-forest-300 bg-forest-50 dark:bg-forest-900/50',
      steps: isId
        ? [
            'Simpan dokumen penting, obat keluarga, dan senter dalam tas siaga tahan air.',
            'Catat lokasi posko evakuasi terdekat dan nomor kontak kader RT/RW.',
            'Bersihkan selokan sekitar rumah agar aliran air tidak tersumbat.'
          ]
        : [
            'Store vital documents, family medicines, and a flashlight in a waterproof go-bag.',
            'Note the nearest evacuation shelter and your RT/RW responder contact.',
            'Keep household drains clear of debris so water flows freely.'
          ]
    },
    {
      id: 'during',
      tag: isId ? 'Saat Banjir' : 'During Flood',
      title: isId ? 'Tindakan Aman Saat Terjadi Banjir' : 'Staying Safe During a Flood',
      icon: AlertTriangle,
      tone: 'text-coral-700 dark:text-coral-300 bg-coral-50 dark:bg-coral-950/50',
      steps: isId
        ? [
            'Matikan saklar listrik utama jika air mulai memasuki rumah.',
            'Jangan berjalan atau berkendara menerobos arus banjir yang deras.',
            'Gunakan tombol Butuh Bantuan di Beranda jika membutuhkan evakuasi Tim SAR.'
          ]
        : [
            'Turn off the main electrical breaker if water enters your home.',
            'Never walk or drive through fast-moving floodwater.',
            'Use the Need Help button on Home if you require SAR evacuation.'
          ]
    },
    {
      id: 'after',
      tag: isId ? 'Pasca-Banjir' : 'After Flood',
      title: isId ? 'Pemulihan Setelah Air Surut' : 'Recovery After Water Recedes',
      icon: Sparkles,
      tone: 'text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50',
      steps: isId
        ? [
            'Pastikan instalasi listrik kering sebelum menyalakan kembali peralatan.',
            'Gunakan air bersih yang aman dan bersihkan lumpur dengan alas kaki pelindung.',
            'Perbarui status menjadi Saya Aman agar pengurus wilayah dapat mendata.'
          ]
        : [
            'Ensure electrical wiring is completely dry before restoring power.',
            'Use clean water and wear protective footwear when cleaning mud.',
            'Update your status to I am Safe so community responders can account for you.'
          ]
    }
  ];

  const levelGuides = [
    {
      id: 'NORMAL',
      label: 'Normal (< 150 cm)',
      badgeClass: 'bg-forest-600 text-ivory-50',
      oneSentence: isId ? 'Kondisi air sungai aman. Rutinitas warga berjalan normal.' : 'River level is safe. Daily routines proceed normally.',
      details: isId ? 'Pantau info cuaca berkala. Bersihkan saluran air di depan rumah.' : 'Monitor weather updates periodically and keep drains clear.'
    },
    {
      id: 'WASPADA',
      label: 'Waspada (150 - 199 cm)',
      badgeClass: 'bg-amber-400 text-forest-950 font-black',
      oneSentence: isId ? 'Air mulai naik. Amankan surat berharga keluarga sekarang.' : 'Water is rising. Secure vital family documents now.',
      details: isId ? 'Pindahkan kendaraan ke tempat tinggi. Siapkan obat penting di tas siaga.' : 'Move vehicles to higher ground and prepare essential medicines.'
    },
    {
      id: 'SIAGA',
      label: 'Siaga (200 - 249 cm)',
      badgeClass: 'bg-orange-500 text-ivory-50',
      oneSentence: isId ? 'Air meluap ke jalan. Antar lansia menuju posko.' : 'Water overflowing streets. Escort elderly residents to shelter.',
      details: isId ? 'Pengurus RT menyisir rumah warga. Pengeras suara musholla mulai aktif.' : 'RT officers check homes and community loudspeakers activate.'
    },
    {
      id: 'BAHAYA',
      label: 'Bahaya (250+ cm)',
      badgeClass: 'bg-coral-600 text-ivory-50 animate-pulse',
      oneSentence: isId ? 'Banjir darurat. Matikan listrik, segera evakuasi ke posko.' : 'Flood emergency. Cut power and evacuate to shelter immediately.',
      details: isId ? 'Jangan berjalan di arus deras. Segera menuju lantai 2 posko aman.' : 'Avoid strong currents and proceed to the upper floor of a safe shelter.'
    }
  ];

  return (
    <div id="sec-guide" className="space-y-7 pb-20">

      {/* Editorial Header */}
      <div className="pb-4 border-b border-forest-900/10 dark:border-white/10">
        <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-forest-600 dark:text-forest-300">
          {isId ? 'Panduan Keselamatan & Posko' : 'Safety Guide & Shelters'}
        </span>
        <h1 className="mt-0.5 font-display text-3xl sm:text-4xl text-forest-950 dark:text-ivory-50">
          {isId ? (
            <>Kesiapsiagaan <em className="italic font-normal text-forest-600 dark:text-forest-300">Banjir</em></>
          ) : (
            <>Flood <em className="italic font-normal text-forest-600 dark:text-forest-300">Preparedness</em></>
          )}
        </h1>
        <p className="text-xs text-forest-700/90 dark:text-ivory-300 mt-0.5">
          {isId
            ? 'Langkah praktis sebelum, saat, dan setelah banjir beserta daftar posko evakuasi aman.'
            : 'Practical steps before, during, and after a flood along with safe evacuation shelters.'}
        </p>
      </div>

      {/* BEFORE, DURING, AFTER FLOOD SAFETY GUIDES */}
      <section className="space-y-3.5" aria-label={isId ? 'Panduan Sebelum, Saat, dan Setelah Banjir' : 'Before, During, and After Flood Guides'}>
        <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-forest-700 dark:text-forest-300 flex items-center gap-2">
          <LifeBuoy className="w-4 h-4 text-coral-500" />
          <span>{isId ? 'Panduan Sebelum, Saat & Sesudah Banjir' : 'Before, During & After Flood'}</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {phases.map((phase) => {
            const Icon = phase.icon;
            return (
              <article key={phase.id} className="glass-card-interactive rounded-3xl p-5 space-y-3.5 flex flex-col">
                <div className="flex items-center justify-between gap-2">
                  <span className={`px-3 py-1 rounded-full text-[11px] font-bold ${phase.tone}`}>
                    {phase.tag}
                  </span>
                  <Icon className="w-4 h-4 text-forest-600 dark:text-forest-300" />
                </div>
                <h3 className="font-display text-xl text-forest-950 dark:text-ivory-50 leading-snug">
                  {phase.title}
                </h3>
                <ul className="space-y-2 text-xs text-forest-800 dark:text-ivory-200 leading-relaxed flex-1">
                  {phase.steps.map((step, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="w-5 h-5 rounded-full bg-forest-600/10 dark:bg-forest-400/15 text-forest-700 dark:text-forest-300 text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      </section>

      {/* 4 Levels */}
      <section className="space-y-3.5" aria-label="Arti Tingkat Bahaya Banjir">
        <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-forest-700 dark:text-forest-300">
          {isId ? 'Arti 4 Tingkatan Status Air' : '4 River Water Alert Tiers'}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {levelGuides.map((lvl) => {
            const isOpen = openDetail === lvl.id;
            return (
              <div
                key={lvl.id}
                className="glass-card-interactive rounded-3xl p-5 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`px-3 py-0.5 rounded-full text-xs font-bold ${lvl.badgeClass}`}>
                    {lvl.label}
                  </span>

                  <button
                    onClick={() => toggleDetail(lvl.id)}
                    className="text-xs font-bold text-forest-700 dark:text-coral-400 hover:text-coral-600 flex items-center gap-1 btn-tactile"
                  >
                    <span>{isOpen ? (isId ? 'Tutup' : 'Close') : (isId ? 'Lihat detail' : 'Details')}</span>
                    {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>
                </div>

                <p className="text-sm font-bold text-forest-950 dark:text-ivory-100">
                  {lvl.oneSentence}
                </p>

                {isOpen && (
                  <div className="pt-2.5 text-xs text-forest-700 dark:text-ivory-300 border-t border-forest-900/10 dark:border-white/10 leading-relaxed animate-in">
                    {lvl.details}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Evacuation Shelters List */}
      <section className="space-y-3.5" aria-label="Daftar Titik Evakuasi Aman">
        <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-forest-700 dark:text-forest-300">
          {isId ? `Titik Evakuasi Bebas Banjir (${shelters.length})` : `Safe Evacuation Shelters (${shelters.length})`}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {shelters.map((sh) => (
            <div
              key={sh.id}
              className="glass-card-interactive rounded-3xl p-5 space-y-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="font-bold text-sm text-forest-950 dark:text-ivory-50 flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-forest-600 dark:text-forest-400 shrink-0" />
                  <span>{sh.name}</span>
                </div>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-forest-100 text-forest-800 dark:bg-forest-900 dark:text-forest-200 shrink-0">
                  {sh.elevation}
                </span>
              </div>

              <div className="text-xs text-forest-600 dark:text-ivory-300 flex items-start gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-forest-600 shrink-0 mt-0.5" />
                <span>{sh.address} · Kapasitas {sh.capacity} orang</span>
              </div>

              <div className="text-xs text-forest-700 dark:text-ivory-200 leading-relaxed">
                {sh.notes}
              </div>

              {sh.contact && (
                <div className="pt-2 border-t border-forest-900/10 dark:border-white/10 text-[11px] font-semibold text-coral-700 dark:text-coral-400 flex items-center gap-1.5">
                  <Phone className="w-3 h-3" />
                  <span>{sh.contact}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

    </div>
  );
}
