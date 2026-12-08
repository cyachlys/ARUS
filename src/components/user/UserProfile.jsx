import React, { useState, useRef, useEffect } from 'react';
import { User, Phone, MapPin, Type, Globe, LogOut, CheckCircle2, Download, Trash2 } from 'lucide-react';

export default function UserProfile({
  user,
  onUpdateProfile,
  onLogout,
  textSize,
  onTextSizeChange,
  lang,
  onLangToggle,
  onDeleteAccount,
  onExportData
}) {
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [area, setArea] = useState(user?.area || 'RW 03');
  const [rt, setRt] = useState(user?.rt || 'RT 04');
  const [isElderly, setIsElderly] = useState(user?.needs?.elderlyOrDisabled || false);
  const [noPhone, setNoPhone] = useState(user?.needs?.noSmartphone || false);
  const [confirmedMsg, setConfirmedMsg] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const cancelRef = useRef(null);
  useEffect(() => { if (confirmDelete) cancelRef.current?.focus(); }, [confirmDelete]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaveError('');
    setConfirmedMsg('');
    try {
      const result = await onUpdateProfile({
        name,
        phone,
        area,
        rt,
        needs: {
          elderlyOrDisabled: isElderly,
          noSmartphone: noPhone
        }
      });
      if (!result?.success) {
        setSaveError(result?.error || (lang === 'id' ? 'Profil gagal disimpan.' : 'Profile could not be saved.'));
        return;
      }
      setConfirmedMsg(lang === 'id' ? 'Tersimpan.' : 'Saved.');
      setTimeout(() => setConfirmedMsg(''), 3000);
    } catch (error) {
      setSaveError(error?.message || 'Terjadi kesalahan saat menyimpan profil.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div id="sec-profile" className="space-y-6 pb-20">
      
      {/* Editorial Header */}
      <div className="pb-4 border-b border-forest-900/10 dark:border-white/10">
        <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-forest-600 dark:text-forest-300">
          {lang === 'id' ? 'Akun & Preferensi' : 'Account & Preferences'}
        </span>
        <h1 className="mt-0.5 font-display text-3xl sm:text-4xl text-forest-950 dark:text-ivory-50">
          {lang === 'id' ? (
            <>Profil <em className="italic font-normal text-forest-600 dark:text-forest-300">Warga</em></>
          ) : (
            <>Resident <em className="italic font-normal text-forest-600 dark:text-forest-300">Profile</em></>
          )}
        </h1>
        <p className="text-xs text-forest-700/90 dark:text-ivory-300 mt-0.5">
          {lang === 'id' ? 'Perbarui informasi pribadi, kebutuhan bantuan, dan pengaturan akun.' : 'Update personal details, assistance needs, and account settings.'}
        </p>
      </div>

      {confirmedMsg && (
        <div className="p-3.5 rounded-2xl bg-forest-700 text-ivory-50 text-xs font-bold flex items-center gap-2 shadow-md">
          <CheckCircle2 className="w-4 h-4 text-forest-300" />
          <span>{confirmedMsg}</span>
        </div>
      )}

      {saveError && (
        <div role="alert" className="p-3.5 rounded-2xl bg-coral-100 text-coral-900 text-xs font-bold">
          {saveError}
        </div>
      )}

      {/* Profile Form */}
      <form onSubmit={handleSave} className="p-5 sm:p-6 rounded-3xl glass-panel space-y-4">
        <div>
          <label htmlFor="pf-name" className="block text-xs font-bold text-forest-900 dark:text-ivory-200 mb-1">
            Nama Lengkap
          </label>
          <input
            id="pf-name"
            autoComplete="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-4 py-2.5 rounded-2xl bg-ivory-100/70 dark:bg-forest-900/60 border border-ivory-300 dark:border-forest-700 text-sm"
          />
        </div>

        <div>
          <label htmlFor="pf-phone" className="block text-xs font-bold text-forest-900 dark:text-ivory-200 mb-1">
            Nomor Telepon / WhatsApp
          </label>
          <input
            id="pf-phone"
            autoComplete="tel"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full px-4 py-2.5 rounded-2xl bg-ivory-100/70 dark:bg-forest-900/60 border border-ivory-300 dark:border-forest-700 text-sm"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="pf-rw" className="block text-xs font-bold text-forest-900 dark:text-ivory-200 mb-1">
              Wilayah RW
            </label>
            <select
              id="pf-rw"
              value={area}
              onChange={(e) => setArea(e.target.value)}
              className="w-full px-3 py-2.5 rounded-2xl bg-ivory-100/70 dark:bg-forest-900/60 border border-ivory-300 dark:border-forest-700 text-xs font-semibold"
            >
              <option value="RW 01">RW 01</option>
              <option value="RW 02">RW 02</option>
              <option value="RW 03">RW 03</option>
              <option value="RW 04">RW 04</option>
            </select>
          </div>

          <div>
            <label htmlFor="pf-rt" className="block text-xs font-bold text-forest-900 dark:text-ivory-200 mb-1">
              Blok RT
            </label>
            <input
              id="pf-rt"
              type="text"
              value={rt}
              onChange={(e) => setRt(e.target.value)}
              className="w-full px-3 py-2.5 rounded-2xl bg-ivory-100/70 dark:bg-forest-900/60 border border-ivory-300 dark:border-forest-700 text-xs"
            />
          </div>
        </div>

        {/* Inclusions */}
        <div className="p-3.5 rounded-2xl bg-ivory-200/60 dark:bg-forest-900/60 border border-ivory-300 dark:border-forest-800 space-y-2">
          <span className="text-xs font-bold text-forest-900 dark:text-ivory-200 block">
            Kebutuhan Khusus:
          </span>

          <label className="flex items-center gap-2.5 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={isElderly}
              onChange={(e) => setIsElderly(e.target.checked)}
              className="w-4 h-4 rounded text-forest-600 focus:ring-forest-500 accent-forest-600"
            />
            <span className="text-forest-800 dark:text-ivory-200">Lansia / Penyandang Disabilitas</span>
          </label>

          <label className="flex items-center gap-2.5 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={noPhone}
              onChange={(e) => setNoPhone(e.target.checked)}
              className="w-4 h-4 rounded text-forest-600 focus:ring-forest-500 accent-forest-600"
            />
            <span className="text-forest-800 dark:text-ivory-200">Tidak Memiliki Smartphone</span>
          </label>
          <p className="text-[11px] text-forest-700 dark:text-ivory-300">
            Data ini opsional. Hapus centang lalu simpan untuk menarik persetujuan.
          </p>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full py-3 px-4 rounded-2xl bg-forest-700 hover:bg-forest-800 disabled:opacity-60 text-ivory-50 text-xs font-bold shadow-md touch-target btn-tactile"
        >
          {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
        </button>
      </form>

      {/* Accessibility & Language settings */}
      <div className="p-5 rounded-3xl glass-panel space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold text-forest-900 dark:text-ivory-100">
            <Type className="w-4 h-4 text-forest-600" />
            <span>Ukuran Tulisan:</span>
          </div>

          <div className="flex items-center gap-1 bg-ivory-200 dark:bg-forest-900 p-1 rounded-xl text-xs font-semibold">
            <button
              onClick={() => onTextSizeChange('normal')}
              className={`px-2.5 py-1 rounded-lg ${textSize === 'normal' ? 'bg-forest-700 text-ivory-50' : ''}`}
            >
              16px
            </button>
            <button
              onClick={() => onTextSizeChange('large')}
              className={`px-2.5 py-1 rounded-lg ${textSize === 'large' ? 'bg-forest-700 text-ivory-50' : ''}`}
            >
              18px
            </button>
            <button
              onClick={() => onTextSizeChange('xlarge')}
              className={`px-2.5 py-1 rounded-lg ${textSize === 'xlarge' ? 'bg-forest-700 text-ivory-50' : ''}`}
            >
              20px
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-forest-100 dark:border-forest-800">
          <div className="flex items-center gap-2 text-xs font-bold text-forest-900 dark:text-ivory-100">
            <Globe className="w-4 h-4 text-forest-600" />
            <span>Bahasa:</span>
          </div>

          <button
            onClick={onLangToggle}
            className="px-3 py-1.5 rounded-xl bg-ivory-200 dark:bg-forest-900 text-xs font-bold text-forest-800 dark:text-ivory-100"
          >
            {lang === 'id' ? 'Bahasa Indonesia' : 'English'}
          </button>
        </div>
      </div>

      {/* Data & Privasi: akses, unduh, hapus */}
      <section aria-labelledby="privacy-heading" className="p-5 rounded-3xl glass-panel space-y-3">
        <h3 id="privacy-heading" className="text-xs font-bold text-forest-900 dark:text-ivory-100">
          Data &amp; Privasi
        </h3>
        <p className="text-[11px] text-forest-700 dark:text-ivory-300">
          Anda berhak mengunduh atau menghapus data Anda kapan saja.
        </p>

        <button
          type="button"
          onClick={onExportData}
          className="w-full py-3 px-4 rounded-2xl bg-ivory-200 hover:bg-ivory-300 dark:bg-forest-900 dark:hover:bg-forest-800 text-forest-800 dark:text-ivory-100 text-xs font-bold flex items-center justify-center gap-2 touch-target btn-tactile"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          <span>Unduh Data Saya</span>
        </button>

        {!confirmDelete ? (
          <button
            type="button"
            onClick={() => { setConfirmDelete(true); setDeleteError(''); }}
            className="w-full py-3 px-4 rounded-2xl bg-coral-50 hover:bg-coral-100 dark:bg-coral-950/60 text-coral-700 dark:text-coral-300 text-xs font-bold flex items-center justify-center gap-2 touch-target btn-tactile border border-coral-200 dark:border-coral-800"
          >
            <Trash2 className="w-4 h-4" aria-hidden="true" />
            <span>Hapus Akun &amp; Data Saya</span>
          </button>
        ) : (
          <div role="alertdialog" aria-labelledby="del-title" aria-describedby="del-desc" className="p-4 rounded-2xl border border-coral-300 dark:border-coral-800 bg-coral-50 dark:bg-coral-950/60 space-y-3">
            <p id="del-title" className="text-xs font-bold text-coral-800 dark:text-coral-200">Hapus akun secara permanen?</p>
            <p id="del-desc" className="text-[11px] text-coral-800 dark:text-coral-200">
              Profil, tiket bantuan, dan sesi Anda akan dihapus dan tidak bisa dikembalikan.
            </p>
            {deleteError && <p role="alert" className="text-[11px] font-bold text-coral-800 dark:text-coral-200">{deleteError}</p>}
            <div className="flex gap-2">
              <button
                type="button"
                ref={cancelRef}
                onClick={() => setConfirmDelete(false)}
                className="flex-1 py-2.5 rounded-xl bg-ivory-50 dark:bg-forest-900 text-forest-800 dark:text-ivory-100 text-xs font-bold btn-tactile border border-ivory-300 dark:border-forest-700"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  const res = onDeleteAccount && onDeleteAccount();
                  if (res && !res.success) setDeleteError(res.error);
                }}
                className="flex-1 py-2.5 rounded-xl bg-coral-700 hover:bg-coral-800 text-ivory-50 text-xs font-bold btn-tactile"
              >
                Ya, hapus permanen
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Logout Button */}
      <button
        onClick={onLogout}
        className="w-full py-3.5 px-4 rounded-2xl bg-coral-50 hover:bg-coral-100 dark:bg-coral-950/60 text-coral-700 dark:text-coral-300 text-xs font-bold flex items-center justify-center gap-2 touch-target btn-tactile border border-coral-200 dark:border-coral-800"
      >
        <LogOut className="w-4 h-4" />
        <span>Keluar dari Akun</span>
      </button>

    </div>
  );
}
