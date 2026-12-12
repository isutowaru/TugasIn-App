# Product Requirements Document (PRD)
## TugasInn — Aplikasi To-Do List dan Produktivitas Pribadi

- **Versi dokumen:** 1.1 (draft untuk persetujuan tim)
- **Status:** Draft — belum disetujui
- **Basis analisis:** Source code `TugasIn-App-main.zip` yang diberikan tim
- **Keputusan tim:** Penyimpanan data lokal; cakupan pengembangan berupa penyempurnaan aplikasi yang sudah ada.

---

## 1. Ringkasan Produk

TugasInn adalah aplikasi mobile untuk membantu pengguna mencatat, mengelompokkan, menjadwalkan, memantau, dan menyelesaikan tugas pribadi. Aplikasi telah memiliki antarmuka utama berupa Dashboard, Daftar Tugas, Kalender, Kategori, Profil, serta halaman autentikasi demo.

Pengembangan berikutnya berfokus pada peningkatan aplikasi yang sudah ada, terutama memastikan data tetap tersedia setelah aplikasi ditutup, memperjelas perilaku fitur, memperbaiki validasi dan pengalaman pengguna, serta menguji alur utama.

## 2. Latar Belakang dan Masalah

Pengelolaan tugas yang tersebar dapat menyulitkan pengguna dalam mengetahui pekerjaan yang harus diselesaikan, menentukan prioritas, dan memantau tenggat. TugasInn menyediakan satu tempat untuk mencatat dan melihat tugas berdasarkan status, kategori, prioritas, dan tanggal.

Berdasarkan source code saat ini, data tugas dikelola menggunakan React Context dan `useState` dengan data awal dari `dummyData.js`. Dengan demikian, perubahan data belum disimpan secara persisten ke penyimpanan perangkat. Beberapa halaman autentikasi dan profil juga masih menunjukkan perilaku demo atau placeholder. Kondisi tersebut menjadi fokus penyempurnaan.

## 3. Tujuan Produk

1. Menyediakan aplikasi To-Do List mobile yang mudah digunakan.
2. Memungkinkan pengguna membuat, melihat, mengubah, menghapus, dan memperbarui status tugas.
3. Mengelompokkan tugas berdasarkan kategori, prioritas, status, dan tenggat.
4. Menampilkan ringkasan jumlah dan progres penyelesaian tugas.
5. Mempertahankan data tugas dan preferensi lokal setelah aplikasi ditutup dan dibuka kembali.
6. Menyediakan alur penggunaan yang konsisten, tervalidasi, dan dapat diuji.
7. Mendukung sesi fokus lokal dan ringkasan akuntabilitas kelompok yang dikelola secara manual tanpa backend.

## 4. Target Pengguna

Pengguna individu yang membutuhkan alat sederhana untuk mengatur tugas kuliah, pribadi, organisasi, dan pekerjaan. Versi lingkup ini berorientasi pada penggunaan lokal di satu perangkat, bukan kolaborasi multi-pengguna atau sinkronisasi lintas perangkat.

## 5. Platform dan Teknologi Saat Ini

Berdasarkan `package.json`, `app.json`, dan source code:

- Platform aplikasi: React Native dengan Expo.
- Expo SDK: `~58.0.22`.
- React Native: `0.88.1`.
- React: `19.3.0`.
- Navigasi: Expo Router.
- Bahasa source: JavaScript (`.js` / `.jsx`).
- Pengelolaan state tugas: React Context API dan `useState`.
- Data awal: `src/constants/dummyData.js`.
- Tema dan opsi kategori/status/prioritas: `src/constants/theme.js`.

**Keputusan arsitektur produk:** data aplikasi disimpan secara lokal di perangkat. Tidak ada backend, API, akun cloud, atau sinkronisasi server dalam ruang lingkup PRD ini. Pilihan pustaka penyimpanan lokal harus diverifikasi kompatibilitasnya dengan Expo SDK proyek sebelum implementasi.

## 6. Fitur yang Teridentifikasi pada Source Code

| Area | Implementasi yang ditemukan | Catatan audit |
|---|---|---|
| Login | Form email/password dan navigasi ke Home | Validasi lokal sederhana; tidak melakukan autentikasi server |
| Register | Form nama, email, password, konfirmasi | Menampilkan alert akun demo; belum menyimpan akun |
| Forgot Password | Form email dan alert | Simulasi; tidak mengirim email reset |
| Dashboard/Home | Sapaan, progress, statistik, tugas mendatang | Menghitung data dari state tugas |
| Task List | Daftar, pencarian judul, filter status dan kategori | Filter dilakukan di sisi aplikasi |
| Task CRUD | Tambah, detail, edit, hapus | Menggunakan TaskContext; data belum persisten |
| Calendar | Navigasi bulan dan pemilihan tanggal | Menampilkan tugas berdasarkan deadline |
| Categories | Kuliah, Pribadi, Organisasi, Pekerjaan | Kategori didefinisikan statis |
| Priority | Low, Medium, High | Pilihan didefinisikan statis |
| Status | To Do, In Progress, Completed | Pilihan didefinisikan statis |
| Profile | Nama dan email profil | Data profil demo; edit profil dan pengaturan masih placeholder |
| Help | Alert informasi singkat | Belum berupa halaman bantuan khusus |

