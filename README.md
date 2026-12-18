# Asthapedia Web Order v3 (Supabase)

## Isi folder
- `index.html` — katalog + checkout QRIS (produk dibaca dari Supabase)
- `cek-pesanan.html` — cek status & sisa garansi (invoice + kontak harus cocok)
- `admin.html` — panel admin terpisah (login Supabase Auth): rekap, kelola produk (tambah/edit/hapus), pesanan, pengeluaran, pengaturan
- `assets/` — `app.js` (konfigurasi & helper), `store.js`, `admin.js`, `style.css`
- `database/schema.sql` — tabel, fungsi, dan Row Level Security

## Langkah pemasangan
1. Di Supabase SQL Editor, jalankan seluruh isi `database/schema.sql`.
2. Authentication > Users > Add user: buat akun admin (email + password).
3. Jalankan di SQL Editor (ganti email):
   `insert into admins (user_id) select id from auth.users where email = 'email-admin@contoh.com' on conflict do nothing;`
4. Buka `assets/app.js` dan isi:
   - `waNumber` (nomor WA admin, format 62...)
   - `supabaseKey` dengan **Publishable key** (Settings > API Keys). Jangan pakai secret/service_role key di web.
5. Buka `admin.html`, login, lalu isi QRIS statis DANA Bisnis di tab Pengaturan.
6. Upload seluruh folder ke GitHub Pages.

## Alur pesanan
- Pembeli checkout → fungsi `create_order` mengurangi stok, membuat invoice `AST-YYMMDD-NNNN`, dan memberi kode unik yang belum dipakai pesanan menunggu lain.
- Pembeli transfer QRIS sesuai nominal → admin mengecek mutasi → admin klik **Tandai Lunas** di tab Pesanan.
- Pesanan yang batal: **Batalkan** mengembalikan stok (hanya jika belum lunas).
- Rekap menghitung omzet dari pesanan lunas pada rentang tanggal, dikurangi modal dan pengeluaran. Bisa diekspor ke CSV.

## Catatan keamanan
- Keamanan data ada di database (RLS), bukan di halaman. Halaman admin hanya tampilan.
- Pesanan tidak bisa dibaca publik. Pembeli hanya bisa cek pesanan dengan invoice + kontak yang cocok.
- Verifikasi pembayaran masih manual. Otomatisasi lewat gateway QRIS bisa ditambahkan nanti sebagai Edge Function.
- Belum ada pembatasan spam di pembuatan pesanan. Bila diperlukan, aktifkan rate limit di Supabase.
