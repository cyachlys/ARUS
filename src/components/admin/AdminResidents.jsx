import React, { useState, useEffect } from 'react';
import { getEvidenceUrl } from '../../lib/incidentReports';
import { Users, Search, HeartHandshake, CheckCircle2, Phone, MapPin, Volume2 } from 'lucide-react';

export default function AdminResidents({
  residents = [],
  helpRequests = [],
  onResolveHelp,
  lang = 'id'
}) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('ALL');
  const [evidenceUrls, setEvidenceUrls] = useState({});

  useEffect(() => {
    let active = true;
    Promise.all(helpRequests.map(async r => { const paths = r.photo_paths?.length ? r.photo_paths : (r.photo_path ? [r.photo_path] : []); const signed = await Promise.all(paths.map(path => getEvidenceUrl(path))); return [r.id, signed.filter(Boolean)]; }))
      .then(items => { if (active) setEvidenceUrls(Object.fromEntries(items.filter(([, url]) => url))); });
    return () => { active = false; };
  }, [helpRequests]);

  const pendingRequests = helpRequests.filter(r => r.status === 'pending');

  const filtered = residents.filter(r => {
    const matchesSearch = r.name.toLowerCase().includes(search.toLowerCase()) ||
                          r.phone.includes(search) ||
                          r.area.toLowerCase().includes(search.toLowerCase());
    if (!matchesSearch) return false;

    if (filter === 'VULNERABLE') return r.needs?.elderlyOrDisabled || r.needs?.noSmartphone;
    if (filter === 'HELP_PENDING') return pendingRequests.some(p => p.userId === r.id);
    return true;
  });

  return (
    <div id="sec-residents" className="space-y-6 pb-24">
      
      {/* Title */}
      <div className="pb-4 border-b border-forest-900/10 dark:border-white/10">
        <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-forest-600 dark:text-forest-300">
          {lang === 'id' ? 'Manajemen Warga' : 'Resident Management'}
        </span>
        <h1 className="mt-0.5 font-display text-3xl sm:text-4xl text-forest-950 dark:text-ivory-50">
          {lang === 'id' ? (
            <>Warga & <em className="italic font-normal text-forest-600 dark:text-forest-300">Bantuan Darurat</em></>
          ) : (
            <>Residents & <em className="italic font-normal text-forest-600 dark:text-forest-300">Help Requests</em></>
          )}
        </h1>
        <p className="text-xs text-forest-700/90 dark:text-ivory-300 mt-0.5">
          {lang === 'id' ? 'Pantau warga rentan dan respon permintaan evakuasi fisik' : 'Monitor vulnerable residents and respond to evacuation requests'}
        </p>
      </div>

      {/* PENDING HELP REQUESTS BOX */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-xs uppercase tracking-wider text-coral-700 dark:text-coral-400">
            <HeartHandshake className="w-4 h-4" />
            <span>Permintaan Bantuan Aktif ({pendingRequests.length}):</span>
          </div>
        </div>

        {pendingRequests.length === 0 ? (
          <div className="p-4.5 rounded-3xl glass-panel text-forest-800 dark:text-ivory-200 text-xs font-semibold flex items-center gap-2.5 border border-forest-300/40">
            <CheckCircle2 className="w-5 h-5 text-forest-600 dark:text-forest-400" />
            <span>Semua warga dalam status aman. Tidak ada permintaan bantuan pending.</span>
          </div>
        ) : (
          <div className="space-y-3">
            {pendingRequests.map(req => (
              <div 
                key={req.id}
                className="p-4.5 rounded-3xl glass-panel border border-coral-400 bg-coral-50/70 dark:bg-coral-950/40 shadow-glow-coral flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in fade-in duration-200"
              >
                <div>
                  <div className="font-bold text-sm text-coral-950 dark:text-coral-200 flex items-center gap-2">
                    <span>{req.userName}</span>
                    <span className="px-2 py-0.5 rounded-md bg-coral-200 dark:bg-coral-900 text-coral-900 dark:text-coral-100 text-[10px] font-bold">
                      {req.area} / {req.rt}
                    </span>
                  </div>

                  <p className="text-xs text-forest-800 dark:text-ivory-200 mt-1">
                    "{req.notes}"
                  </p>
                  {req.address && <p className="text-xs text-forest-700 dark:text-ivory-200 mt-1"><b>Alamat:</b> {req.address}</p>}
                  {req.latitude != null && req.longitude != null && <a className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-700 underline mt-1" href={`https://www.google.com/maps?q=${req.latitude},${req.longitude}`} target="_blank" rel="noreferrer"><MapPin className="w-3 h-3"/>Buka lokasi GPS</a>}
                  {req.people_count && <p className="text-xs mt-1">Jumlah orang: {req.people_count} {req.special_needs ? `· Kebutuhan: ${req.special_needs}` : ''}</p>}
                  {evidenceUrls[req.id]?.length > 0 && <div className="mt-2 grid grid-cols-2 sm:grid-cols-3 gap-2">{evidenceUrls[req.id].map((url,i)=><a key={url} href={url} target="_blank" rel="noreferrer"><img src={url} alt={`Bukti foto permintaan bantuan ${i+1}`} className="w-full h-32 rounded-xl object-cover"/><span className="text-[10px] text-forest-500">Foto {i+1}</span></a>)}</div>}

                  <div className="text-[11px] text-coral-700 dark:text-coral-300 mt-1 flex items-center gap-2">
                    <span className="flex items-center gap-1 font-mono">
                      <Phone className="w-3 h-3" />
                      {req.userPhone}
                    </span>
                    <span>• {new Date(req.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                </div>

                <button
                  onClick={() => onResolveHelp(req.id)}
                  className="py-2.5 px-4.5 rounded-2xl bg-forest-700 hover:bg-forest-800 text-ivory-50 text-xs font-bold shadow-md flex items-center justify-center gap-1.5 touch-target flex-shrink-0 btn-tactile border border-forest-500/50"
                >
                  <CheckCircle2 className="w-4 h-4 text-forest-300" />
                  <span>Tandai Selesai</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* SEARCHABLE RESIDENTS LIST */}
      <section className="p-5 sm:p-6 rounded-3xl glass-panel space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="font-bold text-sm sm:text-base text-forest-950 dark:text-ivory-50">
            Daftar Warga Wilayah ({filtered.length})
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-2 text-xs font-bold">
            <button
              onClick={() => setFilter('ALL')}
              className={`px-3 py-1 rounded-xl btn-tactile ${filter === 'ALL' ? 'bg-forest-700 text-ivory-50' : 'bg-ivory-200 dark:bg-forest-900 text-forest-800 dark:text-ivory-200'}`}
            >
              Semua
            </button>
            <button
              onClick={() => setFilter('VULNERABLE')}
              className={`px-3 py-1 rounded-xl btn-tactile ${filter === 'VULNERABLE' ? 'bg-amber-500 text-forest-950 font-black' : 'bg-ivory-200 dark:bg-forest-900 text-forest-800 dark:text-ivory-200'}`}
            >
              Lansia / Inklusi
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="w-4 h-4 text-forest-600 absolute left-3.5 top-3.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama, nomor HP, atau wilayah RW..."
            className="w-full pl-9 pr-4 py-2.5 rounded-2xl bg-ivory-100/70 dark:bg-forest-900/60 border border-ivory-300 dark:border-forest-700 text-xs text-forest-900 dark:text-ivory-50 focus-visible:ring-2 focus-visible:ring-forest-600"
          />
        </div>

        {/* Table / Cards */}
        <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
          {filtered.map(res => (
            <div
              key={res.id}
              className="p-3.5 rounded-2xl glass-card-interactive flex items-center justify-between gap-3 text-xs"
            >
              <div>
                <div className="font-bold text-forest-950 dark:text-ivory-50 flex items-center gap-2">
                  <span>{res.name}</span>
                  <span className="px-2 py-0.5 rounded-md glass-panel font-normal text-[10px]">
                    {res.area} / {res.rt}
                  </span>
                </div>

                <div className="text-[11px] text-forest-600 dark:text-ivory-300 mt-0.5">
                  HP: <span className="font-mono">{res.phone}</span>
                </div>
                {(res.needs?.elderlyOrDisabled || res.needs?.noSmartphone) && (
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {res.needs?.elderlyOrDisabled && (
                      <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300 text-[10px] font-bold">Lansia / Disabilitas</span>
                    )}
                    {res.needs?.noSmartphone && (
                      <span className="px-2 py-0.5 rounded-full bg-coral-100 text-coral-800 dark:bg-coral-900/40 dark:text-coral-300 text-[10px] font-bold">Tanpa HP</span>
                    )}
                  </div>
                )}
              </div>

              <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                res.safetyStatus === 'needs_help' 
                  ? 'bg-coral-100 text-coral-800 dark:bg-coral-950 dark:text-coral-300 animate-pulse' 
                  : 'bg-forest-100 text-forest-800 dark:bg-forest-950 dark:text-forest-300'
              }`}>
                {res.safetyStatus === 'needs_help' ? 'Butuh Bantuan' : 'Aman'}
              </span>
            </div>
          ))}
        </div>
      </section>

    </div>
  );
}
