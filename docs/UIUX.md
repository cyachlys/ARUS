# 🎨 Desain UI/UX, Glassmorphism & Persona Pengguna — ARUS

## 1. Filosofi Desain: *Warm Glassmorphism & High Contrast*

Aplikasi **ARUS** menerapkan perpaduan desain modern yang tidak kaku (*non-rigid*), elegan, dan menenangkan:

| Elemen Desain | Spesifikasi & Warna | Filosofi & Rationale Psikologis |
| :--- | :--- | :--- |
| **Forest Green** | `#1B4332`, `#2D6A4F` | Warna ketenangan alam, rasa aman, dan stabilitas lingkungan sungai. |
| **Ivory** | `#FAF6F0`, `#FDFBF7` | Latar belakang kanvas hangat yang mewah, nyaman di mata saat kondisi redup maupun terang. |
| **Coral** | `#EE5A48`, `#FF6B6B` | Warna aksen penanda kesiagaan darurat (*alert* & *call-to-action*) yang ramah tanpa menimbulkan kepanikan berlebih. |
| **Glassmorphism** | `backdrop-blur-xl`, border tipis transparan | Menghadirkan kedalaman visual (*layering*), transparansi lembut, dan kesan antarmuka bernafas. |
| **Shimmer Effect** | `skeleton-shimmer` sweep | Indikator transisi data yang modern menggantikan *spinner* kaku biasa. |
| **Micro-Interactions** | `btn-tactile` (`active:scale-95`) | Respon sentuhan langsung yang memuaskan dan meyakinkan jari pengguna. |

---

## 2. Navigasi Ganda Ergonomis

- **Floating Glass Bottom Bar:** Bilah kaca melayang berbentuk kapsul melengkung di bagian bawah tengah layar. Menampilkan ikon dan teks label yang mudah dijangkau satu tangan.
- **Radial Sidebar (Dial Melingkar):** Tombol dial di sisi layar yang mekar membentuk busur tombol bundar berisi ikon dan label lengkap.
- **Role Switcher Pill:** Pil pengalih peran interaktif di bagian *header* yang memungkinkan pertukaran peran (*Warga* $\leftrightarrow$ *Pengurus RW*) secara instan.

---

## 3. Persona Pengguna

### Persona 1: Ibu Siti Khodijah (Warga Bantaran Lansia)
- **Usia:** 72 tahun
- **Wilayah:** Bantaran Ciliwung RW 03, RT 04
- **Akses Gawai:** HP biasa non-smartphone.
- **Kondisi:** Nyeri sendi, mobilitas lambat.
- **Pain Point:** Informasi resmi lewat aplikasi atau media sosial tidak pernah sampai ke beliau.
- **Solusi ARUS:** Akun terdata dengan tanda *"Lansia"* dan *"Tanpa Smartphone"*. Begitu air mencapai batas siaga, sirine musholla dan tim RT otomatis disiagakan ke rumah beliau.

### Persona 2: Pak Budi Santoso (Ketua RW 03 / Pengurus)
- **Usia:** 48 tahun
- **Peran:** Koordinator posko dan evakuasi lapangan.
- **Akses Gawai:** Smartphone Android.
- **Pain Point:** Butuh kepastian data warga rentan mana saja yang sedang meminta bantuan evakuasi darurat di tengah hujan lebat.
- **Solusi ARUS:** Memantau simulator air dan langsung menerima tiket darurat *"Butuh Bantuan"* dengan tombol *"Tandai Selesai"*.

### Persona 3: Rian Pratama (Mahasiswa & Relawan Pemuda)
- **Usia:** 22 tahun
- **Akses Gawai:** Smartphone modern.
- **Solusi ARUS:** Mengetahui sisa waktu keselamatan 30 menit dan menyalin pesan siaran format WhatsApp ke grup keluarga dalam satu ketukan.

---

## 4. Standar Aksibilitas

1. **Ukuran Teks:** Teks bodi minimal 16px dengan opsi skala 18px dan 20px.
2. **Target Sentuh:** Minimal 48px $\times$ 48px (`touch-target`).
3. **Pembeda Status Multi-Sinyal:** Menggabungkan warna, ikon bentuk berbeda (*ShieldCheck*, *AlertTriangle*, *AlertCircle*), nama teks tebal, dan angka cm.
4. **Mode Gelap & Terang:** Tersedia di setiap layar dengan opsi *"Ikuti Perangkat"*.
5. **Prefers-Reduced-Motion:** Transisi dan animasi dinonaktifkan secara otomatis bagi pengguna yang sensitif terhadap gerakan.
