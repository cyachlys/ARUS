import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle, CheckCircle2, Clock3, Loader2, MapPin, Phone,
  RefreshCw, ShieldCheck, Building2, Users, Radio
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import IndonesiaWeatherMap from '../IndonesiaWeatherMap';
import IncidentReportsPanel from '../IncidentReportsPanel';
import { getEvidenceUrl } from '../../lib/incidentReports';

const STATUS = {
  pending: { label: 'Menunggu', labelEn: 'Pending', style: 'bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200' },
  assigned: { label: 'Ditugaskan', labelEn: 'Assigned', style: 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-200' },
  on_the_way: { label: 'Menuju Lokasi', labelEn: 'On The Way', style: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-200' },
  in_progress: { label: 'Dalam Penanganan', labelEn: 'In Progress', style: 'bg-orange-100 text-orange-800 dark:bg-orange-950/60 dark:text-orange-200' },
  handled: { label: 'Selesai', labelEn: 'Handled', style: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200' },
};

const STAGES = [
  { key: 'pending', labelId: 'Pending', labelEn: 'Pending' },
  { key: 'assigned', labelId: 'Assigned', labelEn: 'Assigned' },
  { key: 'on_the_way', labelId: 'On The Way', labelEn: 'On The Way' },
  { key: 'in_progress', labelId: 'In Progress', labelEn: 'In Progress' },
  { key: 'handled', labelId: 'Handled', labelEn: 'Handled' },
];

export default function SARDashboard({ lang = 'id', initialFilter = 'active', shelters = [] }) {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState(initialFilter);
  const [evidenceUrls, setEvidenceUrls] = useState({});
  const [sharingLocation, setSharingLocation] = useState(false);
  const [locationMessage, setLocationMessage] = useState('');
  const isId = lang === 'id';

  useEffect(() => {
    setFilter(initialFilter);
  }, [initialFilter]);

  const loadRequests = useCallback(async () => {
    if (!supabase) { setError('Supabase belum dikonfigurasi.'); setLoading(false); return; }
    const { data, error: queryError } = await supabase
      .from('help_requests').select('*').order('timestamp', { ascending: false });
    if (queryError) setError(queryError.message);
    else {
      setRequests(data || []); setError('');
      const pairs = await Promise.all((data || []).map(async (r) => {
        const paths = r.photo_paths?.length ? r.photo_paths : (r.photo_path ? [r.photo_path] : []);
        const signed = await Promise.all(paths.map((path) => getEvidenceUrl(path)));
        return [r.id, signed.filter(Boolean)];
      }));
      setEvidenceUrls(Object.fromEntries(pairs.filter(([, signed]) => signed.length)));
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadRequests();
    if (!supabase) return undefined;
    const channel = supabase.channel('sar-help-requests-live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'help_requests' }, loadRequests)
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [loadRequests]);

  // GPS sharing runs only while the SAR operator explicitly enables it and this dashboard stays open.
  const activeRequestIds = requests.filter((r) => ['assigned', 'on_the_way', 'in_progress'].includes(r.status)).map((r) => r.id);
  const activeRequestIdsKey = activeRequestIds.join('|');

  useEffect(() => {
    if (!sharingLocation) return undefined;
    if (!navigator.geolocation) { setLocationMessage('Browser ini tidak mendukung GPS.'); setSharingLocation(false); return undefined; }
    const activeIds = activeRequestIdsKey ? activeRequestIdsKey.split('|') : [];
    if (!activeIds.length) { setLocationMessage('Belum ada tugas yang dikonfirmasi untuk dibagikan lokasinya.'); setSharingLocation(false); return undefined; }
    setLocationMessage('Meminta izin lokasi perangkat…');
    const watchId = navigator.geolocation.watchPosition(async (position) => {
      const { latitude, longitude } = position.coords;
      const updatedAt = new Date().toISOString();
      const results = await Promise.all(activeIds.map((id) => supabase.from('help_requests').update({
        sar_latitude: latitude,
        sar_longitude: longitude,
        sar_location_updated_at: updatedAt
      }).eq('id', id)));
      const failed = results.find((result) => result.error);
      if (failed) setLocationMessage(`Gagal memperbarui GPS: ${failed.error.message}`);
      else setLocationMessage(`Lokasi dibagikan · diperbarui ${new Date(updatedAt).toLocaleTimeString('id-ID')}`);
    }, (geoError) => {
      setLocationMessage(geoError.code === 1 ? 'Izin lokasi ditolak. Aktifkan izin lokasi browser.' : 'Lokasi belum tersedia. Periksa GPS dan koneksi.');
    }, { enableHighAccuracy: true, maximumAge: 10000, timeout: 20000 });
    return () => navigator.geolocation.clearWatch(watchId);
  }, [sharingLocation, activeRequestIdsKey]);

  const updateStatus = async (request, status) => {
    setBusyId(request.id); setError('');
    const now = new Date().toISOString();
    const updates = { status };
    if (status === 'assigned') updates.assigned_at = now;
    if (status === 'on_the_way') updates.en_route_at = now;
    if (status === 'in_progress') updates.in_progress_at = now;
    if (status === 'handled') {
      updates.handled_at = new Date().toISOString();
      updates.handled_by = 'Tim SAR';
    }
    const { error: updateError } = await supabase.from('help_requests').update(updates).eq('id', request.id);
    if (updateError) setError(updateError.message);
    else await loadRequests();
    setBusyId(null);
  };

  const visibleRequests = useMemo(
    () => requests.filter((r) => filter === 'all' || (filter === 'active' ? r.status !== 'handled' : r.status === 'handled')),
    [requests, filter]
  );

  const counts = useMemo(() => ({
    total: requests.length,
    pending: requests.filter((r) => r.status === 'pending').length,
    assigned: requests.filter((r) => r.status === 'assigned').length,
    progress: requests.filter((r) => ['on_the_way', 'in_progress'].includes(r.status)).length,
  }), [requests]);

  return (
    <div className="space-y-6 pb-20">
      {/* Editorial Header & Live GPS Bar */}
      <header className="space-y-4 pb-4 border-b border-forest-900/10 dark:border-white/10">
        <div>
          <div className="flex items-center gap-2 text-forest-600 dark:text-forest-300 text-[11px] font-bold uppercase tracking-[0.16em]">
            <ShieldCheck className="w-4 h-4 text-coral-500" />
            <span>{isId ? 'Pusat Koordinasi Penyelamatan' : 'Rescue Coordination Center'}</span>
          </div>
          <h1 className="mt-0.5 font-display text-3xl sm:text-4xl text-forest-950 dark:text-ivory-50">
            SAR <em className="italic font-normal text-forest-600 dark:text-forest-300">Rescue</em> Dashboard
          </h1>
          <p className="text-xs text-forest-700/90 dark:text-ivory-300 mt-0.5">
            {isId ? 'Kelola permintaan penyelamatan, progres penanganan, dan koordinasi GPS lapangan.' : 'Manage emergency rescue requests, response stages, and live field GPS sharing.'}
          </p>
        </div>

        <div className="glass-panel rounded-2xl border-blue-200/70 dark:border-blue-900/70 p-4 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-bold text-blue-950 dark:text-blue-100">
              <Radio className={`w-4 h-4 ${sharingLocation ? 'text-coral-500 animate-pulse' : 'text-blue-600'}`} />
              <span>{isId ? 'Berbagi Lokasi GPS Tim SAR' : 'Share SAR Team Live GPS'}</span>
            </div>
            <button
              type="button"
              onClick={() => setSharingLocation((v) => !v)}
              className={`rounded-xl px-4 py-2 text-xs font-bold text-white btn-tactile ${sharingLocation ? 'bg-coral-600 hover:bg-coral-700' : 'bg-forest-600 hover:bg-forest-700'}`}
            >
              {sharingLocation ? (isId ? 'Hentikan Berbagi' : 'Stop Sharing') : (isId ? 'Aktifkan GPS' : 'Enable GPS')}
            </button>
          </div>
          <p className="text-xs text-blue-900/85 dark:text-blue-200">
            {locationMessage || (isId
              ? 'Aktifkan saat tim sudah menerima tugas. Lokasi hanya dibagikan selama dashboard SAR terbuka.'
              : 'Enable after accepting a task. Location is shared while this SAR dashboard remains open.')}
          </p>
        </div>
      </header>

      {/* Rescue Summary Stats */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <Stat icon={AlertTriangle} label={isId ? 'Total Permintaan' : 'Total Requests'} value={counts.total} />
        <Stat icon={Clock3} label={isId ? 'Menunggu' : 'Pending'} value={counts.pending} />
        <Stat icon={ShieldCheck} label={isId ? 'Ditugaskan' : 'Assigned'} value={counts.assigned} />
        <Stat icon={Loader2} label={isId ? 'Dalam Penanganan' : 'Active Rescue'} value={counts.progress} />
      </section>

      {/* Emergency Rescue Requests Management */}
      <section className="glass-panel rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl text-forest-950 dark:text-ivory-50">
              {isId ? 'Permintaan Bantuan Darurat' : 'Emergency Rescue Requests'}
            </h2>
            <p className="text-xs text-forest-600 dark:text-ivory-300">
              {isId ? 'Progres: Pending → Assigned → On The Way → In Progress → Handled' : 'Progression: Pending → Assigned → On The Way → In Progress → Handled'}
            </p>
          </div>
          <button
            onClick={loadRequests}
            className="min-h-10 px-3.5 rounded-xl bg-ivory-100/80 hover:bg-white dark:bg-forest-900/70 border border-forest-900/10 dark:border-white/10 text-xs font-semibold flex items-center gap-2 btn-tactile"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{isId ? 'Muat ulang' : 'Refresh'}</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            ['active', isId ? 'Aktif' : 'Active'],
            ['completed', isId ? 'Riwayat Selesai' : 'Completed History'],
            ['all', isId ? 'Semua' : 'All']
          ].map(([id, label]) => (
            <button
              key={id}
              onClick={() => setFilter(id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors btn-tactile ${
                filter === id
                  ? 'bg-forest-600 text-white shadow-sm'
                  : 'bg-ivory-200/70 dark:bg-white/5 text-forest-800 dark:text-ivory-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {error && <div role="alert" className="p-3 rounded-2xl bg-coral-50 text-coral-800 text-xs font-semibold">{error}</div>}

        {loading ? (
          <div className="space-y-3 py-4">
            <div className="h-28 rounded-2xl skeleton-shimmer" />
            <div className="h-28 rounded-2xl skeleton-shimmer" />
          </div>
        ) : visibleRequests.length === 0 ? (
          <div className="py-10 text-center text-sm text-forest-600 dark:text-ivory-300">
            {isId ? 'Tidak ada permintaan pada kategori ini.' : 'No requests in this category.'}
          </div>
        ) : (
          <div className="space-y-3.5">
            {visibleRequests.map((r) => {
              const status = STATUS[r.status] || STATUS.pending;
              const stageIdx = Math.max(0, STAGES.findIndex((s) => s.key === r.status));
              return (
                <article key={r.id} className="glass-card-interactive rounded-2xl p-4 sm:p-5 space-y-3">
                  <div className="flex flex-wrap justify-between gap-2">
                    <div>
                      <h3 className="font-bold text-base text-forest-950 dark:text-ivory-50">
                        {r.user_name || (isId ? 'Warga' : 'Resident')}
                      </h3>
                      <p className="text-[11px] text-forest-600 dark:text-ivory-400">
                        {r.timestamp ? new Date(r.timestamp).toLocaleString(isId ? 'id-ID' : 'en-US') : '-'}
                      </p>
                    </div>
                    <span className={`h-fit px-3 py-1 rounded-full text-xs font-bold ${status.style}`}>
                      {isId ? status.label : status.labelEn}
                    </span>
                  </div>

                  {/* 5-Stage Rescue Progression */}
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5">
                      {STAGES.map((st, idx) => (
                        <div
                          key={st.key}
                          className={`h-1.5 flex-1 rounded-full transition-colors ${
                            idx <= stageIdx ? 'bg-forest-600 dark:bg-forest-400' : 'bg-forest-200/70 dark:bg-forest-800'
                          }`}
                        />
                      ))}
                    </div>
                    <div className="flex justify-between text-[10px] font-semibold text-forest-600 dark:text-ivory-400">
                      {STAGES.map((st, idx) => (
                        <span key={st.key} className={idx <= stageIdx ? 'text-forest-800 dark:text-forest-200 font-bold' : 'opacity-60'}>
                          {isId ? st.labelId : st.labelEn}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-2 text-xs text-forest-700 dark:text-ivory-200">
                    <p className="flex items-center gap-2"><MapPin className="w-4 h-4 shrink-0 text-forest-600" />{r.area || '-'} · {r.rt || '-'}</p>
                    <p className="flex items-center gap-2 font-mono"><Phone className="w-4 h-4 shrink-0 text-forest-600" />{r.user_phone || '-'}</p>
                  </div>

                  {r.address && <p className="text-xs text-forest-700 dark:text-ivory-200"><b>{isId ? 'Alamat penjemputan:' : 'Pickup address:'}</b> {r.address}</p>}
                  {r.latitude != null && r.longitude != null && (
                    <a className="inline-flex items-center gap-1 text-xs font-bold text-forest-700 dark:text-forest-300 underline" href={`https://www.google.com/maps?q=${r.latitude},${r.longitude}`} target="_blank" rel="noreferrer">
                      <MapPin className="w-3.5 h-3.5" />{isId ? 'Buka lokasi GPS' : 'Open GPS location'}
                    </a>
                  )}
                  {r.sar_latitude != null && r.sar_longitude != null && (
                    <p className="text-xs text-blue-700 dark:text-blue-300">
                      {isId ? 'GPS Tim SAR dibagikan' : 'SAR GPS shared'} · {r.sar_location_updated_at ? new Date(r.sar_location_updated_at).toLocaleTimeString('id-ID') : ''}
                    </p>
                  )}

                  {evidenceUrls[r.id]?.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {evidenceUrls[r.id].map((url, i) => (
                        <a key={url} href={url} target="_blank" rel="noreferrer" className="block">
                          <img src={url} alt={`Foto kondisi darurat warga ${i + 1}`} className="w-full h-36 rounded-xl object-cover border border-forest-900/10" />
                          <span className="text-[10px] text-forest-500">Foto {i + 1}</span>
                        </a>
                      ))}
                    </div>
                  )}

                  <div className="text-xs text-forest-800 dark:text-ivory-200 space-y-1">
                    {r.people_count && <p><b>{isId ? 'Jumlah orang:' : 'People:'}</b> {r.people_count}</p>}
                    {r.special_needs && <p><b>{isId ? 'Kebutuhan khusus:' : 'Special needs:'}</b> {r.special_needs}</p>}
                    <p>
                      <b>{isId ? 'Kebutuhan:' : 'Needs:'}</b>{' '}
                      {Array.isArray(r.needs)
                        ? r.needs.join(', ')
                        : typeof r.needs === 'object' && r.needs
                          ? Object.entries(r.needs).filter(([, v]) => Boolean(v)).map(([k]) => k).join(', ') || '-'
                          : r.needs || '-'}
                    </p>
                    {r.notes && <p><b>{isId ? 'Catatan:' : 'Notes:'}</b> {r.notes}</p>}
                  </div>

                  {r.status !== 'handled' ? (
                    <div className="flex flex-wrap gap-2 pt-2 border-t border-forest-900/10 dark:border-white/10">
                      {r.status === 'pending' && (
                        <ActionButton disabled={busyId === r.id} onClick={() => updateStatus(r, 'assigned')} tone="blue">
                          {isId ? 'Konfirmasi & Ambil Tugas' : 'Confirm & Accept'}
                        </ActionButton>
                      )}
                      {r.status === 'assigned' && (
                        <ActionButton disabled={busyId === r.id} onClick={() => updateStatus(r, 'on_the_way')} tone="blue">
                          {isId ? 'Mulai Menuju Lokasi' : 'Start En Route'}
                        </ActionButton>
                      )}
                      {r.status === 'on_the_way' && (
                        <ActionButton disabled={busyId === r.id} onClick={() => updateStatus(r, 'in_progress')} tone="orange">
                          {isId ? 'Mulai Penanganan' : 'Start Assistance'}
                        </ActionButton>
                      )}
                      {r.status === 'in_progress' && (
                        <ActionButton disabled={busyId === r.id} onClick={() => updateStatus(r, 'handled')} tone="green">
                          <CheckCircle2 className="w-4 h-4" />
                          {isId ? 'Selesaikan Bantuan' : 'Complete Assistance'}
                        </ActionButton>
                      )}
                    </div>
                  ) : (
                    <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5 pt-1">
                      <CheckCircle2 className="w-4 h-4" />
                      {isId ? 'Permintaan telah diselesaikan' : 'Request completed'}
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Interactive Indonesia Map & BMKG Forecast */}
      <IndonesiaWeatherMap lang={lang} audience="sar" />

      {/* Verified Community Flood Reports (Preparedness Only) */}
      <IncidentReportsPanel role="sar" lang={lang} />

      {/* Shelters Directory */}
      <section className="glass-panel rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl text-forest-950 dark:text-ivory-50 flex items-center gap-2">
              <Building2 className="w-5 h-5 text-forest-600" />
              <span>{isId ? 'Lokasi Shelter Evakuasi' : 'Evacuation Shelters'}</span>
            </h2>
            <p className="text-xs text-forest-600 dark:text-ivory-300">
              {isId ? 'Daftar lokasi evakuasi untuk koordinasi Tim SAR.' : 'Available evacuation locations for SAR coordination.'}
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-forest-50 dark:bg-white/5 text-xs font-bold text-forest-700 dark:text-ivory-200">
            {shelters.length} {isId ? 'lokasi' : 'locations'}
          </span>
        </div>

        {shelters.length === 0 ? (
          <div className="py-6 text-center text-sm text-forest-600 dark:text-ivory-300">
            {isId ? 'Belum ada data shelter. Periksa menu Shelter di Admin.' : 'No shelter data available.'}
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3.5">
            {shelters.map((shelter) => (
              <article key={shelter.id} className="glass-card-interactive rounded-2xl p-4 space-y-2">
                <h3 className="font-bold text-forest-950 dark:text-ivory-50">{shelter.name}</h3>
                <p className="text-xs text-forest-700 dark:text-ivory-200 flex items-start gap-2">
                  <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-forest-600" />
                  <span>{shelter.address || shelter.area || '-'}</span>
                </p>
                <p className="text-xs text-forest-600 dark:text-ivory-300 flex items-center gap-2">
                  <Users className="w-4 h-4 text-forest-600" />
                  {isId ? 'Kapasitas' : 'Capacity'}: {Number(shelter.capacity || 0).toLocaleString(isId ? 'id-ID' : 'en-US')} {isId ? 'orang' : 'people'}
                </p>
                {shelter.elevation && <p className="text-xs text-forest-600 dark:text-ivory-300">{isId ? 'Ketinggian' : 'Elevation'}: {shelter.elevation}</p>}
                {shelter.contact && <p className="text-xs text-coral-700 dark:text-coral-300 font-semibold">{isId ? 'Kontak' : 'Contact'}: {shelter.contact}</p>}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function Stat({ icon: Icon, label, value }) {
  return (
    <div className="glass-card-interactive rounded-2xl p-4">
      <div className="flex items-center gap-2 text-forest-600 dark:text-ivory-300">
        <Icon className="w-4 h-4 text-forest-600 dark:text-forest-300" />
        <span className="text-xs font-semibold">{label}</span>
      </div>
      <p className="mt-2 text-2xl sm:text-3xl font-extrabold font-mono text-forest-950 dark:text-ivory-50">{value}</p>
    </div>
  );
}

function ActionButton({ children, onClick, disabled, tone }) {
  const colors = {
    blue: 'bg-forest-600 hover:bg-forest-700',
    orange: 'bg-orange-600 hover:bg-orange-700',
    green: 'bg-emerald-600 hover:bg-emerald-700',
  };
  return (
    <button
      disabled={disabled}
      onClick={onClick}
      className={`min-h-10 px-4 py-2 rounded-xl text-white text-xs font-bold flex items-center gap-1.5 disabled:opacity-50 btn-tactile ${colors[tone]}`}
    >
      {disabled ? <Loader2 className="w-4 h-4 animate-spin" /> : children}
    </button>
  );
}
