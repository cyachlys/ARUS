import React, { useState } from 'react';
import { Settings, Save, CheckCircle2, Trash2, Plus, Building2 } from 'lucide-react';

export default function AdminSettings({
  thresholds,
  onUpdateThresholds,
  shelters,
  onSaveShelter,
  onDeleteShelter,
  lang = 'id'
}) {
  const [waspada, setWaspada] = useState(thresholds.waspada);
  const [siaga, setSiaga] = useState(thresholds.siaga);
  const [bahaya, setBahaya] = useState(thresholds.bahaya);

  const [newShelterName, setNewShelterName] = useState('');
  const [newShelterAddress, setNewShelterAddress] = useState('');
  const [newShelterCapacity, setNewShelterCapacity] = useState('150');
  const [newShelterElevation, setNewShelterElevation] = useState('+20 mdpl');
  const [newShelterContact, setNewShelterContact] = useState('');

  const [feedback, setFeedback] = useState('');
  const [savingThresholds, setSavingThresholds] = useState(false);
  const [savingShelter, setSavingShelter] = useState(false);

  const handleSaveThresholds = async (e) => {
    e.preventDefault();
    if (savingThresholds) return;
    const values = [waspada, siaga, bahaya].map((value) => Number(value));
    if (values.some((value) => !Number.isFinite(value) || value <= 0 || value > 1000)) {
      setFeedback('Ambang batas harus berupa angka antara 1–1000 cm.');
      return;
    }
    if (!(values[0] < values[1] && values[1] < values[2])) {
      setFeedback('Urutan ambang batas harus Waspada < Siaga < Bahaya.');
      return;
    }
    setSavingThresholds(true);
    try {
      const saved = await onUpdateThresholds({ waspada: values[0], siaga: values[1], bahaya: values[2] });
      if (saved === false || saved == null) throw new Error('Gagal menyimpan ambang batas. Periksa koneksi dan izin akun Admin.');
      setFeedback('Ambang batas berhasil disimpan.');
    } catch (error) {
      setFeedback(error?.message || 'Gagal menyimpan ambang batas. Coba lagi.');
    } finally {
      setSavingThresholds(false);
      setTimeout(() => setFeedback(''), 5000);
    }
  };

  const handleAddShelter = async (e) => {
    e.preventDefault();
    if (savingShelter) return;
    const name = newShelterName.trim();
    const address = newShelterAddress.trim();
    const capacity = Number(newShelterCapacity);
    const contact = newShelterContact.trim();
    if (name.length < 3 || name.length > 100) { setFeedback('Nama posko harus 3–100 karakter.'); return; }
    if (address.length < 5 || address.length > 250) { setFeedback('Alamat posko wajib diisi (5–250 karakter).'); return; }
    if (!Number.isInteger(capacity) || capacity < 1 || capacity > 100000) { setFeedback('Kapasitas harus berupa bilangan bulat antara 1–100000 orang.'); return; }
    if (contact && !/^[0-9+()\-\s]{6,25}$/.test(contact)) { setFeedback('Nomor kontak tidak valid. Gunakan 6–25 karakter angka atau +()- .'); return; }
    setSavingShelter(true);
    try {
      const saved = await onSaveShelter({ name, area: 'RW 03', address, capacity, elevation: newShelterElevation.trim(), contact, notes: 'Titik aman tambahan' });
      if (!saved) throw new Error('Gagal menyimpan titik evakuasi. Periksa koneksi dan izin Supabase.');
      setNewShelterName(''); setNewShelterAddress(''); setNewShelterCapacity('150'); setNewShelterContact('');
      setFeedback('Titik evakuasi berhasil disimpan.');
    } catch (error) { setFeedback(error?.message || 'Terjadi kesalahan saat menyimpan posko.'); }
    finally { setSavingShelter(false); setTimeout(() => setFeedback(''), 5000); }
  };

  return (
    <div id="sec-settings" className="space-y-6 pb-24">
      
      {/* Title */}
      <div className="pb-4 border-b border-forest-900/10 dark:border-white/10">
        <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-forest-600 dark:text-forest-300">
          {lang === 'id' ? 'Konfigurasi Sistem' : 'System Configuration'}
        </span>
        <h1 className="mt-0.5 font-display text-3xl sm:text-4xl text-forest-950 dark:text-ivory-50">
          {lang === 'id' ? (
            <>Ambang Batas & <em className="italic font-normal text-forest-600 dark:text-forest-300">Posko Aman</em></>
          ) : (
            <>Thresholds & <em className="italic font-normal text-forest-600 dark:text-forest-300">Shelters</em></>
          )}
        </h1>
        <p className="text-xs text-forest-700/90 dark:text-ivory-300 mt-0.5">
          {lang === 'id' ? 'Sesuaikan batas ketinggian air dan daftar posko aman' : 'Configure sensor water thresholds and shelter directory'}
        </p>
      </div>

      {feedback && (
        <div className="p-3.5 rounded-2xl bg-forest-700 text-ivory-50 text-xs font-bold flex items-center gap-2 shadow-md">
          <CheckCircle2 className="w-4 h-4 text-forest-300" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Thresholds Form */}
      <section className="p-5 sm:p-6 rounded-3xl glass-panel space-y-4">
        <h3 className="text-sm sm:text-base font-bold text-forest-950 dark:text-ivory-50">
          Ambang Batas Ketinggian Air (cm)
        </h3>

        <form onSubmit={handleSaveThresholds} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="th-waspada" className="block text-xs font-bold text-amber-700 dark:text-amber-400 mb-1">
                Waspada (cm)
              </label>
              <input
                id="th-waspada" type="number" min="1" max="1000" step="1" required
                value={waspada}
                onChange={(e) => setWaspada(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-ivory-100/70 dark:bg-forest-900/60 border border-ivory-300 dark:border-forest-700 text-xs font-mono font-bold"
              />
            </div>

            <div>
              <label htmlFor="th-siaga" className="block text-xs font-bold text-orange-700 dark:text-orange-400 mb-1">
                Siaga (cm)
              </label>
              <input
                id="th-siaga" type="number" min="1" max="1000" step="1" required
                value={siaga}
                onChange={(e) => setSiaga(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-ivory-100/70 dark:bg-forest-900/60 border border-ivory-300 dark:border-forest-700 text-xs font-mono font-bold"
              />
            </div>

            <div>
              <label htmlFor="th-bahaya" className="block text-xs font-bold text-coral-700 dark:text-coral-400 mb-1">
                Bahaya (cm)
              </label>
              <input
                id="th-bahaya" type="number" min="1" max="1000" step="1" required
                value={bahaya}
                onChange={(e) => setBahaya(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-ivory-100/70 dark:bg-forest-900/60 border border-ivory-300 dark:border-forest-700 text-xs font-mono font-bold"
              />
            </div>
          </div>

          <button
            type="submit" disabled={savingThresholds}
            className="py-2.5 px-4.5 rounded-2xl bg-forest-700 hover:bg-forest-800 text-ivory-50 text-xs font-bold flex items-center gap-1.5 touch-target shadow-md btn-tactile"
          >
            <Save className="w-4 h-4" />
            <span>{savingThresholds ? 'Menyimpan...' : 'Simpan Ambang Batas'}</span>
          </button>
        </form>
      </section>

      {/* Evacuation Points Editor */}
      <section className="p-5 sm:p-6 rounded-3xl glass-panel space-y-4">
        <h3 className="text-sm sm:text-base font-bold text-forest-950 dark:text-ivory-50 flex items-center gap-2">
          <Building2 className="w-4 h-4 text-forest-600 dark:text-forest-400" />
          <span>Kelola Titik Evakuasi Aman ({shelters.length})</span>
        </h3>

        {/* List of Shelters with Delete */}
        <div className="space-y-2.5">
          {shelters.map(sh => (
            <div
              key={sh.id}
              className="p-3.5 rounded-2xl glass-card-interactive flex items-center justify-between gap-2 text-xs"
            >
              <div>
                <div className="font-bold text-forest-950 dark:text-ivory-50">{sh.name}</div>
                <div className="text-[11px] text-forest-600 dark:text-ivory-300">{sh.address} • Kapasitas: {sh.capacity} orang ({sh.elevation})</div>
              </div>

              <button
                type="button"
                onClick={() => onDeleteShelter(sh.id)}
                className="p-2 text-forest-600 hover:text-coral-600 transition-colors btn-tactile"
                title="Hapus Posko"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        {/* Add New Shelter Form */}
        <form onSubmit={handleAddShelter} className="pt-3 border-t border-forest-100 dark:border-forest-800 space-y-3">
          <span className="text-xs font-bold text-forest-800 dark:text-ivory-200 block">
            Tambah Posko Evakuasi Baru:
          </span>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              type="text" required minLength={3} maxLength={100}
              value={newShelterName}
              onChange={(e) => setNewShelterName(e.target.value)}
              placeholder="Nama Posko (contoh: Aula RW 04)"
              className="w-full px-3.5 py-2.5 rounded-2xl bg-ivory-100/70 dark:bg-forest-900/60 border border-ivory-300 dark:border-forest-700 text-xs"
            />
            <input
              type="text" required minLength={5} maxLength={250}
              value={newShelterAddress}
              onChange={(e) => setNewShelterAddress(e.target.value)}
              placeholder="Alamat Lokasi"
              className="w-full px-3.5 py-2.5 rounded-2xl bg-ivory-100/70 dark:bg-forest-900/60 border border-ivory-300 dark:border-forest-700 text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <input
              type="number" required min="1" max="100000" step="1"
              value={newShelterCapacity}
              onChange={(e) => setNewShelterCapacity(e.target.value)}
              placeholder="Kapasitas Orang"
              className="w-full px-3.5 py-2.5 rounded-2xl bg-ivory-100/70 dark:bg-forest-900/60 border border-ivory-300 dark:border-forest-700 text-xs"
            />
            <input
              type="tel" maxLength={25}
              value={newShelterContact}
              onChange={(e) => setNewShelterContact(e.target.value)}
              placeholder="Nomor Telepon Kontak"
              className="w-full px-3.5 py-2.5 rounded-2xl bg-ivory-100/70 dark:bg-forest-900/60 border border-ivory-300 dark:border-forest-700 text-xs"
            />
          </div>

          <button
            type="submit" disabled={savingThresholds}
            className="py-2.5 px-4.5 rounded-2xl bg-forest-900 dark:bg-ivory-100 text-ivory-50 dark:text-forest-950 text-xs font-bold flex items-center gap-1.5 touch-target shadow-md btn-tactile"
          >
            <Plus className="w-4 h-4" />
            <span>{savingShelter ? 'Menyimpan...' : 'Tambah Posko'}</span>
          </button>
        </form>
      </section>

    </div>
  );
}
