# MOD-10 — Overdue Deadline Focus Lock — Tasks

**Modul:** `MOD-10`
**Referensi:** `spec.md`
**Status:** Disetujui

## Ringkasan

MOD-10 mengaktifkan pemblokiran aplikasi secara otomatis ketika anggota proyek kelompok melewati deadline tugas yang belum selesai, dan hanya melepasnya setelah pembuat proyek menyetujui tugas. Penegakan berlapis: lapisan JavaScript untuk evaluasi data Firestore, lapisan native untuk menjaga blokir saat aplikasi tidak dibuka.

## Detail Task

### MOD-10-TASK-01 — Tetapkan kontrak data dan konstanta bersama
- **Priority:** P0
- **Issue:** `[MOD-10][TASK-01] Tetapkan kontrak data dan konstanta bersama`
- **Status awal:** Ready
- **Acceptance criteria:** daftar aplikasi preset dan kunci penyimpanan preferensi didefinisikan pada satu modul bersama; bentuk data daftar pantau tugas disepakati sebelum implementasi native.

### MOD-10-TASK-02 — Tambahkan lapis kunci paksa pada penyimpanan native
- **Priority:** P0
- **Issue:** `[MOD-10][TASK-02] Tambahkan lapis kunci paksa pada penyimpanan native`
- **Status awal:** Ready
- **Acceptance criteria:** sesi timer manual dan kunci paksa tersimpan terpisah; kunci paksa tidak memiliki waktu kedaluwarsa; gabungan sesi mengembalikan mode dan alasan.

### MOD-10-TASK-03 — Sediakan API native untuk kunci paksa dan daftar pantau
- **Priority:** P0
- **Issue:** `[MOD-10][TASK-03] Sediakan API native untuk kunci paksa dan daftar pantau`
- **Status awal:** Ready
- **Acceptance criteria:** fungsi memulai kunci, menghentikan kunci, dan menetapkan daftar pantau tersedia; daftar pantau bertahan setelah proses aplikasi dimatikan.

### MOD-10-TASK-04 — Tegakkan kunci dari daftar pantau pada Accessibility Service
- **Priority:** P0
- **Issue:** `[MOD-10][TASK-04] Tegakkan kunci dari daftar pantau pada Accessibility Service`
- **Status awal:** Ready
- **Acceptance criteria:** overlay muncul untuk aplikasi terblokir meski aplikasi TugasIn tidak dibuka; kunci paksa tidak berhenti sendiri; overlay menampilkan alasan tugas.

### MOD-10-TASK-05 — Implementasikan deteksi tugas terlambat dan rekonsiliasi kunci
- **Priority:** P0
- **Issue:** `[MOD-10][TASK-05] Implementasikan deteksi tugas terlambat dan rekonsiliasi kunci`
- **Status awal:** Ready
- **Acceptance criteria:** deteksi memakai tanggal lokal; status `Pending Review` tidak melepas kunci; transisi kunci idempoten dan menangani kegagalan penyimpanan.

### MOD-10-TASK-06 — Integrasikan penegakan kunci ke konteks aplikasi
- **Priority:** P0
- **Issue:** `[MOD-10][TASK-06] Integrasikan penegakan kunci ke konteks aplikasi`
- **Status awal:** Ready
- **Acceptance criteria:** kunci dievaluasi ulang setiap data tugas kelompok berubah; status kunci dan daftar tugas terlambat tersedia bagi layar lain.

### MOD-10-TASK-07 — Sediakan layar kunci dengan langkah penyelesaian
- **Priority:** P0
- **Issue:** `[MOD-10][TASK-07] Sediakan layar kunci dengan langkah penyelesaian`
- **Status awal:** Ready
- **Acceptance criteria:** layar menampilkan tugas penyebab blokir dan statusnya; aksi memulai tugas dan mengajukan pemeriksaan sesuai status; tidak menyediakan tombol melepas kunci.

### MOD-10-TASK-08 — Tampilkan status terkunci pada Fokus Mode dan dashboard
- **Priority:** P1
- **Issue:** `[MOD-10][TASK-08] Tampilkan status terkunci pada Fokus Mode dan dashboard`
- **Status awal:** Ready
- **Acceptance criteria:** Fokus Mode menjelaskan perbedaan kunci paksa dan sesi manual; dashboard menampilkan banner peringatan dengan tautan ke layar kunci.

### MOD-10-TASK-09 — Dokumentasikan perilaku dan batasan penegakan
- **Priority:** P1
- **Issue:** `[MOD-10][TASK-09] Dokumentasikan perilaku dan batasan penegakan`
- **Status awal:** Ready
- **Acceptance criteria:** dokumentasi menjelaskan pemicu kunci, cara pelepasan, kebutuhan development build Android, izin Aksesibilitas, dan keterbatasan yang tidak dapat dicegah.