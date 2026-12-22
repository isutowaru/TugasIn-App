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
| Owner memperpanjang deadline ke depan | Terkunci dilepas | Daftar pantau memang memuat semua tugas belum selesai agar kunci bisa aktif sendiri saat tengah malam, tetapi `reconcile` hanya mengunci bila ada tugas dengan `deadline` sudah lewat; deadline baru tidak lagi memenuhi syarat itu sehingga `locked_active` tidak ditulis dan `stopLocked` dipanggil ([`focusGuard.js:90`](../../../src/services/focusGuard.js:90), [`FocusBlockerState.kt:211`](../../../modules/focus-blocker/android/src/main/java/expo/modules/focusblocker/FocusBlockerState.kt:211)) | Sesuai |
| Anggota dikeluarkan dari proyek | Terkunci dilepas | `subscribeToAssignedGroupTasks` menghapus langganan dan entri `tasksByGroupId` untuk grup yang hilang, termasuk `tasksFromCacheByGroupId` ([`groupService.js:219`](../../../src/services/groupService.js:219)) | Sesuai |
| Aplikasi dibuka setelah deadline, app tertutup semalaman | Kunci tetap terpasang lewat watch list native | Daftar pantau disimpan di `SharedPreferences` dan dievaluasi ulang oleh `scheduleReconcile` serta `TYPE_WINDOW_STATE_CHANGED` tanpa perlu JS berjalan; lihat bagian 3.3 ([`FocusBlockerAccessibilityService.kt:86`](../../../modules/focus-blocker/android/src/main/java/expo/modules/focusblocker/FocusBlockerAccessibilityService.kt:86)) | **Perlu perangkat** |
| Buka Instagram saat terkunci | Overlay muncul, hanya tombol kembali ke beranda | `onAccessibilityEvent` menyimpan `foregroundPackage` lalu memanggil `syncOverlay`, yang membandingkannya dengan `session["packages"]`; mode `locked` merender judul "Mode fokus terkunci" dan tombol "Buka TugasIn" ([`FocusBlockerAccessibilityService.kt:106`](../../../modules/focus-blocker/android/src/main/java/expo/modules/focusblocker/FocusBlockerAccessibilityService.kt:106)) | **Perlu perangkat** |
| Izin Accessibility dicabut | Overlay tidak muncul, aplikasi menampilkan peringatan | `hasAccessibilityPermission` mengembalikan `false` → `protection` menjadi `revoked` → kartu peringatan "Perlindungan aplikasi sedang tidak aktif" beserta tombol menuju Setelan ([`focus-locked.jsx:200`](../../../src/app/focus-locked.jsx:200)) | Sesuai secara statis; **Perlu perangkat** |
| Perangkat offline | Kunci tetap aktif, layar kunci menjelaskan perlunya koneksi | Lihat bagian 3.1; snapshot dari cache tidak lagi melepas kunci, dan layar kunci menjelaskan kebutuhan koneksi | Sesuai |
| Sesi manual berjalan saat kunci aktif | Kedua lapis tidak saling menghapus, overlay tetap muncul | `stopBlocking` hanya memanggil `stopTimer`, sedangkan `reconcile` dan `refreshExpiry` berhenti lebih awal saat `MODE_LOCKED`; `getSession` memprioritaskan `locked` di atas `timer` ([`FocusBlockerState.kt:85`](../../../modules/focus-blocker/android/src/main/java/expo/modules/focusblocker/FocusBlockerState.kt:85)) | Sesuai secara statis; **Perlu perangkat** |

## 3. Temuan dan Perbaikan Selama Verifikasi

Verifikasi statis menemukan empat celah nyata: dua pada skenario offline
(bagian 3.1 dan 3.2) serta dua pada penegakan kunci (bagian 3.3 dan 3.4).
Keduanya sudah diperbaiki, bukan sekadar dicatat.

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

### 3.3 Kunci yang baru aktif tidak menutup aplikasi yang sudah terbuka

**Masalah.** Kunci hanya diperiksa ketika ada perpindahan jendela
(`TYPE_WINDOW_STATE_CHANGED`). Bila pengguna sudah berada di Instagram ketika
kunci aktif — misalnya tengah malam lewat, snapshot Firestore baru tiba, atau
pembuat proyek mengembalikan tugas ke `In Progress` — tidak ada perpindahan
jendela yang memicu pemeriksaan. Overlay baru muncul setelah pengguna berpindah
aplikasi, sehingga ada jendela waktu ketika aplikasi terlarang tetap dapat
dipakai meski kunci sudah tercatat aktif.

