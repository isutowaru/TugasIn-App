# MOD-01 — Local Data Persistence — Specification

**Status:** Historical draft — keputusan lokal SQLite telah digantikan
**Referensi:** `PRD.md`  
**Modul:** `MOD-01`

> **Keputusan terbaru:** Atas persetujuan pengguna, penyimpanan tugas aplikasi kini memakai Firestore pada `users/{uid}/tasks/{taskId}` agar data terpisah per akun dan tersinkronisasi. Data tugas SQLite lama dihapus satu kali saat pembaruan pertama. Rincian setup aktif ada di [`FIREBASE_SETUP.md`](../../../FIREBASE_SETUP.md); bagian di bawah ini mencatat proposal penyimpanan lokal sebelumnya dan bukan spesifikasi implementasi aktif.

## 1. Tujuan
Menyimpan data tugas secara persisten pada perangkat agar perubahan tetap tersedia setelah aplikasi ditutup dan dibuka kembali.

## 2. Kondisi Awal
Modul ini disusun dari audit source code repository. Saat ini `TaskContext.jsx` menggunakan `useState` dan menginisialisasi `tasks` dari `initialTasks` pada `src/constants/dummyData.js`. Tambah, edit, dan hapus tugas hanya mengubah state di memory. Data tidak dibaca dari atau ditulis ke penyimpanan perangkat, sehingga perubahan hilang ketika aplikasi ditutup atau dimulai ulang.

Proyek menggunakan Expo SDK `~58.0.22`, React Native `0.88.1`, React `19.3.0`, dan Expo Router. `expo-sqlite` belum tersedia pada dependency proyek saat ini.

## 3. Ruang Lingkup
- Evaluasi solusi penyimpanan lokal yang kompatibel dengan Expo SDK proyek.
- Membuat service/repository untuk membaca dan menulis data tugas.
- Mengintegrasikan service dengan TaskContext.
- Menangani loading, error, data kosong, dan data yang tidak dapat dibaca.
- Menginisialisasi database secara terkontrol dan menghindari reseed dummy setelah pengguna menghapus seluruh task.

## 4. Keluaran
- Service penyimpanan lokal terpisah dari komponen UI.
- TaskContext menggunakan sumber data persisten.
- Status loading/error yang dapat ditampilkan UI.
- Catatan keputusan teknologi penyimpanan.

## 5. Keputusan Teknologi TASK-01

**Status keputusan:** Disetujui tim.

**Teknologi yang dipilih:** SQLite menggunakan package `expo-sqlite`.

### Alasan pemilihan
- SQLite adalah penyimpanan lokal persisten yang tersedia untuk aplikasi Expo/React Native.
- Struktur tabel dan query relasional sesuai dengan model task yang sudah digunakan aplikasi.
- Mendukung operasi Create, Read, Update, dan Delete secara terstruktur.
- Memungkinkan schema/versioning, validasi data, dan pemulihan error dengan lebih jelas daripada key-value storage sederhana.
- Tidak membutuhkan backend, cloud database, akun server, atau sinkronisasi daring.
- Package harus tetap kompatibel dengan Expo SDK proyek. Pada tahap implementasi, package dipasang melalui `npx expo install expo-sqlite` agar Expo memilih versi yang sesuai dengan SDK 58.

### Gambaran arsitektur penyimpanan
- Komponen UI tidak mengakses database secara langsung.
- `src/services/taskStorage.js` menjadi service/repository lokal yang bertanggung jawab membuka database, membuat tabel, membaca task, menambah task, memperbarui task, dan menghapus task.
- `TaskContext.jsx` tetap menjadi sumber state aplikasi dan memanggil service untuk load/persist.
- State Context mencakup `tasks`, `loading`, dan `error` sesuai kebutuhan integrasi berikutnya.
- Service mengembalikan data task yang sudah sesuai dengan model aplikasi, bukan memaksakan struktur baru ke komponen UI.

### Struktur tabel yang direncanakan
Tabel task mengikuti model yang sudah digunakan aplikasi:
- `id` sebagai primary key.
- `title`.
- `description`.
- `category`.
- `deadline`.
- `priority`.
- `status`.

Schema/version metadata disimpan secara terpisah agar migrasi dan pemulihan dapat dikendalikan pada task implementasi berikutnya.

### Inisialisasi dan seed
- Database dibuka dan tabel dibuat hanya melalui alur inisialisasi service yang terkontrol.
- Data dummy dari `initialTasks` hanya digunakan sebagai seed saat instalasi/inisialisasi pertama yang disepakati.
- Penghapusan seluruh task tidak boleh menyebabkan dummy data dimasukkan kembali secara otomatis.
- Tabel kosong setelah pengguna menghapus semua task harus tetap dianggap sebagai keadaan valid.
- Perilaku fallback, data rusak, dan schema tidak sesuai ditentukan pada TASK-04.

