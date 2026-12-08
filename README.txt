ARUS — Submission Return Value Fix

Tujuan:
- Memperbaiki kedua modal yang selalu menganggap submit gagal karena callback tidak mengembalikan hasil.
- Memastikan error asli Community Flood Report diteruskan ke modal, bukan diubah menjadi null.

File yang diganti:
1. src/components/user/UserHome.jsx
2. src/data/store.js

Cara memasang:
1. Extract ZIP ini.
2. Copy folder src ke root project E:\ARUS dan pilih Replace.
3. Jalankan:
   npm.cmd run build
4. Jalankan preview:
   npm.cmd run preview
5. Uji satu submit untuk masing-masing form.

Catatan:
Jika request sebelumnya sudah mendapat HTTP 201, cek database sebelum submit ulang agar tidak membuat laporan duplikat.
Patch ini tidak mengubah database, migration, RLS, atau Storage policy.
