# TugasInn — Product Backlog

- **Status backlog:** Draft awal; seluruh item berstatus `Ready` setelah spec terkait disetujui.
- **Sumber:** `PRD.md` dan audit source code repository.
- **Format ID:** `MOD-XX-TASK-YY`.
- **Aturan:** Satu task menjadi satu GitHub Issue. Jangan memulai implementasi sebelum spec modul disetujui.
- **Jumlah task resmi:** 40 (27 task lama + 4 task MOD-09 + 9 task MOD-10).

## Prioritas

- **P0 — Must:** diperlukan agar alur inti dan data lokal dapat diandalkan.
- **P1 — Should:** penyempurnaan penting setelah fondasi stabil.
- **P2 — Could:** peningkatan tambahan jika waktu memungkinkan.

## Ringkasan Modul

| Modul | Nama | Fokus | Prioritas |
|---|---|---|---|
| MOD-01 | Local Data Persistence | Persistensi tugas dan profil lokal | P0 |
| MOD-02 | Task Management | CRUD, validasi, status tugas | P0 |
| MOD-03 | Search, Filter & Categories | Pencarian, filter, konsistensi kategori/prioritas | P1 |
| MOD-04 | Calendar & Deadline | Kalender dan tugas berdasarkan tanggal | P1 |
| MOD-05 | Dashboard & Progress | Statistik dan tugas mendatang | P1 |
| MOD-06 | Profile & Offline Auth Experience | Profil, pengaturan, kejelasan alur demo | P1 |
| MOD-07 | UI/UX Consistency | Konsistensi tampilan dan aksesibilitas dasar | P1 |
| MOD-08 | Testing & Documentation | QA, regresi, dokumentasi | P0 |
| MOD-09 | Focus Mode & Group Accountability | Sesi fokus lokal dan akuntabilitas kelompok manual/local-first | P1 |
| MOD-10 | Overdue Deadline Focus Lock | Kunci fokus otomatis saat deadline tugas kelompok terlewat | P1 |

## Daftar Task

Semua Issue di bawah dibuat setelah spec modul disetujui. Gunakan judul Issue yang tercantum agar mudah dilacak.

### MOD-01 — Local Data Persistence

| Task ID | Judul GitHub Issue | Prioritas | Acceptance Criteria ringkas |
|---|---|---|---|
| MOD-01-TASK-01 | `[MOD-01][TASK-01] Evaluasi dan tetapkan solusi penyimpanan lokal` | P0 | Pilihan library/pendekatan disetujui; kompatibel dengan Expo SDK proyek; keputusan dicatat. |
| MOD-01-TASK-02 | `[MOD-01][TASK-02] Implementasi service penyimpanan tugas lokal` | P0 | Service memiliki operasi baca/tulis yang terpisah dari UI; error ditangani. |
| MOD-01-TASK-03 | `[MOD-01][TASK-03] Integrasikan TaskContext dengan penyimpanan lokal` | P0 | Data dimuat saat aplikasi mulai; perubahan CRUD tersimpan; loading/error ditangani. |
| MOD-01-TASK-04 | `[MOD-01][TASK-04] Tambahkan validasi dan pemulihan data lokal` | P1 | Data kosong/rusak/versi tidak sesuai ditangani tanpa crash; perilaku fallback terdokumentasi. |

### MOD-02 — Task Management

| Task ID | Judul GitHub Issue | Prioritas | Acceptance Criteria ringkas |
|---|---|---|---|
| MOD-02-TASK-01 | `[MOD-02][TASK-01] Sempurnakan validasi form tugas` | P0 | Judul wajib; tanggal kalender valid; pesan error jelas; data tidak valid tidak disimpan. |
| MOD-02-TASK-02 | `[MOD-02][TASK-02] Pastikan alur tambah dan detail tugas konsisten` | P0 | Tugas baru muncul di daftar/dashboard/kalender sesuai data; detail menampilkan field yang benar. |
| MOD-02-TASK-03 | `[MOD-02][TASK-03] Sempurnakan edit dan hapus tugas` | P0 | Edit memperbarui data yang tepat; hapus memerlukan konfirmasi; daftar diperbarui. |
| MOD-02-TASK-04 | `[MOD-02][TASK-04] Tambahkan aksi perubahan status tugas` | P1 | Status dapat diperbarui dengan alur yang jelas; statistik ikut diperbarui. |

### MOD-03 — Search, Filter & Categories

| Task ID | Judul GitHub Issue | Prioritas | Acceptance Criteria ringkas |
|---|---|---|---|
| MOD-03-TASK-01 | `[MOD-03][TASK-01] Sempurnakan pencarian tugas` | P1 | Pencarian judul tidak sensitif huruf besar/kecil; hasil kosong memiliki empty state. |
| MOD-03-TASK-02 | `[MOD-03][TASK-02] Sempurnakan kombinasi filter status dan kategori` | P1 | Filter status dan kategori dapat digunakan bersamaan; reset filter bekerja. |
| MOD-03-TASK-03 | `[MOD-03][TASK-03] Konsistensikan kategori dan prioritas di seluruh layar` | P1 | Nilai kategori/prioritas sama di form, kartu, detail, filter, dan ringkasan. |

