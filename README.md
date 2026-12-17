# Asthapedia Multi-Page Storefront (Gratis)

Struktur file:
- `index.html` — Beranda, Flash Sale countdown, produk 3D unggulan.
- `katalog.html` — Katalog lengkap dengan pencarian & filter kategori.
- `cek-pesanan.html` — Cek status pesanan & sisa garansi via invoice/WhatsApp.
- `member.html` — Kartu member (cap loyalitas), testimoni, FAQ, dan link WA/Discord/Telegram.
- `admin.html` — Panel admin lengkap (Keuangan, Kelola Produk, Pesanan Masuk, Akun & FH, Kalkulator Harga, Import Pricelist, Testi & Watermark, Export/Import JSON).
- `assets/style.css` — Tema slate-blue alami dengan dukungan Mode Malam.
- `assets/app.js` — Mesin data berbasis `localStorage` & sinkronisasi antar halaman.
- `data/products.json` — Contoh daftar produk bawaan.
- `worker/supplier-worker.js` — Template gratis Cloudflare Worker untuk menyambungkan API supplier tanpa membocorkan API key.

## Cara Upload ke GitHub Pages (Gratis)
1. Upload seluruh isi folder ini ke repository GitHub Pages kamu (`asthapedia.github.io`).
2. Buka **Settings → Pages → Branch: main** lalu simpan.
3. Untuk mengelola produk tanpa bongkar HTML, cukup buka halaman `admin.html` di browser.
