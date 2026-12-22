# MOD-10 — Catatan Verifikasi

Dokumen ini mencatat hasil verifikasi matriks pengujian pada
[`plans/overdue-focus-lock-plan.md`](../../../../plans/overdue-focus-lock-plan.md)
bagian 5 dan kriteria penerimaan pada [`spec.md`](./spec.md) bagian 6.

## 1. Metode

Verifikasi dilakukan dalam dua lapis, karena blokir aplikasi lain tidak dapat
dijalankan pada Expo Go:

| Lapis | Cakupan | Status |
|---|---|---|
| Statis (telusur kode) | Seluruh 13 baris matriks dipetakan ke jalur kode konkret di JS dan Kotlin | Selesai |
| Lint | `npx eslint` pada setiap berkas yang diubah MOD-10 | Lulus, tanpa error |
| Perangkat (Android development build) | Verifikasi empiris overlay, watch list, dan izin Aksesibilitas | Perlu dijalankan manual |

Lint tidak dapat membuktikan perilaku `AccessibilityService`, karena layanan
tersebut berjalan di proses Android di luar bundel JavaScript. Baris yang
memerlukan bukti perangkat ditandai **Perlu perangkat** pada kolom Status.

## 2. Hasil Matriks Pengujian

| Skenario | Ekspektasi | Jalur kode yang diverifikasi | Status |
|---|---|---|---|
| Deadline hari ini, jam 23:00 | Belum terkunci | `getOverdueGroupTasks` memakai perbandingan leksikografis `task.deadline < todayKey`, sehingga deadline hari ini tidak terhitung terlambat ([`focusGuard.js:67`](../../../src/services/focusGuard.js:67)) | Sesuai |
| Deadline kemarin, status `In Progress` | Terkunci otomatis saat data diterima | `status !== 'Completed' && deadline < todayKey` → `overdueTasks` tidak kosong → `setOverdueWatchList` → `reconcile` menulis `locked_active` ([`FocusBlockerState.kt:211`](../../../modules/focus-blocker/android/src/main/java/expo/modules/focusblocker/FocusBlockerState.kt:211)) | Sesuai secara statis; **Perlu perangkat** untuk overlay |
| Deadline kemarin, status `To Do` | Terkunci, tombol `Mulai tugas` tersedia | Layar kunci merender tombol `Mulai tugas` hanya untuk status `To Do` dan memanggil `setAssignedGroupTaskStatus(..., 'In Progress')` ([`focus-locked.jsx:280`](../../../src/app/focus-locked.jsx:280)) | Sesuai |
| Status `Pending Review` | Tetap terkunci | `RELEASED_STATUS` hanya `'Completed'`, sehingga `Pending Review` tetap masuk `getOverdueGroupTasks`; layar kunci menampilkan teks "Menunggu persetujuan pembuat proyek" tanpa aksi pelepas ([`focusGuard.js:20`](../../../src/services/focusGuard.js:20)) | Sesuai |
| Owner menyetujui sampai `Completed` | Terkunci dilepas tanpa interaksi tambahan | Snapshot Firestore baru → `buildWatchList` mengeluarkan tugas `Completed` → bila daftar pantau kosong, `clearOverdueWatchList` dipanggil yang berujung pada `stopLocked` ([`FocusBlockerState.kt:174`](../../../modules/focus-blocker/android/src/main/java/expo/modules/focusblocker/FocusBlockerState.kt:174)) | Sesuai secara statis; **Perlu perangkat** |
| Owner mengembalikan ke `In Progress` | Terkunci kembali | Status tidak lagi `Completed` → kembali masuk `watchList` → `reconcile` menulis ulang `locked_active` | Sesuai secara statis; **Perlu perangkat** |
| Owner memperpanjang deadline ke depan | Terkunci dilepas | `buildWatchList` hanya memuat tugas dengan `deadline` lewat, sehingga deadline baru mengeluarkan tugas dari daftar pantau ([`focusGuard.js:90`](../../../src/services/focusGuard.js:90)) | Sesuai |
| Anggota dikeluarkan dari proyek | Terkunci dilepas | `subscribeToAssignedGroupTasks` menghapus langganan dan entri `tasksByGroupId` untuk grup yang hilang, termasuk `tasksFromCacheByGroupId` ([`groupService.js:219`](../../../src/services/groupService.js:219)) | Sesuai |
| Aplikasi dibuka setelah deadline, app tertutup semalaman | Kunci tetap terpasang lewat watch list native | Daftar pantau disimpan di `SharedPreferences` dan dievaluasi ulang oleh `scheduleReconcile` serta `TYPE_WINDOW_STATE_CHANGED` tanpa perlu JS berjalan ([`FocusBlockerAccessibilityService.kt:108`](../../../modules/focus-blocker/android/src/main/java/expo/modules/focusblocker/FocusBlockerAccessibilityService.kt:108)) | **Perlu perangkat** |
| Buka Instagram saat terkunci | Overlay muncul, hanya tombol kembali ke beranda | `onAccessibilityEvent` membandingkan `currentPackage` dengan `blockedPackages`; mode `locked` merender judul "Mode fokus terkunci" dan tombol "Buka TugasIn" ([`FocusBlockerAccessibilityService.kt:144`](../../../modules/focus-blocker/android/src/main/java/expo/modules/focusblocker/FocusBlockerAccessibilityService.kt:144)) | **Perlu perangkat** |
| Izin Accessibility dicabut | Overlay tidak muncul, aplikasi menampilkan peringatan | `hasAccessibilityPermission` mengembalikan `false` → `protection` menjadi `revoked` → kartu peringatan "Perlindungan aplikasi sedang tidak aktif" beserta tombol menuju Setelan ([`focus-locked.jsx:200`](../../../src/app/focus-locked.jsx:200)) | Sesuai secara statis; **Perlu perangkat** |
| Perangkat offline | Kunci tetap aktif, layar kunci menjelaskan perlunya koneksi | Lihat bagian 3.1; snapshot dari cache tidak lagi melepas kunci, dan layar kunci menjelaskan kebutuhan koneksi | Sesuai |
| Sesi manual berjalan saat kunci aktif | Kedua lapis tidak saling menghapus, overlay tetap muncul | `stopBlocking` hanya memanggil `stopTimer`, sedangkan `reconcile` dan `refreshExpiry` berhenti lebih awal saat `MODE_LOCKED`; `getSession` memprioritaskan `locked` di atas `timer` ([`FocusBlockerState.kt:85`](../../../modules/focus-blocker/android/src/main/java/expo/modules/focusblocker/FocusBlockerState.kt:85)) | Sesuai secara statis; **Perlu perangkat** |

