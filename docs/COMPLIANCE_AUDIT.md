# Audit Kepatuhan ARUS (25 November 2026)

Dokumen ini mencatat status setiap butir permintaan. Ini bukan nasihat hukum: teks Kebijakan Privasi,
Ketentuan Layanan, dan Kebijakan Cookie perlu ditinjau penasihat hukum sebelum publikasi.

## Yang WAJIB Anda isi sebelum publikasi
- `src/config/business.js`: semua nilai berawalan `[ISI: ...]` (nama badan, alamat, email, telepon, petugas data pribadi, nomor pendaftaran). Nilai ini tampil di footer dan halaman legal.

## Status per butir

| # | Butir | Status | Keterangan |
|---|---|---|---|
| 1 | Privacy policy | Selesai | `src/components/legal/legalContent.jsx`, dibuka dari footer dan form daftar |
| 2 | Terms of service | Selesai | Idem. Menyatakan status prototipe, data simulasi, dan tidak ada biaya |
| 3 | Cookie policy | Selesai | Mendaftar tiap kunci localStorage dan fungsinya |
| 4 | Cookie consent banner | Selesai | `CookieConsent.jsx`. Dua tombol keputusan identik; tidak memblokir halaman; ada "Atur pilihan"; bisa dibuka ulang lewat "Pengaturan Cookie" |
| 5 | Consent di form | Selesai | Daftar: centang persetujuan wajib (kosong secara default), persetujuan terpisah untuk data kebutuhan khusus, bukti persetujuan disimpan di akun (`user.consent`) |
| 6 | Tanpa data tak perlu | Selesai | Email palsu `<hp>@arus.id` yang dulu dibuat otomatis untuk akun baru dihapus. Tidak ada lokasi, kontak, atau foto yang diminta |
| 7 | Audit SDK pihak ketiga | Selesai | Lihat bagian di bawah: tidak ada |
| 8 | Hapus dark pattern | Selesai | Tidak ditemukan pola menjebak. Lihat catatan |
| 9 | Hapus biaya tersembunyi | Selesai | Tidak ada fitur pembayaran/biaya. Dinyatakan di Ketentuan Layanan |
| 10 | Hapus ulasan palsu | Selesai | Tidak ada ulasan/testimoni di aplikasi |
| 11 | Hapus klaim tanpa bukti | Selesai | 6 teks diubah (lihat bagian klaim) |
| 12 | Alt text | Selesai | Tidak ada `<img>` di aplikasi. Ikon dekoratif ber-`aria-hidden`; tombol ikon punya `aria-label` |
| 13 | Kontras warna | Selesai (ada perubahan warna kecil) | Lihat bagian kontras |
| 14 | Navigasi keyboard | Selesai | Skip link, fokus terkunci dan Esc di dialog baru, label terhubung ke input, lint jsx-a11y bersih untuk kode aktif |
| 15 | Detail bisnis | Selesai, perlu diisi | Halaman "Detail Penyelenggara" + footer |
| 16 | Persetujuan usia / data anak | Selesai | Pilihan usia wajib; anak <18 hanya bisa didaftarkan orang tua/wali yang mencentang persetujuan (UU PDP Pasal 25) |
| 17 | Lisensi font/gambar | Selesai | `THIRD_PARTY_LICENSES.md` + halaman "Lisensi". Manrope dan Sora: SIL OFL 1.1 (boleh dipakai dan dibundel). Tidak ada gambar |
| 18 | Permintaan hapus data | Selesai | Profil > Hapus Akun & Data Saya (langsung), Unduh Data Saya, dan halaman prosedur lewat email |
| 19 | Jangan ubah UI/UX | Dipenuhi dengan 3 catatan | Lihat "Perubahan yang terlihat" |

## Audit SDK / pihak ketiga
- Dependensi runtime: `react`, `react-dom`, `lucide-react`, `@fontsource-variable/manrope`, `@fontsource-variable/sora`. Tidak ada analitik, iklan, peta, chat, atau pelacak.
- Font dibundel lokal oleh Fontsource, bukan dimuat dari Google Fonts.
- Hasil build (`dist/`) dipindai: satu-satunya URL adalah namespace XML (w3.org) dan tautan pesan error React. Tidak ada permintaan jaringan keluar.
- `index.html` tidak memuat skrip atau stylesheet eksternal.

## Klaim yang diubah
1. KPI "Warga Teredukasi & Teringatkan ≥30 Menit": dilabeli simulasi + catatan bahwa bukan pengukuran nyata (angkanya dihitung dari rumus contoh, belum ada pelacakan penerimaan pesan).
2. Badge "Target Terpenuhi (≥ 90%)": menjadi "Simulasi: ≥ 90% (target)".
3. "Pengendali sensor IoT": menjadi simulator sensor air (data simulasi).
4. "Format pesan resmi WhatsApp": menjadi "Contoh format pesan WhatsApp".
5. "Lansia dan tanpa HP otomatis disiagakan": menjadi didata agar pengurus dapat menjangkau mereka.
6. Di berkas yang tidak terpakai: "100% warga rentan terjangkau", "100% Terpetakan", "Zero-cost".

## Perubahan yang terlihat (karena kontras)
Hanya warna teks/tombol yang gagal WCAG AA (4.5:1) yang digeser satu tingkat, hue tetap:
- Teks sekunder `forest-700/80` menjadi `/90` (16 tempat).
- Teks `coral-600` menjadi `coral-700`; tombol solid `coral-600` dan lencana `coral-500` dengan teks putih menjadi `coral-700`.
- Teks kecil `forest-400/500` menjadi `forest-600`.
Ikon dekoratif (misalnya segitiga peringatan amber) tidak diubah.

## Perubahan fungsional yang baru
- Banner cookie (muncul pertama kali), footer legal, dialog dokumen legal.
- Preferensi tampilan (tema, ukuran tulisan, bahasa) hanya disimpan permanen jika pengguna mengizinkan.
- Form daftar: pilihan usia, persetujuan, persetujuan data kebutuhan khusus.
- Profil: Unduh Data Saya (JSON tanpa hash sandi) dan Hapus Akun & Data Saya (dua langkah).
- Skip link, `lang` halaman mengikuti bahasa terpilih.

## Belum selesai / risiko yang perlu keputusan Anda
- **Tombol "Pilih Akses Cepat" di layar masuk menampilkan kata sandi demo (`admin123`, `warga123`)**. Cocok untuk tugas kuliah, tetapi harus dihapus sebelum produksi. Tidak saya ubah karena itu bagian dari UI Anda.
- **Autentikasi masih di sisi klien** (SHA-256 + salt statis di kode, minimal sandi 4 karakter, data di localStorage). Bukan keamanan produksi. Untuk produksi pindahkan ke Supabase/Firebase Auth.
- Akun pengurus (admin) tidak bisa dihapus dari aplikasi.
- Sebelum data dipindah ke server, Kebijakan Privasi harus diperbarui dan persetujuan diminta ulang.
- Berkas tidak terpakai (tidak dimuat aplikasi): `WaterMonitor.jsx`, `ResidentRegistration.jsx`, `WhatsAppPreviewModal.jsx`, `GuidePage.jsx`, `Navbar.jsx`. Sebaiknya dihapus agar tidak membingungkan audit berikutnya.
- Dokumen legal ditulis berbasis UU No. 27 Tahun 2022 (PDP). Saya memverifikasi Pasal 25 (data anak) dan Pasal 26 (disabilitas); nomor pasal hak subjek data lain sengaja tidak saya kutip karena sumber yang saya temukan tidak konsisten. Minta peninjauan hukum.
