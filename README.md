# ScopeKit — Scope & Quote Kit

Alat penawaran untuk freelancer WordPress Indonesia. Menjaga penawaran awal agar tetap utuh ketika klien meminta pekerjaan tambahan. Dirancang sebagai demo produk dan portofolio, bukan sistem pembayaran atau kontrak elektronik.

## Jalankan
```sh
node --test
python3 -m http.server 8000 --directory public
```
Buka http://localhost:8000. Browser modern diperlukan. Tanpa paket npm, server database, API, atau akun.

## Alur demo
1. Buka contoh Website Kedai Sora dan kunci penawaran awal Rp1.500.000.
2. Tambah 1 halaman Rp250.000. Harga awal tetap Rp1.500.000, total Rp1.750.000.
3. Masukkan uang muka aktual Rp450.000 (default Rp0 agar penawaran baru tidak terblokir), sisa menjadi Rp1.300.000.
4. Cetak rincian atau simpan PDF melalui menu cetak peramban. Mulai penawaran baru untuk menghapus data lokal dan mengosongkan isian.

## Arsitektur
- `public/index.html`: formulir semantik, penjelasan dan ringkasan.
- `public/styles.css`: dua kolom desktop, satu kolom mobile, cetak A4.
- `public/quote.mjs`: fungsi nominal integer dan snapshot penawaran.
- `public/app.js`: interaksi DOM, penyimpanan perangkat, pencetakan.
- `tests/quote.test.mjs`: pengujian native Node.

Data tidak dikirim ke server. Penyimpanan lokal dapat dihapus dan tidak menjamin arsip permanen. Tidak ada autentikasi atau persetujuan klien; pengguna perangkat yang sama bisa mengakses data lokal. Jangan gunakan data sensitif di demo. Nominal ditangani dengan integer aman dan penjumlahan overflow ditolak. Teks dimasukkan lewat textContent; CSP menghalangi koneksi aplikasi ke jaringan dan skrip pihak ketiga.

## Deploy
Artefak statis hanya folder `public/`. Hosted demo dapat menggunakan layanan static assets gratis setelah kuota/ketentuan diverifikasi. Jangan sertakan data lokal, konfigurasi rahasia, atau diskusi internal. Kode dapat dilihat publik. Hak redistribusi atau penggunaan komersial paket belum ditetapkan oleh pemilik; jangan menganggap kode berlisensi terbuka hanya karena dapat dilihat.

## Model jual (hipotesis)
Pembeli utama: solo freelancer website WordPress Indonesia yang menggunakan chat untuk negosiasi. Demo gratis, opsi template white-label/preset proyek Rp99.000–199.000 sekali bayar dan customisasi terpisah untuk diuji, bukan klaim penjualan. Demo 30 detik: “Klien minta tambah halaman? Jangan sampai pekerjaan tambahan menggerus harga awal.” Lakukan pengujian pengguna setelah izin. Ukur apakah mereka berhasil membuat penawaran dan menghitung perubahan tanpa bantuan, bukan hanya unduhan.