### Pemulihan dan validasi TASK-04
- Setiap row task yang dibaca divalidasi sebelum dikembalikan ke Context.
- Row dengan ID, field wajib, deadline tidak valid, kategori/prioritas/status tidak didukung, atau tipe data tidak sesuai dilewati dengan warning eksplisit.
- Row valid tetap dipertahankan dan dikembalikan ketika satu atau beberapa row lain tidak valid.
- Data task yang tidak valid dilewati saat membaca daftar; data valid tetap dipertahankan.
- Pembacaan task berdasarkan ID yang row-nya invalid menghasilkan `TaskStorageError`; database tidak dihapus atau ditulis ulang.
- Struktur tabel diperiksa melalui `PRAGMA table_info` sebelum seed atau operasi CRUD.
- Struktur tabel yang kehilangan kolom wajib menghasilkan `TaskStorageError` tanpa destructive reset.
- Schema version lebih tinggi dari versi yang didukung menghasilkan `TaskStorageError` tanpa mengubah database.
- Versi database tidak didukung atau struktur tabel tidak cocok menghasilkan kesalahan terkontrol dan tidak menghapus database.
- Pemulihan otomatis struktur database belum diimplementasikan; struktur yang tidak cocok membutuhkan tindakan manual/upgrade terencana.
- Schema version `0` dianggap schema lama/fresh; aplikasi menetapkan version `1`.
- Jika version `0` memiliki task valid dan marker belum ada, task valid dipertahankan dan marker dibuat tanpa reseed.
- Jika marker sudah ada, dummy data tidak pernah dimasukkan ulang, termasuk setelah semua task dihapus.
- Kegagalan open, baca, tulis, atau recovery dikonversi menjadi `TaskStorageError` dan ditangani oleh Context.

### Rencana integrasi dengan TaskContext
- Saat provider dimulai, TaskContext melakukan load task dari service.
- Selama load berlangsung, Context menyediakan state loading.
- Jika load gagal, Context menyediakan error dan tidak menyebabkan aplikasi crash.
- Operasi add, update, dan delete tetap menjaga API Context yang sudah digunakan komponen.
- Perubahan UI hanya dilakukan setelah operasi penyimpanan berhasil; kegagalan penyimpanan diinformasikan melalui error state.
- Integrasi rinci dilaksanakan pada TASK-03, bukan pada TASK-01.

### Kebutuhan pengujian
- Fresh install: dummy data masuk hanya pada seed awal.
- Restart aplikasi: task yang ditambah, diedit, dan dihapus tetap sesuai dengan data tersimpan.
- Menghapus seluruh task: aplikasi tidak melakukan reseed dummy.
- Simulasi kegagalan baca/tulis: aplikasi tetap aman dan menampilkan error state.
- Verifikasi kompatibilitas `expo-sqlite` dengan Expo SDK 58 sebelum dependency ditambahkan.
- Verifikasi alur utama yang memakai TaskContext: dashboard, daftar, kalender, kategori, detail, tambah, edit, dan hapus.
- Verifikasi row invalid dilewati tanpa menghapus row valid.
- Verifikasi schema version mismatch dan struktur tabel tidak sesuai menghasilkan error terkontrol tanpa destructive reset.
- Verifikasi database kosong dengan marker tidak melakukan reseed.

## 6. Kriteria Penerimaan Modul
- [ ] Setelah tugas ditambah, tugas tetap ada setelah aplikasi dimulai ulang.
- [ ] Perubahan edit dan hapus ikut tersimpan.
- [ ] Data awal dummy hanya digunakan sebagai seed/fallback yang disepakati, bukan selalu menimpa data pengguna.
- [ ] Kegagalan baca/tulis tidak menyebabkan aplikasi crash tanpa penanganan.
- [ ] Tidak ada backend atau sinkronisasi cloud.

### Kriteria Penerimaan TASK-01
- [x] Permasalahan penyimpanan data saat ini telah dijelaskan berdasarkan source code.
- [x] Kebutuhan penyimpanan lokal telah diturunkan dari PRD dan spesifikasi MOD-01.
- [x] SQLite menggunakan `expo-sqlite` telah ditetapkan sebagai keputusan tim.
- [x] Alasan pemilihan teknologi telah didokumentasikan.
- [x] Gambaran arsitektur service/repository dan integrasi TaskContext telah dijelaskan.
- [x] Struktur tabel mengikuti model task yang sudah digunakan aplikasi.
- [x] Inisialisasi, seed awal, dan larangan reseed setelah penghapusan seluruh task telah dijelaskan.
- [x] Kebutuhan loading, error, CRUD, persistensi restart, dan pengujian telah dicatat.
- [x] Batasan local-only tanpa backend/cloud telah dicatat.
- [x] Kompatibilitas package dengan Expo SDK 58 dijadikan syarat verifikasi pada tahap implementasi.

## 7. Batasan
- Tidak menambahkan backend, API, atau sinkronisasi cloud.
- Tidak memperluas fitur di luar PRD tanpa persetujuan tim.
- Implementasi harus kompatibel dengan versi Expo/React Native proyek.
- Perubahan harus mengikuti struktur Expo Router yang sudah digunakan.
- TASK-01 hanya mendokumentasikan keputusan; tidak mengimplementasikan database, service SQLite, atau perubahan TaskContext.
- Dependency `expo-sqlite` tidak ditambahkan pada TASK-01.
- Penghapusan seluruh task tidak boleh memicu reseed dummy secara otomatis.

## 8. Definition of Done
- Seluruh acceptance criteria task terkait terpenuhi.
- Pengujian relevan dilakukan dan hasilnya dicatat.
- Tidak ada regresi pada fitur terkait.
- Pull Request menjelaskan perubahan dan menghubungkan Issue.
- PR disetujui reviewer sebelum merge.
