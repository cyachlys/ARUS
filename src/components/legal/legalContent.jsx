import React from 'react';
import { BUSINESS } from '../../config/business';

const H = ({ children }) => (
  <h3 className="font-bold text-forest-950 dark:text-ivory-50 text-sm mt-4 mb-1">{children}</h3>
);
const P = ({ children }) => <p className="mb-2">{children}</p>;
const UL = ({ children }) => <ul className="list-disc pl-5 mb-2 space-y-1">{children}</ul>;

const Contact = () => (
  <UL>
    <li>Penyelenggara: {BUSINESS.legalName} ({BUSINESS.legalForm})</li>
    <li>Alamat: {BUSINESS.address}</li>
    <li>Email: {BUSINESS.contactEmail}</li>
    <li>Telepon/WhatsApp: {BUSINESS.contactPhone}</li>
  </UL>
);

function Privacy() {
  return (
    <>
      <P>Kebijakan ini menjelaskan data pribadi apa yang dikumpulkan {BUSINESS.appName}, untuk apa, dan hak Anda, sesuai UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP) dan peraturan pelaksanaannya.</P>

      <H>1. Pengendali data</H>
      <Contact />
      <P>Pejabat/petugas pelindungan data pribadi: {BUSINESS.dpoName} ({BUSINESS.dpoEmail}).</P>

      <H>2. Data yang kami kumpulkan</H>
      <UL>
        <li><strong>Wajib untuk akun:</strong> nama, nomor HP, kata sandi (disimpan sebagai hash), wilayah RW dan RT.</li>
        <li><strong>Opsional, bersifat spesifik:</strong> penanda "lansia/penyandang disabilitas" dan "tidak memiliki smartphone". Ini dapat berkaitan dengan data kesehatan. Kami hanya memprosesnya bila Anda mencentangnya dan memberi persetujuan terpisah.</li>
        <li><strong>Saat Anda meminta bantuan:</strong> catatan yang Anda tulis, waktu, dan data akun di atas agar pengurus dapat menjangkau Anda.</li>
        <li><strong>Pengaturan tampilan</strong> (tema, ukuran tulisan, bahasa), hanya bila Anda mengizinkan di banner cookie.</li>
      </UL>
      <P>Kami tidak mengumpulkan lokasi GPS, kontak, foto, data pembayaran, atau data perilaku untuk iklan. Kami tidak memakai pelacak, SDK analitik, atau iklan pihak ketiga.</P>

      <H>3. Tujuan dan dasar pemrosesan</H>
      <UL>
        <li>Mengirim peringatan dini banjir dan menjangkau warga yang perlu bantuan evakuasi (persetujuan Anda).</li>
        <li>Membuat dan mengamankan akun Anda (persetujuan Anda).</li>
        <li>Mengingat pengaturan tampilan (persetujuan Anda, opsional).</li>
      </UL>
      <P>Data tidak dijual dan tidak dipakai untuk tujuan lain tanpa persetujuan Anda.</P>

      <H>4. Siapa yang dapat melihat data</H>
      <P>Pengurus RT/RW yang bertugas dapat melihat nama, nomor HP, wilayah, kebutuhan bantuan, dan tiket bantuan warga untuk keperluan penanganan darurat. Data akun, permintaan bantuan, peringatan, dan titik evakuasi disimpan pada layanan Supabase untuk mendukung koordinasi User, Admin, dan Tim SAR. Preferensi tampilan tertentu dapat tetap disimpan secara lokal di peramban.</P>

      <H>5. Penyimpanan dan keamanan</H>
      <P>Data disimpan selama akun Anda aktif dan dihapus saat Anda menghapus akun. Kata sandi di-hash sebelum disimpan. Perlu diketahui, versi prototipe ini masih memakai hash di sisi peramban dan belum setara keamanan layanan produksi.</P>

      <H>6. Anak di bawah 18 tahun</H>
      <P>Pemrosesan data anak wajib mendapat persetujuan orang tua/wali (Pasal 25 UU PDP). Pendaftaran untuk anak hanya dapat dilakukan oleh orang tua/wali yang menyatakan persetujuannya di formulir pendaftaran.</P>

      <H>7. Hak Anda</H>
      <UL>
        <li>Mengetahui, mengakses, dan mengunduh salinan data Anda (Profil &gt; Unduh Data Saya).</li>
        <li>Memperbaiki data Anda (Profil &gt; Simpan Perubahan).</li>
        <li>Menarik persetujuan, termasuk untuk data kebutuhan khusus (hapus centang di Profil) dan cookie (Pengaturan Cookie di bagian bawah halaman).</li>
        <li>Meminta penghapusan data (Profil &gt; Hapus Akun & Data Saya, atau lihat halaman Permintaan Hapus Data).</li>
        <li>Mengajukan keberatan atau pengaduan lewat kontak di atas.</li>
      </UL>

      <H>8. Perubahan kebijakan</H>
      <P>Perubahan material akan diumumkan di aplikasi dan, bila menyangkut persetujuan, kami meminta persetujuan ulang. Terakhir diperbarui: {BUSINESS.lastUpdated}.</P>
    </>
  );
}