**Perbaikan.**

1. Layanan menyimpan paket yang sedang berada di depan sebagai
   `foregroundPackage` pada setiap perpindahan jendela
   ([`FocusBlockerAccessibilityService.kt:62`](../../../modules/focus-blocker/android/src/main/java/expo/modules/focusblocker/FocusBlockerAccessibilityService.kt:62)).
2. Penyelarasan overlay dipindahkan ke satu fungsi `syncOverlay()` yang membaca
   sesi terkini, membandingkan `packages` dengan `foregroundPackage`, lalu
   memanggil `showOverlay` atau `hideOverlay`
   ([`FocusBlockerAccessibilityService.kt:106`](../../../modules/focus-blocker/android/src/main/java/expo/modules/focusblocker/FocusBlockerAccessibilityService.kt:106)).
3. `syncOverlay()` kini dipanggil dari dua tempat: perpindahan jendela dan
   `refreshState()`, sehingga setiap penulisan `SharedPreferences` dari sisi
   JavaScript — termasuk `setOverdueWatchList` dan `reconcile` — langsung
   menutup aplikasi yang sedang terbuka
   ([`FocusBlockerAccessibilityService.kt:86`](../../../modules/focus-blocker/android/src/main/java/expo/modules/focusblocker/FocusBlockerAccessibilityService.kt:86)).
   Sebelumnya `refreshState()` hanya menyegarkan overlay bila `overlay != null`.

### 3.4 Tidak ada pemaksaan rute ke layar kunci

**Masalah.** Spesifikasi menuntut anggota yang terkunci langsung melihat layar
kunci. Implementasi lama hanya menampilkan spanduk di beranda. Anggota yang
membuka aplikasi lalu menekan tab lain tetap dapat memakai aplikasi seperti
biasa, dan tidak pernah diarahkan ke daftar tugas yang harus diselesaikan.

**Perbaikan.** Ditambahkan `FocusLockGate` di akar layout yang memantau
`locked` dan `ready` dari `useFocusGuard`, lalu memanggil
`router.replace('/focus-locked')` bila rute aktif tidak termasuk daftar putih
([`_layout.jsx:20`](../../../src/app/_layout.jsx:20)). Daftar putih sengaja
memuat `focus-locked`, `focus`, `group`, dan tab `groups` agar pembuat proyek —
yang juga dapat terkena kunci pada tugasnya sendiri — tetap dapat membuka
proyek dan menyetujui tugas, satu-satunya jalur pelepasan kunci
([`_layout.jsx:17`](../../../src/app/_layout.jsx:17)).

### 3.5 Kunci tidak pernah lepas setelah tugas disetujui

**Masalah.** Saat pembuat proyek menyetujui tugas kelompok sehingga statusnya
menjadi `Completed`, anggota tetap tertahan di layar kunci: daftar tugasnya
sudah kosong, layar tidak berpindah ke beranda, dan aplikasi lain masih
terblokir. Tiga cacat yang saling menumpuk menjadi penyebabnya.

1. `enforceFocusLock` menggabungkan `staleLocked` dan `nativeLocked` tanpa syarat
   (`locked = shouldBeLocked || staleLocked || nativeLocked`). Nilai `locked`
   lama yang tersimpan di AsyncStorage dan sisa `locked_active` di
   `SharedPreferences` karena itu dapat menahan kunci selamanya, meskipun hasil
   hitung JavaScript atas data terbaru sudah menyatakan tidak ada tugas
   terlambat.
2. Cabang `if (staleSource)` tidak menulis apa pun ke lapisan native, sehingga
   `clearOverdueWatchList`/`stopLocked` tidak pernah dipanggil dan overlay
   Aksesibilitas tetap menutup aplikasi lain walaupun daftar pantau sudah basi.
3. Tidak ada kode yang memindahkan pengguna keluar dari `/focus-locked`.
   `FocusLockGate` hanya mengarahkan **ke** layar kunci, sedangkan tombol back
   justru ditahan, sehingga satu-satunya jalan keluar adalah tombol manual
   "Kembali ke beranda" yang hanya dirender pada cabang `!locked`.

**Perbaikan.**