## 7. Ruang Lingkup Pengembangan

### 7.1 In Scope

- Mempertahankan dan menyempurnakan struktur aplikasi yang sudah ada.
- Penyimpanan lokal persisten untuk data tugas.
- Inisialisasi, pembacaan, pembaruan, dan penghapusan data lokal.
- Penanganan loading, data kosong, dan kegagalan penyimpanan.
- Penyempurnaan operasi CRUD tugas dan validasi input.
- Penyempurnaan pencarian dan filter tugas.
- Penyempurnaan tampilan kalender dan deadline.
- Konsistensi perhitungan statistik dashboard.
- Penyempurnaan profil dan pengaturan yang benar-benar didukung aplikasi offline.
- Memperjelas batasan autentikasi demo/offline agar tidak memberi kesan autentikasi server.
- Pengujian fungsional dan dokumentasi penggunaan/pengembangan.
- Focus Mode lokal untuk membantu pengguna mengerjakan satu tugas dalam sesi terukur.
- Ringkasan akuntabilitas kelompok lokal yang dibuat dan diperbarui secara manual pada satu perangkat.

### 7.2 Out of Scope

- Backend, REST API, cloud database, dan sinkronisasi antarperangkat.
- Login Google, Facebook, atau penyedia identitas pihak ketiga.
- Pengiriman email reset password.
- Sistem admin, super admin, role-based access control, atau multi-user organisasi.
- Kolaborasi tugas antar pengguna.
- Sinkronisasi status kelompok antar perangkat atau pengguna.
- Kolaborasi real-time, server kelompok, atau akun anggota kelompok.
- Timer fokus yang bergantung pada backend atau sinkronisasi cloud.
- Notifikasi push berbasis server.
- Fitur berbayar, analitik eksternal, dan integrasi kalender pihak ketiga.

Fitur di luar lingkup hanya dapat ditambahkan setelah persetujuan tim dan revisi PRD.

## 8. Kebutuhan Fungsional

### FR-01 — Pengelolaan Tugas
Pengguna dapat menambahkan tugas dengan judul, deskripsi, deadline, kategori, prioritas, dan status. Pengguna dapat melihat detail, mengubah, menghapus, dan memperbarui status tugas.

### FR-02 — Validasi Tugas
Judul wajib diisi. Deadline harus merupakan tanggal kalender yang valid. Input tidak valid harus menghasilkan pesan yang mudah dipahami dan tidak merusak data yang sudah tersimpan.

### FR-03 — Penyimpanan Lokal
Data tugas yang dibuat atau diubah harus disimpan ke penyimpanan lokal perangkat. Data harus dimuat kembali ketika aplikasi dibuka ulang. Kegagalan membaca atau menyimpan data harus ditangani dengan aman dan diinformasikan kepada pengguna.

### FR-04 — Pencarian dan Filter
Pengguna dapat mencari tugas berdasarkan judul dan memfilter berdasarkan status serta kategori. Hasil pencarian dan filter harus konsisten dengan data terbaru.

### FR-05 — Kalender
Pengguna dapat berpindah bulan, memilih tanggal, dan melihat tugas dengan deadline pada tanggal tersebut. Tanggal yang memiliki tugas perlu ditandai secara visual.

### FR-06 — Dashboard
Dashboard menampilkan total tugas, jumlah tugas selesai, jumlah tugas belum selesai, persentase penyelesaian, dan tugas mendatang. Perhitungan harus berasal dari sumber data tugas yang sama.

### FR-07 — Kategori dan Prioritas
Tugas menggunakan kategori Kuliah, Pribadi, Organisasi, atau Pekerjaan dan prioritas Low, Medium, atau High. Nilai yang ditampilkan harus konsisten di form, kartu, filter, dan detail tugas.

### FR-08 — Profil dan Preferensi Lokal
Profil yang ditampilkan harus memiliki sumber data yang jelas. Pengguna dapat mengubah informasi profil lokal yang disepakati. Pengaturan yang belum didukung tidak boleh ditampilkan seolah-olah sudah berfungsi.

### FR-09 — Alur Autentikasi Demo
Selama aplikasi tidak memiliki backend, halaman login/register/forgot password harus diperlakukan sebagai alur demo lokal. UI dan pesan harus menjelaskan batasannya. Aplikasi tidak boleh mengklaim telah mengirim email reset atau memverifikasi akun melalui server.

### FR-10 — Kualitas dan Stabilitas
Alur utama harus dapat diuji, navigasi tidak menghasilkan rute buntu, dan kesalahan input maupun penyimpanan ditangani dengan pesan yang sesuai.

### FR-11 — Focus Mode dan Akuntabilitas Kelompok Lokal
Pengguna dapat memulai sesi fokus untuk satu tugas, mengontrol waktu sesi, dan menyimpan hasil sesi pada perangkat. Pengguna dapat membuat ringkasan akuntabilitas kelompok secara manual dari data lokal, tanpa mengklaim bahwa status anggota tersinkronisasi atau terlihat oleh anggota lain secara real-time.

