# Paket Dokumen Spec-Driven Development TugasInn

Paket ini berisi draft awal dokumentasi berdasarkan audit statis source code ZIP TugasIn-App yang diberikan tim.

## Isi
- `PRD.md` — kebutuhan produk dan batasan.
- `BACKLOG.md` — daftar modul dan task yang akan menjadi GitHub Issues.
- `docs/modules/` — setiap modul memiliki `spec.md` dan `tasks.md`.
- `.github/ISSUE_TEMPLATE/task.yml` — template Issue task.
- `GITHUB_PROJECT_SETUP.md` — panduan menyiapkan GitHub Project.
- `docs/modules/MOD-09-focus-mode-group-accountability/` — spesifikasi dan task MOD-09.
- `docs/modules/MOD-10-overdue-deadline-focus-lock/` — spesifikasi, task, dan catatan verifikasi MOD-10.
- `plans/overdue-focus-lock-plan.md` — rencana implementasi kunci fokus karena deadline kelompok.

## Kunci Fokus Mode karena Deadline Kelompok (MOD-10)

Anggota kelompok yang belum menyelesaikan tugasnya sampai lewat deadline akan
mendapat kunci Fokus Mode otomatis. Selama terkunci, Instagram, Facebook, dan
TikTok diblokir sampai pembuat proyek menyetujui tugas tersebut.

### Pemicu kunci

Kunci aktif bila ada tugas kelompok milik pengguna dengan `deadline` sebelum
tanggal hari ini **dan** status bukan `Completed`. Status `To Do`,
`In Progress`, maupun `Pending Review` sama-sama memicu kunci. Deadline hari ini
belum dihitung terlambat; kunci baru berlaku setelah pukul 23:59 pada tanggal
deadline. Tugas pribadi tidak pernah memicu kunci.

Evaluasi berjalan otomatis setiap data tugas kelompok berubah, saat tanggal
berganti, dan saat aplikasi kembali ke depan. Daftar pantau juga disimpan di
lapisan native, sehingga kunci tetap terpasang ketika aplikasi TugasIn tidak
sedang dibuka dan terpasang sendiri saat melewati tengah malam.

### Cara melepas kunci

Kunci hanya lepas bila pembuat proyek menyetujui tugas sampai status
`Completed`, atau bila kondisi keterlambatan tidak lagi terpenuhi (deadline
diperpanjang ke depan, tugas dihapus, atau anggota dikeluarkan dari proyek).
Status `Pending Review` **tidak** melepas kunci.

Penerima tugas tidak memiliki tombol maupun jalur data untuk melepas kunci.
Layar kunci hanya menyediakan aksi menyelesaikan tugas: `Mulai tugas` untuk
status `To Do` dan `Kirim pengajuan` untuk status `In Progress`.

### Izin Aksesibilitas

Memblokir aplikasi lain memerlukan izin Aksesibilitas Android untuk layanan
TugasIn. Setelah izin dicabut, overlay tidak muncul lagi; aplikasi tetap
menampilkan peringatan bahwa perlindungan sedang tidak aktif beserta tombol
menuju Setelan Android. Kunci pada data tugas tetap berlaku walaupun overlay
tidak tampil.

### Kebutuhan development build Android

Modul native `modules/focus-blocker` tidak dimuat oleh Expo Go, sehingga pada
Expo Go tidak ada aplikasi yang benar-benar diblokir. Jalankan development build
lebih dulu:

```bash
npx expo run:android
# atau
npx eas-cli@latest build --profile development --platform android
```

### Batas yang tidak dapat dicegah

- Pengguna masih dapat mencabut izin Aksesibilitas sendiri; pencegahan penuh
  hanya mungkin dengan Device Owner atau akses root.
- Pelepasan kunci memerlukan koneksi internet pada perangkat anggota, karena
  status `Completed` berasal dari Firestore. Tanpa koneksi kunci tetap aktif dan
  layar kunci menjelaskan perlunya koneksi.
- Data kunci bersifat lokal dan hilang bila data aplikasi dibersihkan.
- Kunci hanya mencakup aplikasi preset yang terpasang pada perangkat.

Hasil verifikasi matriks pengujian dan sisa pengujian pada perangkat tercatat di
`docs/modules/MOD-10-overdue-deadline-focus-lock/verification.md`.

