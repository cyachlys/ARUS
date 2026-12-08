import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2, Eye, Image as ImageIcon, Loader2, MapPin,
  RefreshCw, Send, ShieldCheck, Info, XCircle
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { getEvidenceUrl, updateIncidentReport } from '../lib/incidentReports';

export default function IncidentReportsPanel({ role = 'admin', lang = 'id' }) {
  const [reports, setReports] = useState([]);
  const [urls, setUrls] = useState({});
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const isAdmin = role === 'admin';
  const isId = lang === 'id';

  const load = useCallback(async () => {
    if (!supabase) { setError('Supabase belum dikonfigurasi.'); setLoading(false); return; }
    setLoading(true);
    let query = supabase.from('incident_reports').select('*').order('created_at', { ascending: false });
    // SAR only receives reports that Admin has validated and explicitly shared.
    if (!isAdmin) query = query.eq('status', 'verified').eq('sent_to_sar', true);
    const { data, error: queryError } = await query;
    if (queryError) setError(queryError.message);
    else {
      setError(''); setReports(data || []);
      const pairs = await Promise.all((data || []).map(async (r) => {
        const paths = r.photo_paths?.length ? r.photo_paths : (r.photo_path ? [r.photo_path] : []);
        const signed = await Promise.all(paths.map((path) => getEvidenceUrl(path)));
        return [r.id, signed.filter(Boolean)];
      }));
      setUrls(Object.fromEntries(pairs.filter(([, signed]) => signed.length)));
    }
    setLoading(false);
  }, [isAdmin]);

  useEffect(() => {
    load();
    if (!supabase) return undefined;
    const channel = supabase.channel(`incident-reports-${role}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'incident_reports' }, load).subscribe();
    return () => supabase.removeChannel(channel);
  }, [load, role]);

  const act = async (report, updates) => {
    setBusy(report.id); setError('');
    try { await updateIncidentReport(report.id, updates); await load(); }
    catch (e) { setError(e.message || 'Perubahan gagal disimpan.'); }
    finally { setBusy(''); }
  };

  const statusLabel = (r) =>
    r.status === 'verified'
      ? (isId ? 'Terverifikasi' : 'Verified')
      : r.status === 'rejected'
        ? (isId ? 'Ditolak' : 'Rejected')
        : (isId ? 'Menunggu Verifikasi' : 'Pending Review');

  return (
    <section className="glass-panel rounded-3xl p-5 sm:p-6 space-y-4">
      <div className="flex items-start justify-between gap-3 pb-3 border-b border-forest-900/10 dark:border-white/10">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-forest-600 dark:text-forest-300 flex items-center gap-1.5">
            <ImageIcon className="w-3.5 h-3.5 text-coral-500" />
            <span>{isAdmin ? (isId ? 'Verifikasi Laporan Komunitas' : 'Community Report Verification') : (isId ? 'Informasi Kesiapsiagaan SAR' : 'SAR Preparedness Info')}</span>
          </span>
          <h2 className="mt-0.5 font-display text-2xl text-forest-950 dark:text-ivory-50">
            {isAdmin
              ? (isId ? 'Laporan Kondisi Banjir Warga' : 'Community Flood Reports')
              : (isId ? 'Laporan Banjir Terverifikasi' : 'Verified Flood Reports')}
          </h2>
          <p className="text-xs text-forest-700/85 dark:text-ivory-300 mt-0.5">
            {isAdmin
              ? (isId
                  ? 'Periksa bukti lapangan, verifikasi atau tolak laporan, lalu bagikan laporan terverifikasi ke SAR secara eksplisit.'
                  : 'Inspect field evidence, verify or reject reports, then explicitly share verified reports with SAR.')
              : (isId
                  ? 'Informasi kondisi banjir yang sudah divalidasi Admin sebagai referensi kesiapsiagaan (bukan tugas evakuasi otomatis).'
                  : 'Admin-verified flood conditions for preparedness reference only (never automatic rescue assignments).')}
          </p>
        </div>
        <button
          onClick={load}
          className="p-2.5 rounded-xl bg-ivory-100/80 hover:bg-white dark:bg-forest-900/70 border border-forest-900/10 dark:border-white/10 btn-tactile"
          aria-label="Refresh"
        >
          <RefreshCw className={`w-4 h-4 text-forest-700 dark:text-ivory-200 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {!isAdmin && (
        <div className="rounded-2xl border border-blue-200/80 bg-blue-50/80 dark:bg-blue-950/30 dark:border-blue-900 p-3.5 flex gap-2.5 text-xs text-blue-900 dark:text-blue-100">
          <Info className="w-4 h-4 shrink-0 mt-0.5" />
          <p>
            {isId
              ? <>Laporan ini hanya untuk pemantauan dan kesiapsiagaan Tim SAR. Permintaan penyelamatan tetap masuk melalui menu <b>Emergency Rescue Requests</b>.</>
              : <>These reports are for SAR preparedness monitoring only. Rescue dispatches arrive exclusively via <b>Emergency Rescue Requests</b>.</>}
          </p>
        </div>
      )}

      {error && <p role="alert" className="rounded-2xl bg-coral-50 text-coral-800 border border-coral-200 p-3 text-xs font-semibold">{error}</p>}

      {loading ? (
        <div className="space-y-3 py-2">
          <div className="h-24 rounded-2xl skeleton-shimmer" />
          <div className="h-24 rounded-2xl skeleton-shimmer" />
        </div>
      ) : reports.length === 0 ? (
        <div className="py-8 text-center text-sm text-forest-600 dark:text-ivory-300">
          {isAdmin
            ? (isId ? 'Belum ada laporan banjir dari warga.' : 'No community flood reports yet.')
            : (isId ? 'Belum ada informasi banjir terverifikasi yang dibagikan Admin.' : 'No verified flood reports shared by Admin yet.')}
        </div>
      ) : (
        <div className="space-y-3.5">
          {reports.map((r) => (
            <article key={r.id} className="glass-card-interactive rounded-2xl p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap justify-between gap-2">
                <div>
                  <h3 className="font-bold text-sm text-forest-950 dark:text-ivory-50">
                    {r.reporter_name || 'Warga'} · {r.area} / {r.rt}
                  </h3>
                  <p className="text-[11px] text-forest-600 dark:text-ivory-400">
                    {r.created_at ? new Date(r.created_at).toLocaleString(isId ? 'id-ID' : 'en-US') : '-'}
                  </p>
                </div>
                <span className={`h-fit rounded-full px-3 py-1 text-[10px] font-extrabold ${
                  r.status === 'verified'
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200'
                    : r.status === 'rejected'
                      ? 'bg-coral-100 text-coral-800 dark:bg-coral-950/60 dark:text-coral-200'
                      : 'bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200'
                }`}>
                  {statusLabel(r)}
                </span>
              </div>

              <p className="text-sm text-forest-800 dark:text-ivory-100 leading-relaxed">{r.description}</p>

              <div className="grid sm:grid-cols-2 gap-2 text-xs text-forest-700 dark:text-ivory-200">
                <p className="flex items-start gap-1.5">
                  <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5 text-forest-600" />
                  <span>{r.address}</span>
                </p>
                <p className="font-mono">
                  {isId ? 'Perkiraan air:' : 'Est. water:'}{' '}
                  <strong>{r.water_level_cm != null ? `${r.water_level_cm} cm` : (isId ? 'Tidak dicantumkan' : 'Not specified')}</strong>
                </p>
              </div>

              {r.latitude != null && r.longitude != null && (
                <a
                  className="inline-flex items-center gap-1 text-xs font-bold text-forest-700 dark:text-forest-300 underline"
                  href={`https://www.google.com/maps?q=${r.latitude},${r.longitude}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  {isId ? 'Buka titik GPS' : 'Open GPS location'}
                </a>
              )}

              {urls[r.id]?.length ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {urls[r.id].map((url, i) => (
                    <a key={url} href={url} target="_blank" rel="noreferrer" className="block group">
                      <img src={url} alt={`Bukti foto laporan banjir ${i + 1}`} className="w-full h-36 rounded-xl object-cover border border-forest-900/10 group-hover:opacity-90 transition-opacity" />
                      <span className="mt-1 inline-flex items-center gap-1 text-[11px] text-forest-600 dark:text-ivory-300">
                        <Eye className="w-3 h-3" />Foto {i + 1}
                      </span>
                    </a>
                  ))}
                </div>
              ) : (r.photo_path || r.photo_paths?.length) ? (
                <p className="text-xs text-forest-500">{isId ? 'Foto bukti belum dapat dimuat.' : 'Evidence photo could not be loaded.'}</p>
              ) : null}

              {isAdmin && (
                <div className="flex flex-wrap gap-2 pt-2 border-t border-forest-900/10 dark:border-white/10">
                  {r.status === 'pending' && (
                    <>
                      <button
                        disabled={busy === r.id}
                        onClick={() => act(r, { status: 'verified', verified_at: new Date().toISOString() })}
                        className="rounded-xl bg-forest-600 hover:bg-forest-700 px-3.5 py-2 text-xs font-bold text-white disabled:opacity-50 flex items-center gap-1.5 btn-tactile"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{isId ? 'Verifikasi Laporan' : 'Verify Report'}</span>
                      </button>
                      <button
                        disabled={busy === r.id}
                        onClick={() => act(r, { status: 'rejected', sent_to_sar: false })}
                        className="rounded-xl border border-coral-300 hover:bg-coral-50 dark:border-coral-800 px-3.5 py-2 text-xs font-bold text-coral-700 dark:text-coral-300 disabled:opacity-50 flex items-center gap-1.5 btn-tactile"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>{isId ? 'Tolak' : 'Reject'}</span>
                      </button>
                    </>
                  )}
                  {r.status === 'verified' && !r.sent_to_sar && (
                    <button
                      disabled={busy === r.id}
                      onClick={() => act(r, { sent_to_sar: true, shared_with_sar_at: new Date().toISOString() })}
                      className="rounded-xl bg-blue-700 hover:bg-blue-800 px-3.5 py-2 text-xs font-bold text-white disabled:opacity-50 flex items-center gap-1.5 btn-tactile"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{isId ? 'Bagikan Info Kesiapsiagaan ke SAR' : 'Share Preparedness Info with SAR'}</span>
                    </button>
                  )}
                  {r.status === 'verified' && r.sent_to_sar && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 dark:text-blue-300">
                      <ShieldCheck className="w-4 h-4" />
                      {isId ? 'Info kesiapsiagaan sudah dibagikan ke SAR' : 'Preparedness info shared with SAR'}
                    </span>
                  )}
                </div>
              )}

              {!isAdmin && (
                <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5 pt-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>
                    {isId ? 'Divalidasi Admin' : 'Verified by Admin'}
                    {r.shared_with_sar_at ? ` · ${isId ? 'Dibagikan' : 'Shared'} ${new Date(r.shared_with_sar_at).toLocaleString(isId ? 'id-ID' : 'en-US')}` : ''}
                  </span>
                </p>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
