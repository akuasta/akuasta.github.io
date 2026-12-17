# Asthapedia Multi-Page Web v2 (QRIS-Only + Ikon Navigasi Bawah + Panel Admin Aman)

Perubahan utama di v2:
1. **Navigasi Bawah dengan Ikon SVG**: `Beranda`, `Katalog`, `Cek Order`, dan `Member` sekarang memakai ikon SVG tajam yang tampil konsisten di HP tanpa emoji atau gambar eksternal.
2. **Pembayaran Khusus QRIS Dinamis (DANA Bisnis)**: Checkout otomatis membuat kode unik `0–25 IDR` dan mengonversi string QRIS statis DANA Bisnis menjadi QRIS dinamis langsung di browser (CRC16 CCITT-FALSE).
3. **Panel Admin Tersembunyi + PIN**: Tautan `Admin` sudah dihapus dari navigasi publik dan halaman `admin.html` dilengkapi layar PIN (default `123456`, bisa diubah di tab Pengaturan).
4. **Database Online Gratis**: Tersedia `database/schema.sql` siap pakai untuk **Supabase Free Plan**.
