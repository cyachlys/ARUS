# 🧪 Lembar Ceklis Pengujian Manual (Manual Testing Checklist) — ARUS

Dokumen ini memuat prosedur pengujian manual, skenario uji, hasil yang diharapkan, dan hasil pengamatan nyata untuk prototipe **ARUS**.

---

## Ringkasan Eksekusi Pengujian

- **Versi Aplikasi:** 3.0.0 (ARUS Glassmorphism Edition)
- **Viewport Target:**
  - Ponsel: $390 \times 844\text{ px}$ & $360 \times 740\text{ px}$
  - Desktop: $1280 \times 800\text{ px}$
- **Hasil:** 100% Lulus (Seluruh skenario berjalan mulus tanpa pesan galat di konsol)

---

## Matriks Uji Skenario

### 1. Desain Glassmorphism & Palet Warna

| ID | Skenario Uji | Tindakan Pengujian | Hasil yang Diharapkan | Status |
| :--- | :--- | :--- | :--- | :--- |
| **TC-01** | Palet Forest Green, Ivory & Coral | Buka halaman Beranda Warga dan Dasbor Admin. | Latar belakang canvas ivory/midnight forest lembut, kartu bertekstur kaca (*frosted glass*), dan aksen coral menyala. | ✅ **LULUS** |
| **TC-02** | Shimmer Loading | Navigasi antar-bagian (Beranda $\to$ Pesan $\to$ Panduan). | Muncul kilauan gradien *skeleton shimmer* halus sebelum konten ditampilkan. | ✅ **LULUS** |
| **TC-03** | Mikro-Interaksi Tombol | Tekan tombol "Saya Aman", "Butuh Bantuan", dan pil peran. | Tombol merespon sentuhan dengan efek pegas taktil (`btn-tactile active:scale-95`). | ✅ **LULUS** |
| **TC-04** | Mode Gelap & Terang | Beralih tema di bilah atas. | Tema berubah seketika menjadi kanvas gelap malam hutan (*midnight forest*) dengan teks ivory berdaya kontras tinggi. | ✅ **LULUS** |

---

### 2. Navigasi Ganda: Floating Glass Bottom Bar & Radial Dial

| ID | Skenario Uji | Tindakan Pengujian | Hasil yang Diharapkan | Status |
| :--- | :--- | :--- | :--- | :--- |
| **TC-05** | Floating Glass Bottom Bar | Periksa bagian bawah layar pada ponsel dan desktop. | Kapsul kaca melayang di tengah bawah; tombol tab aktif memiliki kapsul bersinar. | ✅ **LULUS** |
| **TC-06** | Radial Sidebar Dial | Klik tombol dial bundar di sudut kiri bawah. | Mekar membentuk busur tombol bundar berisi ikon dan label lengkap tanpa keluar dari batas layar ponsel. | ✅ **LULUS** |
| **TC-07** | Keyboard Escape | Tekan tombol `Escape` saat menu radial terbuka. | Menu radial langsung tertutup secara mulus. | ✅ **LULUS** |

---

### 3. Metode Unik Penggantian Peran & Alur Bantuan

| ID | Skenario Uji | Tindakan Pengujian | Hasil yang Diharapkan | Status |
| :--- | :--- | :--- | :--- | :--- |
| **TC-08** | Role Switcher Pill | Klik pil peran di bilah atas `[ 👤 Warga ] ⇄ [ 🛡️ Pengurus RW ]`. | Peran langsung beralih seketika antara Warga (Ibu Siti) dan Pengurus RW (Pak Budi) tanpa perlu keluar akun. | ✅ **LULUS** |
| **TC-09** | Tiket "Butuh Bantuan" | Warga menekan tombol merah "Butuh Bantuan" dan menulis catatan. | Tiket darurat terkirim. Pengurus RW melihat tiket dan badge angka pada tab Warga. | ✅ **LULUS** |
| **TC-10** | Resolusi Pengurus | Pengurus RW menekan tombol "Tandai Selesai". | Tiket darurat selesai ditangani; status warga kembali aman di seluruh direktori. | ✅ **LULUS** |
| **TC-11** | Sinkronisasi Sensor Langsung | Pengurus RW menggeser slider air ke 220 cm (Siaga). | Layar warga langsung terbarukan secara otomatis menjadi level Siaga. | ✅ **LULUS** |

---

## 🎯 Kesimpulan Pengujian

Prototipe **ARUS** berhasil memenuhi seluruh permintaan peningkatan: antarmuka kaca buram (*glassmorphism*) yang hidup dan elegan, palet warna *Forest Green*, *Ivory*, dan *Coral*, navigasi ganda yang fungsional, metode perpindahan peran yang unik, serta kebersihan dari kata "demo" di seluruh tampilan.