## 9. Kebutuhan Non-Fungsional

- **NFR-01 Usability:** label, tombol, dan pesan menggunakan bahasa yang konsisten dan mudah dipahami.
- **NFR-02 Reliability:** data yang telah berhasil disimpan tersedia kembali setelah aplikasi dimulai ulang.
- **NFR-03 Data integrity:** operasi tambah, ubah, dan hapus tidak boleh menghasilkan duplikasi atau kehilangan data yang tidak disengaja.
- **NFR-04 Performance:** daftar dan ringkasan tugas tetap responsif untuk penggunaan pribadi normal.
- **NFR-05 Compatibility:** implementasi mengikuti kompatibilitas Expo SDK dan React Native yang digunakan proyek.
- **NFR-06 Maintainability:** logika penyimpanan dan pengelolaan state dipisahkan secara wajar dari komponen tampilan.
- **NFR-07 Privacy:** data tugas disimpan pada perangkat; dokumentasi menjelaskan bahwa penghapusan data aplikasi atau perangkat dapat menghilangkan data lokal.
- **NFR-08 Local-first accountability:** data sesi fokus dan ringkasan kelompok disimpan lokal; status kelompok tidak boleh digambarkan sebagai sinkronisasi antar pengguna.

## 10. Aturan Bisnis

1. Setiap tugas memiliki ID unik.
2. Judul tugas wajib diisi setelah spasi di awal/akhir dihapus.
3. Deadline harus berupa tanggal valid.
4. Kategori yang didukung: Kuliah, Pribadi, Organisasi, Pekerjaan.
5. Prioritas yang didukung: Low, Medium, High.
6. Status yang didukung: To Do, In Progress, Completed.
7. Tugas Completed tidak dihitung sebagai tugas belum selesai.
8. Persentase selesai = (jumlah tugas Completed / total tugas) × 100; jika tidak ada tugas, persentase adalah 0%.
9. Data aplikasi versi lingkup ini bersifat lokal pada perangkat dan tidak disinkronkan ke server.
10. Focus Mode hanya dapat mengukur sesi yang dijalankan pada perangkat pengguna dan tidak boleh mengirim waktu atau status ke server.
11. Akuntabilitas kelompok bersifat manual/local-first; anggota tidak dianggap otomatis terhubung atau tersinkronisasi.

## 11. Kriteria Keberhasilan Produk

- Pengguna dapat menjalankan alur tambah, lihat, edit, hapus, dan ubah status tugas.
- Perubahan tugas tetap tersedia setelah aplikasi ditutup dan dibuka kembali.
- Pencarian dan filter menampilkan hasil yang sesuai.
- Kalender menampilkan tugas sesuai deadline.
- Dashboard menghitung statistik secara akurat.
- Profil dan tombol pengaturan tidak lagi menampilkan aksi placeholder yang menyesatkan.
- Alur demo autentikasi menjelaskan keterbatasan sistem offline.
- Focus Mode dapat memulai, menjeda, melanjutkan, dan menyelesaikan sesi untuk tugas yang dipilih.
- Ringkasan sesi fokus dan akuntabilitas kelompok lokal dapat ditinjau tanpa klaim sinkronisasi server.
- Pengujian fitur utama selesai dan hasilnya didokumentasikan.

## 12. Asumsi, Risiko, dan Keputusan Terbuka

### Asumsi
- Aplikasi digunakan oleh satu pengguna pada satu perangkat dalam lingkup awal.
- Tim memilih penyimpanan lokal, bukan backend.
- Fitur yang ada dipertahankan selama tidak bertentangan dengan keputusan tim.

### Risiko
- Data lokal dapat hilang jika aplikasi dihapus atau data aplikasi dibersihkan.
- Implementasi autentikasi lokal tidak setara dengan autentikasi server yang aman.
- Perubahan dependency native dapat memerlukan development build dan verifikasi kompatibilitas Expo.

### Keputusan yang perlu disetujui tim
- Pustaka penyimpanan lokal yang akan digunakan.
- Apakah halaman login/register tetap dipertahankan sebagai simulasi demo atau disederhanakan menjadi profil lokal tanpa autentikasi.
- Field profil apa saja yang boleh diedit.
- Apakah pengguna perlu fitur ekspor/impor cadangan lokal (belum termasuk lingkup awal).
- Apakah ringkasan akuntabilitas kelompok akan dibagikan sebagai teks/berkas atau hanya ditampilkan pada perangkat.

## 13. Definisi Selesai (Definition of Done)

Sebuah task dinyatakan selesai jika:
1. Implementasi sesuai spec dan acceptance criteria.
2. Tidak mengubah ruang lingkup tanpa persetujuan.
3. Pengujian yang relevan berhasil.
4. Tidak ada error lint/typecheck yang diperkenalkan (jalankan perintah yang tersedia dan sesuai proyek).
5. Perubahan didokumentasikan bila memengaruhi cara penggunaan atau struktur proyek.
6. Pull Request menjelaskan perubahan, cara pengujian, dan menghubungkan Issue terkait.
7. Reviewer menyetujui PR sebelum merge.