function Terms() {
  return (
    <>
      <P>Dengan membuat akun atau memakai {BUSINESS.appName}, Anda menyetujui ketentuan berikut.</P>

      <H>1. Tentang layanan</H>
      <P>{BUSINESS.appName} membantu komunitas menerima peringatan dini banjir dan meminta bantuan. Layanan diselenggarakan oleh {BUSINESS.legalName} ({BUSINESS.legalForm}).</P>

      <H>2. Status prototipe dan keterbatasan</H>
      <UL>
        <li>Data tinggi air saat ini <strong>simulasi</strong> dan belum berasal dari sensor sungai sungguhan.</li>
        <li>Pesan WhatsApp berupa pratinjau; aplikasi tidak mengirimkannya otomatis.</li>
        <li>Jangan menjadikan aplikasi ini satu-satunya sumber keputusan evakuasi. Ikuti arahan resmi BPBD, pengurus RT/RW, dan petugas berwenang.</li>
        <li>Kami tidak menjamin peringatan selalu diterima tepat waktu atau tanpa gangguan.</li>
      </UL>

      <H>3. Akun</H>
      <UL>
        <li>Anda berusia 18 tahun ke atas, atau pendaftaran dilakukan orang tua/wali atas nama anak.</li>
        <li>Berikan data yang benar dan jaga kerahasiaan kata sandi.</li>
        <li>Anda dapat menghapus akun kapan saja dari halaman Profil.</li>
      </UL>

      <H>4. Penggunaan yang dilarang</H>
      <P>Dilarang mengirim permintaan bantuan palsu, menyalahgunakan siaran darurat, atau mengakses data warga lain tanpa hak.</P>

      <H>5. Biaya</H>
      <P>Versi ini tidak memiliki fitur pembayaran dan tidak memungut biaya apa pun. Bila kelak ada biaya, akan diumumkan jelas sebelum Anda mendaftar atau menggunakannya.</P>

      <H>6. Tanggung jawab</H>
      <P>Sejauh diizinkan hukum yang berlaku, penyelenggara tidak bertanggung jawab atas kerugian akibat keterlambatan, kegagalan, atau ketidakakuratan peringatan. Ketentuan ini tidak membatasi hak Anda yang tidak dapat dikesampingkan oleh hukum.</P>

      <H>7. Hukum yang berlaku</H>
      <P>Hukum Republik Indonesia. Perselisihan diupayakan diselesaikan secara musyawarah terlebih dahulu.</P>

      <H>8. Kontak</H>
      <Contact />
      <P>Terakhir diperbarui: {BUSINESS.lastUpdated}.</P>
    </>
  );
}