### MOD-04 — Calendar & Deadline

| Task ID | Judul GitHub Issue | Prioritas | Acceptance Criteria ringkas |
|---|---|---|---|
| MOD-04-TASK-01 | `[MOD-04][TASK-01] Validasi perhitungan tanggal dan perpindahan bulan kalender` | P1 | Perpindahan bulan, jumlah hari, dan pemilihan tanggal benar termasuk pergantian tahun. |
| MOD-04-TASK-02 | `[MOD-04][TASK-02] Tampilkan indikator deadline dan daftar tugas tanggal terpilih` | P1 | Tanggal bertugas diberi indikator; daftar sesuai deadline; empty state tersedia. |
| MOD-04-TASK-03 | `[MOD-04][TASK-03] Sempurnakan input deadline pada form tugas` | P1 | Input tanggal mudah digunakan dan tervalidasi; format konsisten di seluruh aplikasi. |

### MOD-05 — Dashboard & Progress

| Task ID | Judul GitHub Issue | Prioritas | Acceptance Criteria ringkas |
|---|---|---|---|
| MOD-05-TASK-01 | `[MOD-05][TASK-01] Validasi perhitungan statistik dashboard` | P1 | Total, selesai, belum selesai, dan persentase sesuai data aktual; kondisi nol ditangani. |
| MOD-05-TASK-02 | `[MOD-05][TASK-02] Sempurnakan daftar tugas mendatang` | P1 | Hanya tugas belum selesai ditampilkan; urutan deadline benar; jumlah item sesuai ketentuan. |
| MOD-05-TASK-03 | `[MOD-05][TASK-03] Tambahkan state loading, kosong, dan error dashboard` | P2 | Dashboard memberikan feedback yang sesuai saat data belum tersedia/gagal dimuat. |

### MOD-06 — Profile & Offline Auth Experience

| Task ID | Judul GitHub Issue | Prioritas | Acceptance Criteria ringkas |
|---|---|---|---|
| MOD-06-TASK-01 | `[MOD-06][TASK-01] Tetapkan perilaku autentikasi untuk aplikasi offline` | P0 | Tim menyetujui apakah auth berupa demo atau profil lokal; UI tidak mengklaim autentikasi server. |
| MOD-06-TASK-02 | `[MOD-06][TASK-02] Sempurnakan sumber dan tampilan data profil lokal` | P1 | Nama/email yang ditampilkan berasal dari state/profil yang konsisten; tidak memakai data demo tersembunyi. |
| MOD-06-TASK-03 | `[MOD-06][TASK-03] Implementasikan atau hilangkan aksi placeholder profil dan pengaturan` | P1 | Setiap aksi berfungsi sesuai spec atau tidak ditampilkan; tidak ada alert placeholder yang menyamar sebagai fitur selesai. |
| MOD-06-TASK-04 | `[MOD-06][TASK-04] Perjelas pesan login, register, dan lupa password demo` | P1 | Pesan menjelaskan batasan offline; tidak mengklaim akun dibuat di server atau email reset dikirim. |

### MOD-07 — UI/UX Consistency

| Task ID | Judul GitHub Issue | Prioritas | Acceptance Criteria ringkas |
|---|---|---|---|
| MOD-07-TASK-01 | `[MOD-07][TASK-01] Dokumentasikan brand guide TugasInn dari UI saat ini` | P1 | Warna, tipografi, spacing, komponen, dan aturan penggunaan didokumentasikan berdasarkan desain aktual. |
| MOD-07-TASK-02 | `[MOD-07][TASK-02] Konsistensikan komponen dan feedback interaksi` | P1 | Tombol, field, chip, card, empty state, dan alert memiliki perilaku/tampilan konsisten. |
| MOD-07-TASK-03 | `[MOD-07][TASK-03] Periksa aksesibilitas dasar dan responsivitas layar` | P2 | Elemen interaktif memiliki label yang sesuai; layout tetap terbaca pada ukuran layar yang didukung. |

### MOD-08 — Testing & Documentation

| Task ID | Judul GitHub Issue | Prioritas | Acceptance Criteria ringkas |
|---|---|---|---|
| MOD-08-TASK-01 | `[MOD-08][TASK-01] Susun skenario pengujian fungsional aplikasi` | P0 | Skenario untuk CRUD, persistensi, filter, kalender, dashboard, profil, dan validasi tersedia. |
| MOD-08-TASK-02 | `[MOD-08][TASK-02] Lakukan pengujian regresi alur utama` | P0 | Hasil uji dicatat; bug kritis diperbaiki atau dibuat Issue terpisah. |
| MOD-08-TASK-03 | `[MOD-08][TASK-03] Perbarui README dan panduan penggunaan TugasInn` | P1 | Instalasi, menjalankan aplikasi, fitur, batasan offline, dan cara kontribusi didokumentasikan. |

### MOD-09 — Focus Mode & Group Accountability

