# Setup akun Tim SAR

1. Jalankan `supabase/migration_sar_role.sql` di Supabase SQL Editor.
2. Buat akun melalui alur signup/auth yang sudah tersedia, atau gunakan akun Auth yang sudah ada.
3. Ambil UUID akun dari Authentication > Users.
4. Di SQL Editor, tetapkan role akun tersebut:

```sql
UPDATE public.profiles
SET role = 'sar'
WHERE id = 'GANTI_DENGAN_UUID_AKUN_SAR';
```

5. Logout lalu login kembali menggunakan akun tersebut. Akun dengan role `sar` akan diarahkan ke SAR Rescue Dashboard.

Tim SAR dapat membaca seluruh Help Requests dan memperbarui status menjadi `assigned`, `in_progress`, atau `handled`. User biasa tetap hanya dapat membaca request miliknya; admin tetap memiliki akses admin sesuai policy yang sudah ada.

Catatan: dashboard BMKG menampilkan prakiraan cuaca BMKG, bukan sensor ketinggian air real-time.
