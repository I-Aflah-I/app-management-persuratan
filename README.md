# Ruang Arsip — Manajemen Persuratan

Aplikasi CodeIgniter 4 dengan container produksi Apache/PHP, MySQL 8.4, dan autentikasi berbasis akun MySQL.

## Jalankan dengan Docker Compose

Persyaratan: 
1. Docker Engine 

1. Salin konfigurasi contoh: `cp .env.example .env`.
2. Ganti semua nilai `REPLACE_WITH_...` dalam `.env`. Gunakan rahasia acak berbeda untuk database dan kata sandi admin. Generate encryption key dengan `php spark key:generate`, lalu masukkan hasilnya sebagai `APP_ENCRYPTION_KEY`. Kata sandi admin harus 14–72 byte.
3. Mulai aplikasi: `docker compose up --build -d`.
4. Buka `http://localhost:8080` dan masuk dengan `INITIAL_ADMIN_USERNAME` serta `INITIAL_ADMIN_PASSWORD` yang diatur di `.env`.

Saat container mulai, CodeIgniter menjalankan migrasi dan membuat admin pertama jika belum ada admin. Kata sandi admin di-hash menggunakan `password_hash()`. Hapus rahasia bootstrap dari `.env` setelah akun pertama dibuat; Compose mengizinkan variabel bootstrap kosong setelah admin sudah ada.

Data MySQL disimpan di volume `mysql_data`; folder `writable` juga menggunakan volume agar session dan log tetap tersedia setelah container dibuat ulang. MySQL tidak dipublikasikan ke host. Port aplikasi terikat ke `127.0.0.1`; gunakan reverse proxy TLS untuk akses jaringan. Untuk terminasi TLS proxy, atur `APP_BASE_URL` ke URL HTTPS publik agar cookie ditandai `Secure`. Isi `APP_TRUSTED_PROXIES` dengan IP/CIDR proxy yang benar-benar Anda kelola (pisahkan dengan koma) agar pembatasan login memakai IP klien yang tepat; jangan percaya proxy yang tidak dikendalikan. Biarkan `APP_FORCE_HTTPS=false` kecuali proxy meneruskan skema HTTPS dengan benar dan CodeIgniter mengenalinya.

Perintah umum:

```sh
docker compose logs -f app
docker compose exec app php spark migrate:status
docker compose exec app php spark db:seed DatabaseSeeder
docker compose down
```

`php spark db:seed DatabaseSeeder` menjalankan migrasi tertunda terlebih dahulu, lalu menambahkan referensi bawaan, pengaturan awal, dan akun administrator dari `INITIAL_ADMIN_USERNAME`, `INITIAL_ADMIN_NAME`, serta `INITIAL_ADMIN_PASSWORD` bila belum ada administrator. Kata sandi wajib 14–72 byte dan disimpan sebagai hash. Seeder aman dijalankan ulang: tidak menggandakan referensi atau mengubah pengaturan maupun akun yang sudah ada. Saat container mulai, migrasi dan pembuatan administrator juga dijalankan otomatis.

`docker compose down -v` menghapus volume database dan seluruh data; jangan jalankan kecuali memang ingin menghapus database.

## Fitur dan batasan

- Login/logout, session, perlindungan CSRF, pembatasan login berbasis cache per username/IP dan per alamat IP, pilihan tahun kerja saat login, dan admin awal dari environment.
- Migrasi MySQL untuk akun, surat masuk/keluar, disposisi, referensi, counter nomor agenda, dan pengaturan instansi.
- CRUD surat dan disposisi melalui endpoint terautentikasi. Admin dapat mengelola referensi (termasuk menambah, mengubah, dan menghapus pilihan Bidang tujuan), akun, pengaturan, dan backup; operator tidak dapat mengubah referensi.
- Dashboard/statistik dan laporan CSV; surat dapat dicari, difilter menurut tahun, atau ditampilkan lintas tahun.
- Halaman publik di `/public` (beranda/statistik, surat masuk/keluar, disposisi, detail, dan kontak). Halaman dapat dimatikan admin dan hanya surat yang ditandai publik yang ditampilkan. Instruksi disposisi internal tidak dibuka kepada publik.
- Nama instansi, alamat, kontak, status halaman publik, dan logo JPEG/PNG/WebP (maksimal 2 MB) disimpan di database. Logo ditempatkan di bucket `writable/uploads/organization`, disajikan melalui `/public/logo`, dan langsung dipakai pada sidebar, halaman masuk, serta halaman publik; mengganti logo menghapus berkas lama. Backup SQL dapat diunduh admin melalui menu Pengaturan.
- Kata sandi di-hash; akun nonaktif kehilangan akses pada permintaan berikutnya; health check memverifikasi koneksi database. Kata sandi baru dibatasi maksimal 72 byte karena `PASSWORD_DEFAULT` menggunakan bcrypt pada runtime saat ini.

Backup SQL berisi seluruh data database, termasuk hash kata sandi. Logo yang diunggah disimpan sebagai berkas di `writable/uploads/organization` dan tidak ikut di dalam SQL; salin folder tersebut secara terpisah saat membuat backup lengkap. Simpan semua cadangan di lokasi aman di luar server dan jangan bagikan file SQL. Deployment tetap perlu HTTPS dan peninjauan keamanan sebelum digunakan untuk arsip sensitif.