## 3. Temuan dan Perbaikan Selama Verifikasi

Verifikasi statis menemukan dua celah nyata pada skenario offline. Keduanya
sudah diperbaiki, bukan sekadar dicatat.

### 3.1 Kegagalan muat data tidak boleh melepas kunci

**Masalah.** `enforceFocusLock` memanggil `clearOverdueWatchList()` setiap kali
daftar pantau hasil hitungan JavaScript kosong. Daftar itu kosong bukan hanya
ketika semua tugas sudah disetujui, tetapi juga ketika data kelompok gagal
dimuat. Firestore pada React Native memakai cache di memori tanpa persistensi,
sehingga perangkat offline dapat menerima snapshot kosong **tanpa** error.
Akibatnya kunci bisa terlepas justru saat perangkat tidak punya jaringan.

**Perbaikan.**

1. `metadata.fromCache` diteruskan dari `subscribeToUserGroups` dan
   `subscribeToGroupTasks` melalui `subscribeToAssignedGroupTasks` sebagai
   argumen ketiga ([`groupService.js:207`](../../../src/services/groupService.js:207)).
   Nilai awal `true` sehingga data yang belum pernah diterima dianggap tidak
   tepercaya, dan grup yang gagal dimuat tetap ditandai `true`.
2. `TaskContext` menyimpan penanda tersebut dan mengeksposnya sebagai
   `groupTaskFromCache` ([`TaskContext.jsx:49`](../../../src/context/TaskContext.jsx:49)).
3. `enforceFocusLock` menerima `dataFromCache`; selama bernilai `true` ia tidak
   menulis maupun membersihkan daftar pantau native, dan kunci yang tersimpan
   tetap dipertahankan lewat `staleLocked`
   ([`focusGuard.js:226`](../../../src/services/focusGuard.js:226)).
4. `FocusGuardContext` tidak mengosongkan `overdueTasks` bila hasil evaluasi
   berasal dari cache, dan memulihkan kunci tersimpan saat aplikasi dibuka ulang
   tanpa jaringan ([`FocusGuardContext.jsx:117`](../../../src/context/FocusGuardContext.jsx:117)).