function CookiePolicy() {
  return (
    <>
      <P>{BUSINESS.appName} tidak memakai cookie pelacak. Aplikasi memakai penyimpanan lokal peramban (localStorage), yang fungsinya serupa cookie, untuk hal berikut.</P>

      <H>Selalu aktif (diperlukan)</H>
      <UL>
        <li><code>arus_session_v3</code>: menjaga Anda tetap masuk.</li>
        <li><code>arus_prefs_v3</code>: preferensi tampilan lokal. Data inti aplikasi disimpan di Supabase dan cache lokal digunakan untuk membantu pemuatan tampilan.</li>
        <li><code>arus_consent_v1</code>: mengingat pilihan cookie Anda.</li>
      </UL>

      <H>Opsional (hanya bila Anda izinkan)</H>
      <UL>
        <li><code>arus_prefs_v3</code>: tema, ukuran tulisan, bahasa, dan status tutorial. Bila ditolak, pilihan ini hanya berlaku sampai halaman ditutup.</li>
      </UL>

      <H>Yang tidak kami pakai</H>
      <P>Analitik, iklan, pelacakan lintas situs, dan SDK pihak ketiga. Font dimuat dari paket aplikasi sendiri, bukan dari server Google.</P>

      <H>Mengubah pilihan</H>
      <P>Klik "Pengaturan Cookie" di bagian bawah halaman kapan saja. Menolak cookie opsional tidak mengurangi fitur peringatan dan bantuan.</P>
      <P>Terakhir diperbarui: {BUSINESS.lastUpdated}.</P>
    </>
  );
}

function BusinessDetails() {
  return (
    <>
      <P>Informasi penyelenggara layanan {BUSINESS.appName}.</P>
      <UL>
        <li>Nama: {BUSINESS.legalName}</li>
        <li>Bentuk: {BUSINESS.legalForm}</li>
        <li>Nomor pendaftaran: {BUSINESS.registrationNumber}</li>
        <li>Alamat: {BUSINESS.address}</li>
        <li>Email: {BUSINESS.contactEmail}</li>
        <li>Telepon/WhatsApp: {BUSINESS.contactPhone}</li>
        <li>Pelindungan data pribadi: {BUSINESS.dpoName}, {BUSINESS.dpoEmail}</li>
      </UL>
    </>
  );
}

function DeletionRequest() {
  return (
    <>
      <P>Anda berhak meminta data Anda dihapus. Ada dua cara.</P>
      <H>Cara 1: langsung di aplikasi (segera)</H>
      <P>Masuk, buka <strong>Profil</strong>, lalu pilih <strong>Hapus Akun &amp; Data Saya</strong>. Profil, tiket bantuan, dan sesi Anda langsung dihapus dari penyimpanan aplikasi. Anda juga dapat mengunduh salinan data terlebih dahulu lewat <strong>Unduh Data Saya</strong>.</P>
      <H>Cara 2: lewat penyelenggara</H>
      <P>Jika Anda tidak bisa masuk atau mewakili anak/orang yang Anda walikan, kirim permintaan ke {BUSINESS.contactEmail} dengan menyebut nama dan nomor HP yang terdaftar. Kami dapat meminta bukti kecil untuk memastikan Anda pemilik data atau walinya.</P>
      <P>Penghapusan akun pengurus RT/RW dilakukan lewat penyelenggara.</P>
    </>
  );
}

function Licenses() {
  return (
    <>
      <P>{BUSINESS.appName} dibangun dengan komponen berlisensi terbuka berikut. Aplikasi tidak memuat foto atau gambar berlisensi pihak ketiga; ikon berasal dari pustaka Lucide.</P>
      <UL>
        <li>React dan React DOM: lisensi MIT</li>
        <li>Lucide (ikon): lisensi ISC</li>
        <li>Font Manrope (Mikhail Sharanda): SIL Open Font License 1.1, dimuat lewat paket Fontsource</li>
        <li>Font Sora (Sora Project Authors): SIL Open Font License 1.1, dimuat lewat paket Fontsource</li>
        <li>Tailwind CSS, Vite: lisensi MIT (alat pembuatan, tidak dikirim sebagai layanan)</li>
      </UL>
      <P>Teks lengkap lisensi ada di berkas THIRD_PARTY_LICENSES.md pada kode sumber.</P>
    </>
  );
}

export const LEGAL_DOCS = {
  privacy: { title: 'Kebijakan Privasi', Body: Privacy },
  terms: { title: 'Ketentuan Layanan', Body: Terms },
  cookies: { title: 'Kebijakan Cookie', Body: CookiePolicy },
  business: { title: 'Detail Penyelenggara', Body: BusinessDetails },
  deletion: { title: 'Permintaan Hapus Data', Body: DeletionRequest },
  licenses: { title: 'Lisensi & Atribusi', Body: Licenses },
};