1. Kunci kini hanya bersifat lengket ketika bukti dari server benar-benar belum
   ada. `snapshotHasTasks` membedakan cache kosong dari cache yang memuat tugas;
   hanya cache kosong yang membuat `lockEvidenceMissing` bernilai benar
   ([`focusGuard.js:225`](../../../src/services/focusGuard.js:225)).
   `locked = shouldBeLocked || staleLocked || (lockEvidenceMissing && nativeLocked)`
   ([`focusGuard.js:274`](../../../src/services/focusGuard.js:274)).
2. Setelah data server memastikan tidak ada tugas terlambat,
   `stopLockedBlocking()` dipanggil eksplisit agar sisa `locked_active`
   dibersihkan ([`focusGuard.js:250`](../../../src/services/focusGuard.js:250)).
3. Daftar tugas lama hanya dipertahankan bila kunci memang masih berlaku
   (`result.staleSource && result.locked`), sehingga daftar kosong ikut tersiar
   saat kunci lepas ([`FocusGuardContext.jsx:168`](../../../src/context/FocusGuardContext.jsx:168)).
4. Layar kunci keluar sendiri ke beranda 350 ms setelah `ready && !locked`
   ([`focus-locked.jsx:72`](../../../src/app/focus-locked.jsx:72)), dan memiliki
   jaring pengaman yang melepas lapisan native sekali bila kunci masih dilaporkan
   aktif padahal data final tidak memuat tugas terlambat
   ([`focus-locked.jsx:87`](../../../src/app/focus-locked.jsx:87)).

**Bukti.** `npx expo lint` bersih untuk seluruh berkas yang diubah pada perbaikan
ini; sisa 6 error `react-hooks/set-state-in-effect` berasal dari berkas lain dan
sudah ada sebelumnya. APK release dibangun ulang (`assembleRelease`, bundel Metro
1320 modul) dan dipasang pada emulator `Medium_Phone_API_37.0`; layanan
`FocusBlockerAccessibilityService` terikat dengan `capabilities=8` dan tidak ada
`FATAL` pada logcat.

### 3.6 Aplikasi lain tetap terkunci setelah tugas disetujui

**Masalah.** Perbaikan 3.5 membuat layar TugasIn kembali normal: layar kunci
keluar sendiri ke beranda begitu tugas disetujui pembuat proyek. Namun
Instagram/TikTok/Facebook tetap tertutup overlay. Jadi lapisan JavaScript sudah
menyatakan bebas, sedangkan lapisan native masih memegang kunci.

**Penyebab.** Pelepasan lapisan native masih digantungkan pada penanda cache:

```js
if (!staleSource && !shouldBeLocked) {
  await stopLockedBlocking();
}
```

`staleSource` berasal dari `snapshot.metadata.fromCache` yang diteruskan
`subscribeToAssignedGroupTasks`. Nilai itu diambil dari listener yang dibuat
tanpa opsi metadata:

```js
onSnapshot(groupsQuery, (snapshot) => { ... }, onError);
```

Tanpa `includeMetadataChanges`, Firestore hanya memanggil ulang listener ketika
**isi** dokumen berubah. Perpindahan dari cache lokal ke data server yang isinya
identik — kondisi normal saat aplikasi dibuka ulang dengan data yang sama —
tidak menghasilkan emisi baru. Akibatnya `groupsFromCache` bertahan `true`
sepanjang sesi, `fromCache` ikut `true`, dan `staleSource` selalu benar.

Dengan `staleSource === true`, seluruh blok native dilewati: daftar pantau tidak
diperbarui, `clearOverdueWatchList` tidak dipanggil, dan `stopLockedBlocking`
tidak pernah dijalankan. Sisa `locked_active` beserta `watch_tasks` lama tetap
tersimpan di `SharedPreferences`, lalu `reconcile` terjadwal milik layanan
Aksesibilitas membaca ulang daftar basi itu setiap 30 detik dan memunculkan
kembali overlay. Karena snapshot tetap memuat tugas, `lockEvidenceMissing`
bernilai salah sehingga `locked` di JavaScript bernilai `false` — inilah sebabnya
TugasIn tampak normal sementara aplikasi lain masih terblokir.

**Perbaikan.**

1. Pelepasan kunci kini ditentukan oleh **bukti positif**, bukan oleh penanda
   cache. Syaratnya berubah dari `!staleSource` menjadi `!lockEvidenceMissing`
   ([`focusGuard.js:262`](../../../src/services/focusGuard.js:262)). Cache yang
   memuat tugas tetapi tidak satu pun terlambat sudah cukup menjadi bukti bahwa
   persetujuan pembuat sudah diterima, sehingga `stopLockedBlocking()` pasti
   dijalankan. Hanya cache yang benar-benar kosong yang tetap ambigu.