5. Bila data kelompok gagal dimuat dan daftar kosong, konteks berhenti lebih awal
   agar lapisan native tidak dibersihkan ([`FocusGuardContext.jsx:143`](../../../src/context/FocusGuardContext.jsx:143)).

Rekonsiliasi terjadwal di sisi native tetap berjalan sendiri, sehingga kunci
tidak menjadi permanen hanya karena JS menahan pembaruan.

### 3.2 Layar kunci tidak menjelaskan kebutuhan koneksi

**Masalah.** Matriks menuntut layar kunci menjelaskan perlunya koneksi untuk
pelepasan, tetapi tidak ada teks yang menyebut koneksi, offline, atau internet.

**Perbaikan.** Ditambahkan penjelasan pada kartu "Cara membuka kunci"
([`focus-locked.jsx:229`](../../../src/app/focus-locked.jsx:229)), dan daftar
tugas kosong akibat cache kini dibedakan dari daftar kosong yang benar-benar
tidak ada tugas terlambat, lengkap dengan ikon `cloud-offline-outline`
([`focus-locked.jsx:242`](../../../src/app/focus-locked.jsx:242)).

## 4. Kriteria Penerimaan

| Kriteria | Bukti | Status |
|---|---|---|
| Tugas lewat deadline dan bukan `Completed` memicu kunci tanpa aksi pengguna | Efek penegakan berjalan otomatis saat `groupTasks` berubah | Terpenuhi |
| Pemblokiran berlaku saat TugasIn tidak dibuka | Daftar pantau dievaluasi oleh layanan Aksesibilitas dan `scheduleReconcile` | Terpenuhi; **Perlu perangkat** |
| `Pending Review` tidak melepas kunci | `RELEASED_STATUS = 'Completed'` | Terpenuhi |
| Kunci lepas hanya lewat persetujuan pembuat atau hilangnya keterlambatan | Satu-satunya jalur pelepasan adalah data server berubah | Terpenuhi |
| Penerima tugas tidak punya jalur UI maupun data untuk melepas kunci | Layar kunci hanya memuat aksi status tugas; `stopBlocking` hanya menghentikan timer | Terpenuhi |
| Sesi manual dan kunci paksa dapat aktif bersamaan | `stopTimer` terpisah dari `stopLocked`; prioritas mode `locked` | Terpenuhi; **Perlu perangkat** |
| Layar kunci menampilkan judul, deadline, status, dan langkah penyelesaian | Kartu tugas pada `focus-locked.jsx` | Terpenuhi |
| Layar kunci menyediakan aksi memulai dan mengajukan pemeriksaan | `Mulai tugas` dan `Kirim pengajuan` | Terpenuhi |
| Kunci yang dipulihkan menghasilkan tampilan sama | Efek pemulihan `getLockState` | Terpenuhi |
| Kegagalan baca/tulis status lokal tidak membuat crash | Semua jalur penyimpanan memakai `catch` | Terpenuhi |
| Izin Aksesibilitas dicabut menghasilkan peringatan | Kartu `protection` | Terpenuhi |
| Tugas pribadi tidak memicu kunci | Hanya `groupTasks` yang dibaca | Terpenuhi |

## 5. Langkah Verifikasi Perangkat yang Tersisa

Dijalankan pada Android development build (`npx expo run:android` atau
`eas build --profile development`), karena Expo Go tidak memuat modul native
`TugasInFocusBlocker`.

1. Aktifkan layanan Aksesibilitas TugasIn, lalu buat tugas kelompok dengan
   deadline kemarin berstatus `In Progress`. Pastikan overlay muncul saat
   Instagram dibuka.
2. Tutup paksa aplikasi, ubah tanggal perangkat melewati tengah malam, lalu buka
   Instagram tanpa membuka TugasIn. Overlay harus tetap muncul.
3. Setujui tugas dari akun pembuat sampai `Completed`. Overlay harus hilang tanpa
   interaksi tambahan pada perangkat anggota.
4. Cabut izin Aksesibilitas, lalu buka layar kunci. Peringatan perlindungan tidak
   aktif harus tampil dan overlay tidak muncul.
5. Aktifkan mode pesawat pada perangkat anggota, lalu buka ulang aplikasi. Kunci
   harus tetap tampil beserta penjelasan kebutuhan koneksi.