## Ekspor APK untuk pengujian di HP Android

Pilih salah satu jalur berikut. Pakai **release APK**, bukan debug APK, karena
hanya build release yang menanamkan bundle JS sehingga aplikasi tetap berjalan
tanpa Metro dan perilaku kunci tengah malam bisa diuji.

### Cara A — development build langsung ke HP (paling cepat)

1. Aktifkan Opsi Pengembang dan USB debugging di HP, sambungkan kabel USB, lalu
   izinkan sideloading saat diminta.
2. Pastikan HP terdeteksi:

   ```bash
   adb devices
   ```

3. Pasang aplikasi langsung ke HP:

   ```bash
   npx expo run:android --variant release --device
   ```

Perintah ini membangun APK release, memasangnya, sekaligus menjalankannya di HP.
APK dihasilkan di `android/app/build/outputs/apk/release/`.

### Cara B — build cloud EAS (tanpa Android SDK lokal)

Cocok bila build lokal gagal, misalnya karena batas panjang path Windows.

```bash
npx eas-cli@latest login
npx eas-cli@latest build --profile preview --platform android
```

Profil `preview` pada `eas.json` menghasilkan APK. Setelah build selesai, EAS
menampilkan tautan unduhan; buka tautan itu di HP lalu pasang APK-nya.

Variabel `EXPO_PUBLIC_FIREBASE_*` dibaca dari file `.env` saat build dan
di-inline ke bundle. `.env` sengaja di-gitignore, tetapi di-whitelist oleh
`.easignore` agar tetap ikut terunggah ke EAS. Tanpa variabel ini aplikasi
berjalan tanpa Firebase sehingga data kelompok tidak tersedia.

### Cara C — build lokal manual

```bash
cd android
gradlew.bat assembleRelease
```

APK ada di `android/app/build/outputs/apk/release/app-release.apk`. Build ini
memakai `debug.keystore` bawaan; cukup untuk pengujian sendiri, tidak untuk
distribusi ke Play Store.

### Kendala build lokal di Windows

Bila folder proyek berada di path panjang (misalnya
`D:\New folder (3)\TugasIn-App`), build lokal dapat gagal pada tahap CMake/ninja
dengan pesan `Filename longer than 260 characters` atau `ninja: error: mkdir(...)`.
Penyebabnya codegen C++ React Native menghasilkan path objek lebih dari 260
karakter, dan `ninja` 1.10 bawaan CMake 3.22 dari Android SDK belum mendukung
long path Windows walaupun `LongPathsEnabled` sudah aktif. Memindahkan proyek ke
path pendek (contoh `D:\ti`) belum tentu cukup: pada pengujian terakhir tahap
codegen C++ tetap gagal dengan `ninja: error: mkdir(... No such file or
directory)`. Bila hal ini terjadi, gunakan Cara B (build cloud EAS).

### Setelah aplikasi terpasang di HP

1. Buka Setelan Android → Aksesibilitas → TugasIn, lalu aktifkan layanannya.
   Tanpa izin ini tidak ada aplikasi yang benar-benar diblokir.
2. Login, buat proyek kelompok, lalu buat tugas kelompok dengan deadline
   kemarin dan status belum `Completed`.
3. Buka Instagram, Facebook, atau TikTok — overlay kunci harus menutupinya.
4. Minta pembuat proyek menyetujui tugas sampai `Completed`; kunci lepas setelah
   perangkat tersambung internet.

## Penting
Seluruh dokumen berstatus **Draft**. Diskusikan dan setujui bersama tim sebelum membuat Issues atau memulai implementasi. Jangan menganggap seluruh fitur yang direncanakan sudah tersedia di aplikasi.

## Audit
Audit ini berdasarkan pembacaan source code, bukan pengujian aplikasi yang sedang berjalan di emulator/perangkat.

## GitHub Project

Project Board sementara yang telah diverifikasi tersedia di:

- https://github.com/users/faradhicya/projects/1

Repository resmi adalah `isutowaru/TugasIn-App`. Project resmi di bawah owner `isutowaru` belum berhasil dibuat oleh akun collaborator `faradhicya` karena GitHub memerlukan izin pemilik repository. Lihat `GITHUB_PROJECT_SETUP.md` untuk instruksi spesifik pemilik repository.