2. Penulisan daftar pantau memakai syarat yang sama, sehingga
   `setOverdueWatchList` dan `clearOverdueWatchList` tidak lagi terlewat ketika
   `dataFromCache` tertinggal `true`
   ([`focusGuard.js:239`](../../../src/services/focusGuard.js:239)).
3. `subscribeToUserGroups` dan `subscribeToGroupTasks` kini memakai
   `{ includeMetadataChanges: true }`
   ([`groupService.js:101`](../../../src/services/groupService.js:101),
   [`groupService.js:172`](../../../src/services/groupService.js:172)), sehingga
   perpindahan cache → server selalu dilaporkan dan penanda `fromCache` dapat
   terkoreksi sendiri tanpa menunggu perubahan isi dokumen.

**Bukti.** `npx expo lint` tidak menambah masalah baru; 6 error
`react-hooks/set-state-in-effect` yang tersisa tetap berasal dari berkas lain.
APK release dibangun ulang dan dipasang pada emulator. Bundel Hermes di dalam
APK diperiksa langsung: string `includeMetadataChanges`, `stopLockedBlocking`,
`setOverdueWatchList`, `clearOverdueWatchList`, dan `reconcileLock` semuanya
ditemukan pada `assets/index.android.bundle` (4.107.992 byte), sehingga kode
perbaikan benar-benar ikut terkirim. Setelah aplikasi dijalankan, tidak ada
entri `com.isutowaru.tugasin` pada buffer crash, `MainActivity` menjadi
`topResumedActivity`, beranda tampil normal, dan `dumpsys window` tidak
menunjukkan jendela overlay yang tertinggal. Layanan Aksesibilitas terikat
dengan `capabilities=8`.

## 4. Kriteria Penerimaan

| Kriteria | Bukti | Status |
|---|---|---|
| Tugas lewat deadline dan bukan `Completed` memicu kunci tanpa aksi pengguna | Efek penegakan berjalan otomatis saat `groupTasks` berubah | Terpenuhi |
| Pemblokiran berlaku saat TugasIn tidak dibuka | Daftar pantau dievaluasi oleh layanan Aksesibilitas dan `scheduleReconcile` | Terpenuhi; **Perlu perangkat** |
| Kunci yang baru aktif langsung menutup aplikasi yang sudah terbuka | `syncOverlay` dipanggil dari `refreshState` dan `onAccessibilityEvent`; lihat bagian 3.3 | Terpenuhi secara statis; **Perlu perangkat** |
| Anggota terkunci langsung diarahkan ke layar kunci saat membuka aplikasi | `FocusLockGate` memanggil `router.replace('/focus-locked')` untuk rute di luar daftar putih; lihat bagian 3.4 | Terpenuhi |
| `Pending Review` tidak melepas kunci | `RELEASED_STATUS = 'Completed'` | Terpenuhi |
| Kunci lepas hanya lewat persetujuan pembuat atau hilangnya keterlambatan | Satu-satunya jalur pelepasan adalah data server berubah | Terpenuhi |
| Kunci native ikut lepas, bukan hanya layar TugasIn | `stopLockedBlocking` dipanggil setiap kali tidak ada tugas terlambat; lihat bagian 3.6 | Terpenuhi |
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
3. Biarkan Instagram tetap di depan layar, lalu aktifkan kunci dari sisi data
   (mis. minta pembuat proyek mengubah status tugas sehingga daftar pantau
   berubah). Overlay harus muncul tanpa perlu berpindah aplikasi lebih dulu.
4. Setujui tugas dari akun pembuat sampai `Completed`. Overlay harus hilang tanpa
   interaksi tambahan pada perangkat anggota.
5. Cabut izin Aksesibilitas, lalu buka layar kunci. Peringatan perlindungan tidak
   aktif harus tampil dan overlay tidak muncul.
6. Aktifkan mode pesawat pada perangkat anggota, lalu buka ulang aplikasi. Kunci
   harus tetap tampil beserta penjelasan kebutuhan koneksi.
7. Dalam keadaan terkunci, buka aplikasi lalu pilih tab `Beranda` atau `Tugas`.
   Aplikasi harus langsung berpindah ke layar kunci. Tab `Grup` dan layar proyek
   harus tetap dapat dibuka agar pembuat proyek dapat menyetujui tugas.