| Task ID | Judul GitHub Issue | Prioritas | Acceptance Criteria ringkas |
|---|---|---|---|
| MOD-09-TASK-01 | `[MOD-09][TASK-01] Tetapkan perilaku Focus Mode dan akuntabilitas kelompok lokal` | P0 | Batasan local-first disepakati; alur fokus dan akuntabilitas manual dijelaskan; fitur server/real-time ditolak. |
| MOD-09-TASK-02 | `[MOD-09][TASK-02] Implementasikan sesi Focus Mode untuk tugas terpilih` | P0 | Pengguna memilih tugas; sesi dapat dimulai, dijeda, dilanjutkan, dan diselesaikan; waktu tampil konsisten. |
| MOD-09-TASK-03 | `[MOD-09][TASK-03] Simpan riwayat dan ringkasan sesi fokus lokal` | P1 | Sesi selesai disimpan lokal; riwayat dapat dibaca; kegagalan penyimpanan ditangani tanpa crash. |
| MOD-09-TASK-04 | `[MOD-09][TASK-04] Tambahkan ringkasan akuntabilitas kelompok lokal` | P1 | Nama kelompok dan anggota dapat dikelola lokal; status disunting manual; ringkasan tidak mengklaim sinkronisasi. |

### MOD-10 — Overdue Deadline Focus Lock

| Task ID | Judul GitHub Issue | Prioritas | Acceptance Criteria ringkas |
|---|---|---|---|
| MOD-10-TASK-01 | `[MOD-10][TASK-01] Tetapkan kontrak data dan konstanta bersama` | P0 | Preset aplikasi dan kunci preferensi didefinisikan pada satu modul; bentuk data daftar pantau disepakati. |
| MOD-10-TASK-02 | `[MOD-10][TASK-02] Tambahkan lapis kunci paksa pada penyimpanan native` | P0 | Timer manual dan kunci paksa tersimpan terpisah; kunci paksa tidak kedaluwarsa; sesi gabungan mengembalikan mode. |
| MOD-10-TASK-03 | `[MOD-10][TASK-03] Sediakan API native untuk kunci paksa dan daftar pantau` | P0 | Fungsi mulai/hentikan kunci dan set daftar pantau tersedia; daftar pantau bertahan setelah proses dimatikan. |
| MOD-10-TASK-04 | `[MOD-10][TASK-04] Tegakkan kunci dari daftar pantau pada Accessibility Service` | P0 | Overlay muncul walau aplikasi TugasIn tidak dibuka; kunci paksa tidak berhenti sendiri; overlay menampilkan alasan tugas. |
| MOD-10-TASK-05 | `[MOD-10][TASK-05] Implementasikan deteksi tugas terlambat dan rekonsiliasi kunci` | P0 | Deteksi memakai tanggal lokal; `Pending Review` tidak melepas kunci; transisi kunci idempoten. |
| MOD-10-TASK-06 | `[MOD-10][TASK-06] Integrasikan penegakan kunci ke konteks aplikasi` | P0 | Kunci dievaluasi ulang setiap data berubah; status kunci tersedia bagi layar lain. |
| MOD-10-TASK-07 | `[MOD-10][TASK-07] Sediakan layar kunci dengan langkah penyelesaian` | P0 | Layar menampilkan tugas penyebab blokir; aksi sesuai status; tanpa tombol melepas kunci. |
| MOD-10-TASK-08 | `[MOD-10][TASK-08] Tampilkan status terkunci pada Fokus Mode dan dashboard` | P1 | Fokus Mode menjelaskan perbedaan kunci paksa dan sesi manual; dashboard menampilkan banner peringatan. |
| MOD-10-TASK-09 | `[MOD-10][TASK-09] Dokumentasikan perilaku dan batasan penegakan` | P1 | Pemicu, pelepasan, kebutuhan development build, izin Aksesibilitas, dan keterbatasan dijelaskan. |

## Urutan Implementasi yang Disarankan

1. Persetujuan PRD dan seluruh spec yang akan dikerjakan.
2. MOD-01: fondasi penyimpanan lokal.
3. MOD-02: memastikan operasi tugas bekerja di atas penyimpanan persisten.
4. MOD-03 dan MOD-04: pencarian, filter, kategori, kalender.
5. MOD-05: dashboard dan progres.
6. MOD-06 dan MOD-07: profil, alur offline, UI/UX.
7. MOD-08: pengujian regresi dan dokumentasi final.
8. MOD-09: tetapkan batasan, lalu implementasikan Focus Mode dan akuntabilitas lokal.
9. MOD-10: kunci fokus otomatis akibat deadline kelompok terlewat.

## Catatan Pembuatan GitHub Issues

- Buat satu Issue untuk setiap baris Task ID.
- Tambahkan label modul, tipe pekerjaan, dan prioritas.
- Cantumkan link ke `spec.md` modul terkait.
- Tambahkan acceptance criteria lengkap dari spec, bukan hanya ringkasan tabel ini.
- Masukkan Issue ke GitHub Project dengan status awal `Ready`.
- Assign satu penanggung jawab manusia untuk satu modul; AI Agent mengerjakan task sesuai arahan penanggung jawab.
- Hubungkan PR ke Issue dengan kata kunci seperti `Closes # nomor-issue`.
