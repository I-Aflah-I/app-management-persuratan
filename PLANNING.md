# PRD — Aplikasi Manajemen Persuratan

Versi 0.1 (draf) · 11 Desember 2026

## 1. Ringkasan

Aplikasi web sederhana untuk merekap semua surat masuk dan surat keluar, mencatat disposisi, dan menampilkan statistik per tahun. Jenis aplikasinya mengacu pada [Aplikasi Persuratan Simpel dan Lengkap](https://webmaker.id/aplikasi-persuratan) dari Web Maker Indonesia, yang punya [demo](https://surat.mitradika.com/admin). Fokusnya pencatatan dan pelacakan surat, bukan pembuatan konsep, persetujuan berjenjang, atau tanda tangan elektronik.

## 2. Tujuan dan Metrik

Tujuannya mengganti buku agenda dan rekap manual dengan satu sistem yang mudah dipakai staf non-teknis.

- Semua surat masuk dan keluar tercatat dalam 1 hari kerja.
- Mencari sebuah surat memakan waktu kurang dari 30 detik.
- Nomor agenda tidak pernah ganda karena dibuat otomatis.
- Admin dapat mengunduh cadangan database kapan saja.

## 3. Asumsi

- Satu organisasi, satu instalasi, dengan 5–20 pengguna.
- Web responsif berbahasa Indonesia.
- Halaman publik bersifat opsional dan dapat dimatikan admin.
- Nomor surat keluar diisi oleh staf; penomoran otomatis masuk rilis berikutnya.

## 4. Peran Pengguna

- **Administrator:** mengelola surat, akun, data referensi, konfigurasi, dan cadangan database.
- **Operator:** menginput dan mengubah surat serta disposisi; hak akses yang lebih rinci menyusul.
- **Pengunjung publik:** hanya melihat halaman publik yang diaktifkan admin.

## 5. Ruang Lingkup

**Dalam lingkup:** pencatatan surat masuk dan keluar, disposisi, data referensi dan klasifikasi, statistik, rekap, manajemen akun, konfigurasi, cadangan database, halaman publik.

**Di luar lingkup:** pembuatan konsep dan template surat, persetujuan berjenjang, tanda tangan elektronik, aplikasi mobile native, OCR, notifikasi WhatsApp, integrasi dengan sistem lain.

## 6. Kebutuhan Fungsional

P0 = wajib untuk MVP, P1 = rilis berikutnya, P2 = pengembangan lanjutan.

### 6.1 Akun dan Akses

- P0: Login dengan pilihan tahun kerja; surat masuk dan keluar tampil menurut tahun yang dipilih.
- P0: Manajemen akun: tambah, ubah, nonaktifkan, dan reset kata sandi.
- P1: Peran dan hak akses yang lebih rinci.

### 6.2 Dashboard dan Statistik

- P0: Jumlah surat masuk, surat keluar, dan disposisi yang belum selesai pada tahun terpilih.
- P0: Grafik sederhana per bulan.

### 6.3 Surat Masuk

- P0: Input dengan nomor agenda otomatis, nomor surat, tanggal surat, tanggal diterima, pengirim, perihal, jenis surat, klasifikasi, bidang tujuan, keterangan, dan pilihan “tampil di halaman publik”.
- P0: Ubah, hapus, lihat detail, cari, dan filter.
- P0: Dua tampilan: surat pada tahun terpilih dan semua transaksi lintas tahun.
- P1: Unggah berkas scan surat (PDF atau gambar).

### 6.4 Surat Keluar

- P0: Input nomor surat, tanggal surat, tujuan, perihal, pembuat surat, jenis surat, klasifikasi, keterangan, dan pilihan “tampil di halaman publik”.
- P0: Ubah, hapus, detail, cari, filter, serta tampilan per tahun dan lintas tahun.
- P1: Penomoran otomatis dengan format yang diatur admin.
- P1: Unggah berkas surat.

### 6.5 Disposisi

- P0: Catat disposisi atas surat masuk: tujuan (penerima atau bidang), isi instruksi, tanggal, batas waktu, dan status.
- P0: Riwayat disposisi tampil pada halaman detail surat.
- P1: Cetak lembar disposisi.

### 6.6 Data Referensi

- P0: Kelola penerima surat, pembuat surat, bidang (seksi), jenis surat, dan klasifikasi surat. Semuanya menjadi pilihan dropdown pada form surat.

### 6.7 Rekap dan Laporan

- P0: Rekap surat masuk dan surat keluar menurut rentang tanggal input yang bebas dipilih.
- P1: Ekspor atau cetak rekap ke PDF dan Excel.

### 6.8 Halaman Publik

- P0: Admin dapat menampilkan atau menyembunyikan halaman publik: beranda dengan statistik, surat masuk, surat keluar, disposisi, detail surat atau disposisi, dan kontak.
- P0: Hanya surat yang ditandai “tampil di halaman publik” yang muncul di sana.

### 6.9 Konfigurasi dan Cadangan

- P0: Konfigurasi aplikasi: nama instansi, logo, alamat, kontak, dan pengaturan halaman publik.
- P0: Cadangan database ke berkas .sql yang diunduh admin.
- P2: Cadangan terjadwal otomatis.

## 7. Kebutuhan Non-Fungsional

- **Keamanan:** kata sandi ter-hash, HTTPS, area admin terpisah dari halaman publik; enkripsi data bila dikonfirmasi (lihat bagian 11).
- **Kinerja:** halaman termuat kurang dari 2 detik pada puluhan ribu surat.
- **Kompatibilitas:** browser modern dan nyaman dipakai di ponsel.
- **Kemudahan:** operator baru dapat menginput surat pertama dalam 5 menit tanpa pelatihan panjang.
- **Pemulihan:** langkah memulihkan data dari berkas .sql terakhir terdokumentasi.

## 8. Entitas Data

- **Pengguna:** nama, username, kata sandi, peran, status aktif.
- **Surat masuk:** nomor agenda, nomor surat, tanggal surat, tanggal diterima, pengirim, perihal, jenis, klasifikasi, bidang tujuan, keterangan, tampil di publik, tahun.
- **Surat keluar:** nomor surat, tanggal surat, tujuan, perihal, pembuat, jenis, klasifikasi, keterangan, tampil di publik, tahun.
- **Disposisi:** surat masuk, tujuan, instruksi, tanggal, batas waktu, status.
- **Referensi:** penerima surat, pembuat surat, bidang, jenis surat, klasifikasi surat.
- **Konfigurasi aplikasi:** identitas instansi dan pengaturan halaman publik.

## 9. Rencana Rilis (perkiraan kasar)

- **MVP (sekitar 6–8 minggu):** akun, data referensi, surat masuk, surat keluar, disposisi, dashboard, rekap, halaman publik, konfigurasi, cadangan database.
- **Rilis 1 (sekitar 3 minggu):** unggah berkas, penomoran otomatis, cetak lembar disposisi, ekspor rekap, hak akses rinci.
- **Rilis 2:** cadangan terjadwal dan pengembangan lain sesuai kebutuhan.

## 10. Risiko dan Mitigasi

- **Data internal bocor lewat halaman publik:** halaman publik nonaktif secara bawaan dan hanya menampilkan surat yang ditandai.
- **Data hilang:** jadwalkan unduh cadangan .sql, misalnya mingguan, dan simpan di luar server.
- **Pilihan referensi berantakan:** hanya admin yang mengelola referensi; staf memilih dari dropdown.
- **Staf enggan beralih:** jalankan paralel dengan buku agenda selama 1 bulan.

## 11. Pertanyaan Terbuka

1. Pada produk acuan tertulis “Encrypted”; yang dimaksud enkripsi data surat atau perlindungan kode aplikasi?
2. Aplikasi akan dibangun sendiri atau memakai produk jadi seperti acuan? Halaman acuan mencantumkan Rp 1.250.000 sekali bayar per 11 Desember 2026.
3. Berapa jumlah pengguna dan bidang (seksi) di organisasi Anda?
4. Apakah perlu penomoran surat keluar otomatis, dan seperti apa formatnya?
5. Apakah surat lama perlu dimigrasikan, dan berapa banyak?
6. Aplikasi akan di-host di cloud atau server sendiri?
