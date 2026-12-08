/**
 * Detail penyelenggara ARUS.
 * WAJIB DIISI sebelum aplikasi dipublikasikan. Semua halaman legal membaca dari sini.
 * Nilai yang diawali "[ISI" akan tampil apa adanya sampai Anda menggantinya.
 */
export const BUSINESS = {
  appName: 'ARUS',
  legalName: '[ISI: nama badan/penyelenggara resmi]',
  legalForm: '[ISI: mis. Pengurus RW 03 / Yayasan / PT]',
  address: '[ISI: alamat lengkap penyelenggara]',
  contactEmail: '[ISI: email resmi]',
  contactPhone: '[ISI: nomor telepon/WhatsApp resmi]',
  dpoName: '[ISI: nama petugas/pejabat pelindungan data pribadi]',
  dpoEmail: '[ISI: email pelindungan data pribadi]',
  registrationNumber: '[ISI: NIB / nomor pendaftaran, jika ada]',
  lastUpdated: '25 November 2026',
  docVersion: '2026-11-25',
};

export const isBusinessIncomplete = () =>
  Object.values(BUSINESS).some((v) => typeof v === 'string' && v.startsWith('[ISI'));
