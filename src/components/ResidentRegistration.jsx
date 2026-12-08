import React, { useState } from 'react';
import { 
  UserPlus, Users, Trash2, AlertCircle, CheckCircle, 
  Phone, PhoneOff, MapPin, HeartHandshake, 
  RotateCcw, Search, Filter, ShieldCheck 
} from 'lucide-react';

export default function ResidentRegistration({
  residents,
  onAddResident,
  onRemoveResident,
  onResetDemo,
  stats,
  lang
}) {
  // Form State
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [rw, setRw] = useState('RW 01');
  const [rt, setRt] = useState('RT 01');
  const [isElderlyOrDisabled, setIsElderlyOrDisabled] = useState(false);
  const [hasNoSmartphone, setHasNoSmartphone] = useState(false);
  const [notes, setNotes] = useState('');

  // Validation & Feedback state
  const [errors, setErrors] = useState({});
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('ALL'); // 'ALL' | 'VULNERABLE' | 'NO_SMARTPHONE'

  // Input Validation logic
  const validateForm = () => {
    const newErrors = {};

    // Name check: minimum 3 characters
    if (!name.trim()) {
      newErrors.name = lang === 'id' 
        ? 'Nama lengkap wajib diisi.' 
        : 'Full name is required.';
    } else if (name.trim().length < 3) {
      newErrors.name = lang === 'id' 
        ? 'Nama minimal 3 huruf agar mudah dikenali petugas RW.' 
        : 'Name must be at least 3 characters long.';
    }

    // Phone check: Indonesian phone format (08xxx or +62xxx)
    const cleanPhone = phone.replace(/[\s-]/g, '');
    if (!cleanPhone) {
      newErrors.phone = lang === 'id' 
        ? 'Nomor telepon/WhatsApp wajib diisi (atau nomor kerabat terdekat).' 
        : 'Phone/WhatsApp number is required (or closest relative).';
    } else if (!/^(\+62|62|08)[0-9]{8,13}$/.test(cleanPhone)) {
      newErrors.phone = lang === 'id' 
        ? 'Format nomor tidak valid. Gunakan awalan 08... atau +62... (10-14 digit).' 
        : 'Invalid phone format. Please use 08... or +62... (10-14 digits).';
    }

    // RT check
    if (!rt.trim()) {
      newErrors.rt = lang === 'id' ? 'Nomor RT wajib diisi (contoh: RT 03).' : 'RT number is required (e.g. RT 03).';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    onAddResident({
      name,
      phone,
      rw,
      rt,
      isElderlyOrDisabled,
      hasNoSmartphone,
      notes
    });

    // Reset Form
    setName('');
    setPhone('');
    setNotes('');
    setIsElderlyOrDisabled(false);
    setHasNoSmartphone(false);
    setErrors({});
  };

  // Filter residents list
  const filteredResidents = residents.filter(r => {
    const matchesSearch = r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          r.phone.includes(searchQuery) ||
                          r.rw.toLowerCase().includes(searchQuery.toLowerCase());
    if (!matchesSearch) return false;

    if (selectedFilter === 'VULNERABLE') return r.isElderlyOrDisabled;
    if (selectedFilter === 'NO_SMARTPHONE') return r.hasNoSmartphone;
    return true;
  });

  return (
    <div className="space-y-6 pb-24">

      {/* Summary KPI Banner */}
      <section 
        className="bg-cream-card dark:bg-stone-900 rounded-3xl p-5 sm:p-6 border border-stone-200/80 dark:border-stone-800 shadow-card"
        aria-labelledby="stats-heading"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h2 id="stats-heading" className="text-xl sm:text-2xl font-bold tracking-tight text-ink dark:text-stone-100 heading-italic">
              {lang === 'id' ? 'Pendataan Warga & Dukungan Inklusi' : 'Resident Directory & Inclusion Support'}
            </h2>
            <p className="text-xs sm:text-sm text-ink-muted dark:text-stone-400">
              {lang === 'id' 
                ? 'Mendata warga rentan agar dapat dijangkau lewat pengeras suara masjid & kunjungan relawan RT' 
                : 'Registering vulnerable residents so they can be reached via loudspeaker & doorstep visits'}
            </p>
          </div>

          <button
            onClick={onResetDemo}
            className="self-start sm:self-auto px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-600 dark:text-stone-300 text-xs font-semibold flex items-center gap-1.5 transition-all"
            title="Reset ke data demo awal"
          >
            <RotateCcw className="w-3.5 h-3.5 text-stone-500" />
            <span>{lang === 'id' ? 'Muat Ulang Demo Warga' : 'Reset Demo Seeds'}</span>
          </button>
        </div>

        {/* 3 Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-4 rounded-2xl bg-white dark:bg-stone-800/90 border border-stone-200/70 dark:border-stone-700 shadow-2xs">
            <span className="text-xs text-stone-500 dark:text-stone-400 font-medium">
              {lang === 'id' ? 'Total Warga Terdaftar' : 'Total Registered'}
            </span>
            <div className="text-2xl font-extrabold text-ink dark:text-white mt-1">
              {stats.total} <span className="text-xs font-normal text-stone-400">jiwa</span>
            </div>
            <div className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-1 font-semibold flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{lang === 'id' ? 'Dipetakan ke titik evakuasi' : 'Mapped to shelters'}</span>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-stone-800/90 border border-stone-200/70 dark:border-stone-700 shadow-2xs">
            <span className="text-xs text-stone-500 dark:text-stone-400 font-medium">
              {lang === 'id' ? 'Jalur Notifikasi Digital (WhatsApp)' : 'Digital Direct (WhatsApp/App)'}
            </span>
            <div className="text-2xl font-extrabold text-ink dark:text-white mt-1">
              {stats.digitalDirectCount} <span className="text-xs font-normal text-stone-400">warga</span>
            </div>
            <div className="text-[11px] text-stone-500 dark:text-stone-400 mt-1">
              {lang === 'id' ? 'Menerima pesan siaran otomatis' : 'Automated broadcast message'}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-50 to-orange-50 dark:from-stone-800 dark:to-orange-950/30 border border-orange-200 dark:border-orange-800 shadow-2xs">
            <span className="text-xs text-orange-900 dark:text-orange-200 font-semibold flex items-center gap-1">
              <HeartHandshake className="w-3.5 h-3.5 text-brand-orange" />
              {lang === 'id' ? 'Dukungan Inklusi Khusus' : 'Inclusive Physical Support'}
            </span>
            <div className="text-2xl font-extrabold text-brand-orange mt-1">
              {stats.loudspeakerAndLeaderRoutingCount} <span className="text-xs font-normal text-stone-500">warga</span>
            </div>
            <div className="text-[11px] text-orange-800 dark:text-orange-300 mt-1 font-medium">
              {stats.elderlyOrDisabledCount} {lang === 'id' ? 'Lansia/Disabilitas' : 'Elderly/Disabled'} • {stats.noSmartphoneCount} {lang === 'id' ? 'Tanpa HP' : 'No Phone'}
            </div>
          </div>
        </div>
      </section>

      {/* Registration Form Card */}
      <section 
        className="bg-cream-card dark:bg-stone-900 rounded-3xl p-5 sm:p-7 border border-stone-200/80 dark:border-stone-800 shadow-card"
        aria-labelledby="form-heading"
      >
        <div className="flex items-center gap-2 mb-4 pb-3 border-b border-stone-100 dark:border-stone-800">
          <UserPlus className="w-5 h-5 text-[#EF6363]" />
          <div>
            <h3 id="form-heading" className="text-base sm:text-lg font-bold text-ink dark:text-stone-100">
              {lang === 'id' ? 'Daftarkan Warga Baru' : 'Register New Resident'}
            </h3>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              {lang === 'id' 
                ? 'Semua data disimpan di memori lokal peramban (localStorage demo).' 
                : 'All records are saved in local browser storage (localStorage demo).'}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Full Name */}
            <div>
              <label htmlFor="res-name" className="block text-xs font-bold text-ink dark:text-stone-200 mb-1">
                {lang === 'id' ? 'Nama Lengkap Warga *' : 'Resident Full Name *'}
              </label>
              <input
                id="res-name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) setErrors(prev => ({ ...prev, name: null }));
                }}
                placeholder={lang === 'id' ? 'Contoh: Mbah Suwarti' : 'e.g. Mrs. Suwarti'}
                className={`w-full px-3.5 py-2.5 rounded-2xl bg-white dark:bg-stone-800 border text-xs sm:text-sm text-ink dark:text-white transition-all focus-visible:ring-2 ${
                  errors.name 
                    ? 'border-red-500 focus:border-red-500 dark:border-red-500' 
                    : 'border-stone-200 dark:border-stone-700'
                }`}
              />
              {errors.name && (
                <p className="text-[11px] text-red-500 mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                  <span>{errors.name}</span>
                </p>
              )}
            </div>

            {/* Phone Number */}
            <div>
              <label htmlFor="res-phone" className="block text-xs font-bold text-ink dark:text-stone-200 mb-1">
                {lang === 'id' ? 'Nomor Telepon / WhatsApp *' : 'Phone / WhatsApp Number *'}
              </label>
              <div className="relative">
                <input
                  id="res-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    if (errors.phone) setErrors(prev => ({ ...prev, phone: null }));
                  }}
                  placeholder="081234567890"
                  className={`w-full px-3.5 py-2.5 rounded-2xl bg-white dark:bg-stone-800 border text-xs sm:text-sm text-ink dark:text-white transition-all focus-visible:ring-2 ${
                    errors.phone 
                      ? 'border-red-500 focus:border-red-500 dark:border-red-500' 
                      : 'border-stone-200 dark:border-stone-700'
                  }`}
                />
              </div>
              {errors.phone ? (
                <p className="text-[11px] text-red-500 mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                  <span>{errors.phone}</span>
                </p>
              ) : (
                <p className="text-[10px] text-stone-400 mt-1">
                  {lang === 'id' ? 'Format 08... atau +62... Jika tanpa ponsel, isi nomor RT/tetangga terdekat.' : 'Format 08... or +62... If no phone, enter closest relative/RT leader.'}
                </p>
              )}
            </div>

          </div>

          {/* Area selectors: RW & RT */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="res-rw" className="block text-xs font-bold text-ink dark:text-stone-200 mb-1">
                {lang === 'id' ? 'Wilayah Rukun Warga (RW) *' : 'Neighborhood Area (RW) *'}
              </label>
              <select
                id="res-rw"
                value={rw}
                onChange={(e) => setRw(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-xs sm:text-sm text-ink dark:text-white focus-visible:ring-2"
              >
                <option value="RW 01">RW 01 (Bantaran Ciliwung Hilir)</option>
                <option value="RW 02">RW 02 (Kampung Pulo Bawah)</option>
                <option value="RW 03">RW 03 (Tepi Saluran Penghubung)</option>
                <option value="RW 04">RW 04 (Pemukiman Belakang Pasar)</option>
              </select>
            </div>

            <div>
              <label htmlFor="res-rt" className="block text-xs font-bold text-ink dark:text-stone-200 mb-1">
                {lang === 'id' ? 'Rukun Tetangga (RT) *' : 'RT Block *'}
              </label>
              <input
                id="res-rt"
                type="text"
                value={rt}
                onChange={(e) => {
                  setRt(e.target.value);
                  if (errors.rt) setErrors(prev => ({ ...prev, rt: null }));
                }}
                placeholder="RT 03"
                className="w-full px-3.5 py-2.5 rounded-2xl bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-xs sm:text-sm text-ink dark:text-white focus-visible:ring-2"
              />
              {errors.rt && (
                <p className="text-[11px] text-red-500 mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                  <span>{errors.rt}</span>
                </p>
              )}
            </div>
          </div>

          {/* Inclusion Needs Checkboxes (Mandatory Feature) */}
          <div className="p-4 rounded-2xl bg-orange-50/60 dark:bg-stone-800/60 border border-orange-200/80 dark:border-stone-700 space-y-3">
            <span className="text-xs font-bold text-orange-950 dark:text-orange-200 flex items-center gap-1.5">
              <HeartHandshake className="w-4 h-4 text-brand-orange" />
              {lang === 'id' ? 'Kebutuhan Bantuan Khusus (Inklusi)' : 'Special Inclusion Support Needs'}
            </span>

            <div className="space-y-2">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isElderlyOrDisabled}
                  onChange={(e) => setIsElderlyOrDisabled(e.target.checked)}
                  className="w-4 h-4 mt-0.5 rounded text-[#EF6363] focus:ring-[#EF6363] accent-[#EF6363] cursor-pointer"
                />
                <div className="text-xs">
                  <span className="font-semibold text-ink dark:text-stone-100">
                    {lang === 'id' ? 'Lansia atau Penyandang Disabilitas' : 'Elderly or Person with Disability'}
                  </span>
                  <p className="text-[11px] text-stone-500 dark:text-stone-400">
                    {lang === 'id' 
                      ? 'Membutuhkan pendampingan fisik oleh kader RT saat proses evakuasi darurat.' 
                      : 'Requires physical accompaniment by RT wardens during emergency evacuation.'}
                  </p>
                </div>
              </label>

              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasNoSmartphone}
                  onChange={(e) => setHasNoSmartphone(e.target.checked)}
                  className="w-4 h-4 mt-0.5 rounded text-[#EF6363] focus:ring-[#EF6363] accent-[#EF6363] cursor-pointer"
                />
                <div className="text-xs">
                  <span className="font-semibold text-ink dark:text-stone-100">
                    {lang === 'id' ? 'Tidak Memiliki Smartphone / HP Pintar' : 'No Smartphone / Basic Phone Only'}
                  </span>
                  <p className="text-[11px] text-stone-500 dark:text-stone-400">
                    {lang === 'id' 
                      ? 'Peringatan akan dialihkan otomatis ke pengeras suara masjid & ketukan pintu kader.' 
                      : 'Alerts routed directly to mosque loudspeakers and neighborhood door-knockers.'}
                  </p>
                </div>
              </label>
            </div>
          </div>

          {/* Additional Notes */}
          <div>
            <label htmlFor="res-notes" className="block text-xs font-bold text-ink dark:text-stone-200 mb-1">
              {lang === 'id' ? 'Catatan Tambahan (Opsional)' : 'Additional Field Notes (Optional)'}
            </label>
            <input
              id="res-notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={lang === 'id' ? 'Contoh: Rumah panggung samping jembatan, ada balita' : 'e.g. Next to bridge, infant at home'}
              className="w-full px-3.5 py-2 rounded-2xl bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-xs text-ink dark:text-white focus-visible:ring-2"
            />
          </div>

          {/* Form Action Submit */}
          <button
            type="submit"
            className="w-full py-3 px-4 rounded-2xl bg-[#EF6363] hover:bg-[#d85555] text-white text-sm font-bold shadow-soft transition-all flex items-center justify-center gap-2 focus-visible:ring-2"
          >
            <UserPlus className="w-4 h-4" />
            <span>{lang === 'id' ? 'Simpan Data Warga' : 'Save Resident Profile'}</span>
          </button>
        </form>
      </section>

      {/* Registered Residents Directory Card */}
      <section 
        className="bg-cream-card dark:bg-stone-900 rounded-3xl p-5 sm:p-7 border border-stone-200/80 dark:border-stone-800 shadow-card"
        aria-labelledby="directory-heading"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-stone-100 dark:border-stone-800">
          <div>
            <h3 id="directory-heading" className="text-base sm:text-lg font-bold text-ink dark:text-stone-100">
              {lang === 'id' ? 'Daftar Warga Terdata' : 'Registered Residents Directory'}
            </h3>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              {lang === 'id' ? `Menampilkan ${filteredResidents.length} dari ${residents.length} warga` : `Showing ${filteredResidents.length} of ${residents.length} residents`}
            </p>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              onClick={() => setSelectedFilter('ALL')}
              className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all ${
                selectedFilter === 'ALL'
                  ? 'bg-ink text-white dark:bg-white dark:text-ink'
                  : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300'
              }`}
            >
              {lang === 'id' ? 'Semua' : 'All'}
            </button>
            <button
              onClick={() => setSelectedFilter('VULNERABLE')}
              className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all ${
                selectedFilter === 'VULNERABLE'
                  ? 'bg-brand-orange text-white'
                  : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300'
              }`}
            >
              {lang === 'id' ? 'Lansia / Disabilitas' : 'Vulnerable'}
            </button>
            <button
              onClick={() => setSelectedFilter('NO_SMARTPHONE')}
              className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all ${
                selectedFilter === 'NO_SMARTPHONE'
                  ? 'bg-brand-orange text-white'
                  : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300'
              }`}
            >
              {lang === 'id' ? 'Tanpa Gawai' : 'No Phone'}
            </button>
          </div>
        </div>

        {/* Search input */}
        <div className="pt-3 pb-4">
          <div className="relative">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={lang === 'id' ? 'Cari nama, nomor telepon, atau RW...' : 'Search by name, phone, or RW...'}
              className="w-full pl-9 pr-4 py-2.5 rounded-2xl bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-xs sm:text-sm text-ink dark:text-white focus-visible:ring-2"
            />
          </div>
        </div>

        {/* List of Residents */}
        {filteredResidents.length === 0 ? (
          <div className="py-12 text-center text-stone-400 text-xs">
            <Users className="w-8 h-8 mx-auto mb-2 opacity-40 text-stone-400" />
            <p className="font-semibold">{lang === 'id' ? 'Tidak ada data warga yang cocok' : 'No residents match your criteria'}</p>
            <p className="text-[11px] mt-1 text-stone-500">
              {lang === 'id' 
                ? 'Gunakan formulir di atas untuk mendaftarkan warga baru atau reset ke demo seeds.' 
                : 'Use the form above to register a resident or reset to demo seeds.'}
            </p>
          </div>
        ) : (
          <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
            {filteredResidents.map((res) => (
              <div
                key={res.id}
                className="p-3.5 rounded-2xl bg-white dark:bg-stone-800/80 border border-stone-200/70 dark:border-stone-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs hover:border-stone-300 transition-all"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-xs sm:text-sm text-ink dark:text-white">
                      {res.name}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-stone-100 dark:bg-stone-700 text-[10px] font-semibold text-stone-600 dark:text-stone-300">
                      {res.rw} / {res.rt}
                    </span>

                    {/* Inclusion tags */}
                    {res.isElderlyOrDisabled && (
                      <span className="px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 text-[10px] font-semibold flex items-center gap-1">
                        <HeartHandshake className="w-3 h-3 text-brand-orange" />
                        <span>{lang === 'id' ? 'Lansia/Disabilitas' : 'Special Needs'}</span>
                      </span>
                    )}

                    {res.hasNoSmartphone && (
                      <span className="px-2 py-0.5 rounded-md bg-purple-100 dark:bg-purple-950/60 text-purple-900 dark:text-purple-200 text-[10px] font-semibold flex items-center gap-1">
                        <PhoneOff className="w-3 h-3 text-purple-600" />
                        <span>{lang === 'id' ? 'Pengeras Suara / RT' : 'Loudspeaker Route'}</span>
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3 text-[11px] text-stone-500 dark:text-stone-400">
                    <span className="flex items-center gap-1 font-mono">
                      <Phone className="w-3 h-3" />
                      {res.phone}
                    </span>
                    {res.notes && (
                      <span className="italic truncate max-w-xs">
                        "{res.notes}"
                      </span>
                    )}
                  </div>
                </div>

                {/* Delete button with confirmation */}
                <button
                  onClick={() => {
                    const confirmMsg = lang === 'id' 
                      ? `Hapus data "${res.name}"?` 
                      : `Delete resident "${res.name}"?`;
                    if (window.confirm(confirmMsg)) {
                      onRemoveResident(res.id);
                    }
                  }}
                  className="self-end sm:self-auto p-2 rounded-xl text-stone-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors"
                  title={lang === 'id' ? 'Hapus warga' : 'Delete resident'}
                  aria-label={`Hapus ${res.name}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

    </div>
  );
}
