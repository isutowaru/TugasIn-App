# MOD-01 — Local Data Persistence — Tasks

**Status:** Historical draft — rencana SQLite di bawah telah digantikan oleh Firestore per akun.

> Implementasi aktif menyimpan tugas di `users/{uid}/tasks/{taskId}`. Lihat [`FIREBASE_SETUP.md`](../../../FIREBASE_SETUP.md) untuk setup database dan rules. Status task pada dokumen ini mencatat rencana SQLite sebelumnya dan tidak menggambarkan status implementasi aktif.

| Task ID | GitHub Issue title | Priority | Status |
|---|---|---|---|
| `MOD-01-TASK-01` | `[MOD-01][TASK-01] Evaluasi dan tetapkan solusi penyimpanan lokal` | P0 | Selesai (dokumentasi keputusan) |
| `MOD-01-TASK-02` | `[MOD-01][TASK-02] Implementasi service penyimpanan tugas lokal` | P0 | Ready |
| `MOD-01-TASK-03` | `[MOD-01][TASK-03] Integrasikan TaskContext dengan penyimpanan lokal` | P0 | Ready |
| `MOD-01-TASK-04` | `[MOD-01][TASK-04] Tambahkan validasi dan pemulihan data lokal` | P1 | Implementasi pemulihan aman selesai |

## Detail Task

### MOD-01-TASK-01 — Evaluasi dan tetapkan solusi penyimpanan lokal
- **Priority:** P0
- **Issue:** #1 — `[MOD-01][TASK-01] Evaluasi dan tetapkan solusi penyimpanan lokal`.
- **Spec:** `spec.md`
- **Status awal:** Ready
- **Status saat ini:** Selesai pada aspek evaluasi dan dokumentasi keputusan teknis.
- **Keputusan tim:** Gunakan SQLite melalui package `expo-sqlite`.
- **Permasalahan saat ini:** `TaskContext.jsx` menyimpan task dengan `useState` dan data awal dari `initialTasks`; perubahan hanya berada di memory dan hilang setelah aplikasi ditutup atau dimulai ulang.
- **Kebutuhan penyimpanan:** Data task harus persisten pada perangkat, mendukung CRUD, menangani loading/error, dan tetap konsisten setelah restart.
- **Alasan pemilihan:** SQLite menyediakan penyimpanan lokal terstruktur, mendukung schema/versioning, cocok untuk model task, dan tidak memerlukan backend/cloud.
- **Arsitektur yang disepakati:** Service/repository `taskStorage` menjadi lapisan database; `TaskContext` tetap mengelola state aplikasi dan memanggil service. Komponen UI tidak mengakses SQLite secara langsung.
- **Model task:** `id`, `title`, `description`, `category`, `deadline`, `priority`, dan `status`.
- **Inisialisasi:** Database dan tabel dibuat melalui alur terkontrol. Dummy data hanya digunakan sebagai seed saat inisialisasi pertama yang disepakati.
- **Aturan seed:** Penghapusan seluruh task tidak boleh menyebabkan dummy data dimasukkan kembali secara otomatis.
- **Kompatibilitas:** `expo-sqlite` harus diverifikasi dan dipasang dengan versi yang kompatibel dengan Expo SDK 58 pada tahap implementasi.
- **Acceptance criteria:**
  - [x] Permasalahan penyimpanan data saat ini dijelaskan dari source code.
  - [x] Kebutuhan penyimpanan lokal diturunkan dari PRD dan spec MOD-01.
  - [x] SQLite melalui `expo-sqlite` ditetapkan sebagai keputusan tim.
  - [x] Alasan pemilihan teknologi didokumentasikan.
  - [x] Arsitektur service/repository dan integrasi TaskContext dijelaskan.
  - [x] Struktur tabel mengikuti model task aplikasi.
  - [x] Inisialisasi, seed awal, dan larangan reseed setelah penghapusan seluruh task dijelaskan.
  - [x] Kebutuhan loading, error, CRUD, persistensi restart, dan pengujian dicatat.
  - [x] Batasan local-only tanpa backend/cloud dicatat.
  - [x] Kompatibilitas dengan Expo SDK 58 dijadikan syarat verifikasi implementasi.
- **Rencana pengujian TASK-01:** Periksa konsistensi `spec.md` dan `tasks.md`, pastikan keputusan SQLite tercatat, pastikan tidak ada perubahan kode/dependency, dan jalankan `git diff --check`.
- **Batasan:** TASK-01 hanya dokumentasi keputusan. Jangan mengimplementasikan database, menulis service SQLite, mengubah TaskContext/UI, atau menambah dependency.

### MOD-01-TASK-02 — Implementasi service penyimpanan tugas lokal
- **Priority:** P0
- **Issue:** Buat Issue dengan judul `[MOD-01][TASK-02] Implementasi service penyimpanan tugas lokal`.
- **Spec:** `spec.md`
- **Status awal:** Ready
- **Acceptance criteria:** gunakan kriteria penerimaan modul yang relevan; pecah menjadi checklist spesifik di Issue sebelum assign.

### MOD-01-TASK-03 — Integrasikan TaskContext dengan penyimpanan lokal
- **Priority:** P0
- **Issue:** Buat Issue dengan judul `[MOD-01][TASK-03] Integrasikan TaskContext dengan penyimpanan lokal`.
- **Spec:** `spec.md`
- **Status awal:** Ready
- **Acceptance criteria:** gunakan kriteria penerimaan modul yang relevan; pecah menjadi checklist spesifik di Issue sebelum assign.

### MOD-01-TASK-04 — Tambahkan validasi dan pemulihan data lokal
- **Priority:** P1
- **Issue:** #4 — `[MOD-01][TASK-04] Tambahkan validasi dan pemulihan data lokal`.
- **Spec:** `spec.md`
- **Status awal:** Ready
- **Status saat ini:** Implementasi pemulihan aman selesai pada service; pengujian runtime Android masih perlu diverifikasi.
- **Validasi data:** Row task yang dibaca diperiksa untuk ID, field wajib, deadline valid, kategori/prioritas/status yang didukung, serta tipe data.
- **Data tidak valid:** Row invalid dilewati dengan warning eksplisit; row valid tetap dipertahankan.
- **Schema mismatch:** Version lebih tinggi dari yang didukung atau struktur tabel yang kehilangan kolom menghasilkan `TaskStorageError` tanpa destructive reset dan tanpa menghapus database.
- **Pemulihan struktur:** Pemulihan otomatis struktur database belum diimplementasikan; struktur yang tidak cocok membutuhkan tindakan manual/upgrade terencana.
- **Schema version 0:** Version dinaikkan ke `1`; seed hanya dilakukan jika marker belum ada dan tabel kosong.
- **Aturan seed:** Marker persisten mencegah dummy data dimasukkan ulang setelah pengguna menghapus seluruh task.
- **Error:** Open, baca, tulis, dan recovery ditangani sebagai `TaskStorageError` tanpa crash.
- **Acceptance criteria:**
  - [x] Data kosong, row invalid, dan schema mismatch ditangani tanpa crash.
  - [x] Row valid dipertahankan ketika row lain invalid.
  - [x] Schema mismatch dan tabel tidak sesuai menghasilkan error terkontrol tanpa menghapus database.
  - [x] Dummy data tidak dimasukkan ulang setelah semua task dihapus.
  - [x] Kegagalan baca/tulis dikonversi menjadi error terkontrol.
  - [ ] Persistensi restart dan runtime Android belum diverifikasi pada aplikasi aktual.
- **Batasan:** Tidak melakukan destructive reset, tidak mengubah struktur database, dan tidak menghapus database utama.
