# MOD-06-TASK-01 — Keputusan Perilaku Autentikasi

**Status: Opsi A disetujui pengguna; Firebase Auth/Firestore dipertahankan**

Dokumen ini mencatat perilaku yang ditemukan pada kode dan keputusan yang telah
disetujui, serta tindak lanjut dokumentasi yang masih diperlukan. Audit TASK-01
bersifat statis dan tidak mengubah source auth. Persetujuan Opsi A dicatat
setelah audit TASK-03; perubahan UI TASK-03 tidak mengubah layanan auth.
Tidak membaca atau menampilkan isi `.env.local` maupun kredensial.

## Ringkasan temuan

- Implementasi pada branch `MOD-06` memakai Firebase Authentication dan
  Cloud Firestore, bukan autentikasi demo lokal.
- PRD dan spec MOD-06 masih menyatakan bahwa autentikasi bersifat demo/offline,
  tanpa backend atau cloud.
- Catatan terbaru di spec MOD-01 menyebut bahwa keputusan SQLite lokal telah
  digantikan oleh Firestore per akun. `FIREBASE_SETUP.md` juga menjelaskan
  konfigurasi Firebase yang dipakai aplikasi.
- `.env.local` tidak ditemukan pada checkout yang diaudit. Karena itu alur
  Firebase yang memerlukan konfigurasi tidak dapat diverifikasi saat runtime.
- Tidak ditemukan alur verifikasi kepemilikan email. Pemeriksaan format email
  dan kecocokan password bukan verifikasi email.
- Tidak ditemukan kode pengiriman email untuk undangan kelompok. Undangan
  disimpan sebagai dokumen Firestore dan ditampilkan dalam aplikasi.

## Perilaku aktual yang ditemukan

| Alur | Perilaku di kode | Perlu internet? | Sumber data dan batasan |
|---|---|---|---|
| Login | Memvalidasi format email dan panjang password minimum 6 karakter, lalu memanggil `signInWithEmailAndPassword`. Jika berhasil, aplikasi menuju Home. Firebase memeriksa kredensial; kode tidak memeriksa `emailVerified`. | Ya untuk permintaan login Firebase. Pemulihan sesi lama dari penyimpanan lokal belum diuji. | Firebase Authentication. Sesi React Native dikonfigurasi memakai `getReactNativePersistence(AsyncStorage)`. Validasi format lokal tidak membuktikan kepemilikan alamat email. |
| Register | Membuat akun Email/Password melalui `createUserWithEmailAndPassword`, lalu menyimpan nama sebagai `displayName` dengan `updateProfile` dan menuju Home. Tidak ada pemanggilan verifikasi email. Jika pembaruan nama gagal setelah akun dibuat, kode tidak menghapus akun yang sudah terbuat. | Ya untuk pembuatan akun dan pembaruan profil Firebase. | Firebase Authentication. Tidak ada penyimpanan akun lokal yang ditemukan. Status parsial jika `updateProfile` gagal belum diuji. |
| Lupa password | Memanggil `sendPasswordResetEmail` dengan bahasa `id`. Setelah permintaan berhasil, UI menampilkan pesan instruksi akan dikirim. Untuk `auth/user-not-found`, UI menampilkan pesan generik yang sama; kesalahan lain ditampilkan sebagai gagal. | Ya. | Firebase Authentication mengirim permintaan reset. Kode tidak dapat memastikan email masuk ke inbox atau dibuka pengguna; pengiriman aktual belum diuji. Ini reset password, bukan verifikasi email. |
| Logout | Memanggil Firebase `signOut`, lalu mengganti rute ke layar login. | Kode tidak melakukan panggilan Firestore/email saat logout; apakah seluruh perilaku SDK selesai offline belum diuji. | Sesi Firebase Authentication lokal/persisten. Tugas Firestore tidak dihapus oleh fungsi logout. |
| Edit profil | Nama wajib dan dibatasi 60 karakter. `updateProfile` memperbarui `displayName` pada pengguna Firebase; Context lalu memperbarui nama yang sedang ditampilkan. Email ditampilkan sebagai field tidak dapat diedit. | Ya untuk pembaruan profil Firebase. | Firebase Authentication `displayName` dan email pengguna. Tidak ditemukan dokumen profil Firestore terpisah. |
| Pengaturan | Tombol reset password memakai `sendPasswordResetEmail` untuk email akun. Tombol kelola kategori membuka layar kategori; kategori tambahan dibaca/ditulis pada `users/{uid}/settings/categories`. Pusat bantuan hanya menampilkan panduan. | Ya untuk reset dan operasi kategori Firestore. | Firebase Authentication untuk reset; Firestore untuk kategori per UID. |

### Sumber data tugas, profil, dan undangan

- Tugas pribadi berada pada `users/{uid}/tasks/{taskId}`; kategori tambahan
  berada pada `users/{uid}/settings/categories`. Service memakai listener
  `onSnapshot` dan operasi Firestore. Rules membatasi data pribadi berdasarkan
  UID yang sedang login.
- Tugas proyek dan undangan kelompok berada di Firestore pada koleksi
  `groups/{groupId}/...`, dengan akses yang dibatasi aturan keanggotaan.
- Profil pada Context berasal dari pengguna Firebase Authentication:
  nama memakai `displayName`, dengan fallback ke bagian email sebelum `@`;
  email berasal dari pengguna yang sama.
- `FIREBASE_SETUP.md` menyatakan bahwa undangan kelompok **tidak mengirim email
  otomatis**. Kode undangan menulis dokumen Firestore; penerima melihatnya pada
  tab Kelompok setelah masuk dengan email yang diundang.
- `clearLegacyTasksOnce()` dipanggil saat `TaskProvider` dimulai, tanpa syarat
  bahwa Firebase sudah dikonfigurasi. Fungsi membuka `tugasin.db`, menghapus
  semua baris tabel `tasks` satu kali, lalu menandai migrasi. Setup Firebase
  juga menyebut penghapusan data SQLite lama satu kali. Dampak pada data
  perangkat yang sudah ada belum diuji pada perangkat dan perlu menjadi
  keputusan migrasi eksplisit.

## Pemeriksaan klaim UI

| Klaim/teks atau implikasi UI | Temuan kode | Penilaian |
|---|---|---|
| Verifikasi akun/email | Tidak ada pemanggilan `sendEmailVerification`, pemeriksaan `emailVerified`, atau gerbang rute berdasarkan status verifikasi. Login memeriksa kredensial melalui Firebase; itu autentikasi password, bukan verifikasi kepemilikan email. Firestore rules juga tidak mensyaratkan `email_verified`. | Jangan menyebut akun/email sudah terverifikasi. Alur verifikasi email tidak ditemukan. |
| Reset password | Layar lupa password dan pengaturan memang memanggil Firebase `sendPasswordResetEmail`; pesan sukses generik muncul setelah permintaan berhasil. Tidak ada bukti dari kode bahwa pesan benar-benar terkirim/diterima inbox. | Klaim permintaan reset dikirim ke Firebase didukung; penerimaan email belum diuji. |
| Undangan email | Judul tab Kelompok berbunyi “Undangan dikirim ke email akunmu”, tetapi service hanya menyimpan dokumen undangan di Firestore. Teks di halaman proyek menjelaskan undangan muncul dalam aplikasi. | Berpotensi memberi kesan email sungguhan dikirim; tidak sesuai implementasi dan catatan setup. Perlu diputuskan untuk TASK berikutnya, bukan diubah pada audit ini. |
| Penyimpanan akun/data | Pusat bantuan menyebut tugas pribadi dan kategori disimpan di Firestore per akun. Path service dan rules mendukung klaim ini bila Firebase terkonfigurasi dan akun login. | Klaim sesuai arsitektur kode; tidak berarti data lokal-only. |
| Sinkronisasi | Tidak ditemukan klaim tekstual eksplisit “sinkron” pada UI yang ditelusuri. Listener Firestore `onSnapshot` menunjukkan data dipantau dari backend. | Jangan menjanjikan perilaku offline atau sinkronisasi yang tahan restart tanpa pengujian. Penggunaan Firestore berarti data yang berhasil ditulis berada di cloud. |

## Pertentangan antara dokumen dan kode

| Sumber | Isi | Pertentangan/implikasi |
|---|---|---|
| `PRD.md` — status draft | Menetapkan data local-only, tanpa backend/cloud, dan alur autentikasi demo. | Bertentangan dengan Firebase Auth, Firestore per akun, dan layanan kelompok di source. PRD sendiri berstatus draft/belum disetujui. |
| `docs/modules/MOD-06-profile-offline-auth/spec.md` | Tujuan serta ruang lingkup menyebut autentikasi demo/offline tanpa backend dan profil lokal. | Tidak menggambarkan implementasi aktif Firebase. Acceptance criteria-nya belum menetapkan perilaku email-verifikasi atau offline Firebase. |
| `docs/modules/MOD-06-profile-offline-auth/tasks.md` | TASK-01 meminta keputusan autentikasi aplikasi offline. | Task perlu menentukan apakah kata “offline” berarti demo lokal atau pengguna Firebase dengan sesi/data yang memiliki perilaku offline terbatas. |
| `docs/modules/MOD-01-local-data-persistence/spec.md` — catatan terbaru | Menyebut keputusan SQLite lokal digantikan oleh Firestore per UID dan penghapusan SQLite lama satu kali. | Sejalan dengan implementasi Firebase, tetapi berlawanan dengan PRD dan spec MOD-06 yang masih menyatakan local-only. |
| `FIREBASE_SETUP.md` | Menjelaskan Firebase Auth Email/Password, Firestore, reset password, kategori, dan kelompok; menyebut undangan tidak mengirim email otomatis. | Sejalan dengan source aktif, tetapi berbeda dari PRD/spec demo offline. Juga mengungkap ketidakakuratan wording “Undangan dikirim ke email akunmu”. |
| `src/services/auth.js` dan `src/services/firebase.js` | Menggunakan Firebase Authentication; sesi React Native memakai AsyncStorage; konfigurasi membutuhkan empat variabel `EXPO_PUBLIC_FIREBASE_*`. | Tidak ada backend-demo lokal sebagai fallback untuk login/register/reset. |
| `src/context/TaskContext.jsx`, `src/services/taskFirestore.js`, `src/services/groupService.js` | Menyediakan listener dan operasi Firestore; state pengguna berasal dari Firebase Auth. | Tugas/kategori/proyek tidak dikelola sebagai data lokal-only. |

## Offline dan konfigurasi yang belum tersedia

### `.env.local` tidak ada

Pada checkout branch `MOD-06`, `.env.local` tidak ditemukan; isinya tidak
dibaca. Dari source:

1. `firebase.js` menganggap Firebase terkonfigurasi hanya jika semua nilai
   `EXPO_PUBLIC_FIREBASE_*` berisi string non-kosong.
2. Jika konfigurasi tidak ada, `auth` dan `db` bernilai `null`.
   `subscribeToAuth` mengirim pengguna `null`; root route mengarahkan ke login.
3. Login, register, dan reset password memanggil getter Firebase yang akan
   melempar error konfigurasi. Layar-layar tersebut menangkap error dan
   menampilkan pesan; tidak ada fallback autentikasi demo.
4. Route profil dan tab terlindungi mensyaratkan pengguna login, sehingga tidak
   dapat dicapai melalui alur normal tanpa Firebase.
5. Pembersihan SQLite satu kali tetap dijalankan oleh `TaskContext` meskipun
   Firebase belum dikonfigurasi. Dampak ini adalah risiko kehilangan tugas
   lokal, bukan perilaku yang diuji pada data pengguna.

Jika hanya sebagian variabel terisi atau nilainya tidak valid, pemeriksaan
`isFirebaseConfigured` hanya memeriksa string non-kosong. Perilaku konfigurasi
parsial/invalid belum diuji; inisialisasi Firebase dapat gagal sebelum layar
sempat menampilkan pesan yang sesuai.

### Koneksi internet dan cache

- Pembuatan akun, login baru, reset password, pembaruan nama Firebase, dan
  operasi tulis Firestore berhubungan dengan layanan Firebase; operasi ini
  harus dianggap membutuhkan jaringan sampai diuji.
- Auth React Native dikonfigurasi dengan persistence AsyncStorage. Ini
  menunjukkan sesi disimpan lokal, tetapi pemulihan sesi tanpa jaringan belum
  diuji.
- `firebase.js` memakai `getFirestore(firebaseApp)` tanpa konfigurasi eksplisit
  persistent local cache. Kode tidak membuktikan bahwa tugas tersedia offline
  setelah aplikasi ditutup/dibuka, atau bahwa perubahan offline akan tersinkron
  dengan aman.
- Service memetakan error `unavailable` menjadi pesan koneksi, tetapi alur
  offline/reconnect aktual belum dijalankan.
- Logout tidak memanggil service Firestore atau email. Apakah logout berhasil
  pada kondisi offline perlu diverifikasi langsung.

## Opsi keputusan

### Opsi A — Pertahankan Firebase Auth dan Firestore

**Dampak**

- Mengikuti source yang ada, `FIREBASE_SETUP.md`, dan catatan keputusan terbaru
  MOD-01.
- Login/register menjadi autentikasi akun Firebase; tugas dan kategori pribadi
  berada di Firestore per UID, sedangkan data kelompok memakai koleksi
  Firestore kelompok.
- Perlu merevisi PRD dan spec MOD-06 agar tidak menyebut aplikasi sepenuhnya
  local-only/demo. Perilaku offline, email-verifikasi, kebijakan migrasi, dan
  penanganan konfigurasi harus diputuskan secara eksplisit.

**Risiko**

- Fitur akun dan data membutuhkan konfigurasi Firebase serta layanan jaringan;
  konfigurasi hilang/invalid dapat memutus alur.
- PRD saat ini menolak cloud sync. Mempertahankan Firebase tanpa revisi
  dokumen akan membuat spesifikasi dan produk terus bertentangan.
- Cache Firestore offline belum ditetapkan/diuji. Jangan menjanjikan
  persistensi offline.
- Migrasi yang ada menghapus tugas SQLite lama satu kali. Data lokal dapat
  hilang tanpa ekspor/pemulihan jika migrasi tidak dikomunikasikan.
- Aturan keamanan, konfigurasi Firebase, kebijakan data, serta uji isolasi akun
  perlu dikelola. Konfigurasi klien bukan rahasia; service-account/private key
  tidak boleh dimasukkan ke aplikasi.

### Opsi B — Kembali ke demo lokal tanpa backend

**Dampak**

- Selaras dengan PRD dan tujuan offline/local-only pada spec MOD-06.
- Login/register harus didefinisikan ulang sebagai simulasi atau dihilangkan;
  reset email dan verifikasi server tidak tersedia. UI harus menyatakan dengan
  jelas bahwa password tidak mengautentikasi akun server.
- Sumber profil harus menjadi state lokal yang disepakati. Penyimpanan tugas
  lokal dan keputusan mengenai data SQLite perlu dipulihkan/ditentukan.
- Fitur Firestore, data akun cloud, undangan, dan proyek kelompok tidak dapat
  tetap berfungsi seperti sekarang; cakupannya perlu dihentikan, diganti, atau
  diputuskan dalam task terpisah.

**Risiko**

- Tidak ada autentikasi aman atau verifikasi identitas. Simulasi lokal tidak
  boleh digambarkan sebagai perlindungan akun.
- Data cloud yang telah tersimpan tidak otomatis dipindahkan ke perangkat;
  pengguna dapat kehilangan akses atau melihat data berbeda.
- Penghapusan Firebase mengubah banyak alur dan service, bukan sekadar
  mengganti halaman login. Migrasi harus disetujui dan direncanakan dahulu.

## Keputusan dan tindak lanjut

**Opsi A disetujui pengguna: pertahankan Firebase Authentication dan
Cloud Firestore.** Keputusan ini tidak menambahkan verifikasi email dan tidak
mengubah implementasi auth pada TASK-03.

PRD dan spec MOD-06 masih menyebut local-only/demo. Persetujuan Opsi A tidak
secara otomatis merevisi dokumen tersebut; revisi dokumentasi produk dan
keputusan perilaku offline tetap perlu ditindaklanjuti secara eksplisit.

Persetujuan pengguna atas Opsi A sudah dicatat. Revisi PRD dan spec MOD-06
tetap perlu dilakukan secara terpisah sebelum dokumen produk dianggap selaras.
Jika keputusan kemudian diubah ke Opsi B, perubahan Firebase dan kelompok
perlu discope sebagai migrasi tersendiri, termasuk perlindungan data SQLite
dan cloud.

## Usulan acceptance criteria untuk Opsi A

Usulan ini belum dimasukkan ke `spec.md`.

- [ ] Login Email/Password memverifikasi kredensial terhadap Firebase; perilaku
  password salah, akun tidak ditemukan, koneksi terputus, dan konfigurasi
  Firebase invalid memiliki hasil/pesan yang teruji.
- [ ] Register membuat akun Firebase dan menyimpan nama profil ke
  `displayName`; hasil jika akun berhasil dibuat tetapi pembaruan profil gagal
  ditangani tanpa memberi kesan bahwa akun pasti belum ada.
- [ ] Tim menentukan apakah email harus diverifikasi. Jika diwajibkan, aplikasi
  mengirim email verifikasi, memeriksa `emailVerified`, dan membatasi akses
  sesuai keputusan; jika tidak diwajibkan, UI tidak menyatakan email telah
  diverifikasi. Verifikasi password dan verifikasi email diuji terpisah.
- [ ] Reset password mengirim permintaan Firebase, menampilkan respons generik
  yang tidak membocorkan keberadaan akun, dan menguji alur tautan reset dengan
  akun uji tanpa mengklaim bahwa email pasti diterima.
- [ ] Logout menghapus sesi login lokal Firebase dan mengarahkan ke layar
  login; perilaku offline diuji.
- [ ] Profil memiliki sumber data yang terdokumentasi. Jika tetap memakai
  Firebase Auth, nama tersimpan sebagai `displayName`, email bersifat
  read-only kecuali tim menyetujui alur ubah email.
- [ ] Tugas/kategori pribadi tersimpan per UID dan data kelompok hanya dapat
  diakses sesuai rules. Uji isolasi memakai setidaknya dua akun uji.
- [ ] Perilaku offline ditentukan untuk sesi tersimpan, baca cache, tulis saat
  offline, restart aplikasi, dan rekoneksi. Jika suatu perilaku tidak
  didukung, UI menjelaskannya dan tidak menyebut data tersebut tersinkron.
- [ ] `.env.local` hilang/invalid menghasilkan kegagalan konfigurasi yang
  terlihat dan terkendali. Tidak ada tugas SQLite yang dihapus sebelum
  konfigurasi Firebase valid dan migrasi disetujui/dikomunikasikan.
- [ ] Migrasi SQLite ke Firestore menjelaskan data yang dipertahankan/dihapus,
  diuji pada salinan data, dan memiliki prosedur pemulihan yang disetujui.
- [ ] Pengujian dilakukan dengan konfigurasi Firebase non-produksi/akun uji;
  tidak mencatat password, token, atau isi konfigurasi ke log/dokumentasi.

## Batas pengujian audit

| Pemeriksaan | Status |
|---|---|
| Pembacaan PRD, spec/tasks MOD-06, catatan MOD-01, setup Firebase, service, Context, dan layar auth/profil | Selesai secara statis pada branch `MOD-06` dari `origin/main`. |
| Keberadaan `.env.local` | Tidak ada pada checkout ini; isi file/kredensial tidak dibaca. |
| Login, register, reset email, logout, dan edit profil dengan Firebase aktif | Belum diuji; memerlukan konfigurasi dan akun uji. |
| Email reset benar-benar diterima di inbox | Belum diuji. |
| Email akun diverifikasi oleh aplikasi | Tidak ditemukan implementasinya; runtime tidak diuji. |
| Login/session restore, Firestore read/write, offline, restart, dan rekoneksi | Belum diuji pada perangkat/aplikasi berjalan. |
| Penghapusan tugas SQLite oleh migrasi | Disimpulkan dari source; tidak dijalankan terhadap data pengguna. |

## File sumber yang ditinjau

- [`PRD.md`](../../../PRD.md)
- [`FIREBASE_SETUP.md`](../../../FIREBASE_SETUP.md)
- [`spec.md`](./spec.md) dan [`tasks.md`](./tasks.md)
- [`docs/modules/MOD-01-local-data-persistence/spec.md`](../MOD-01-local-data-persistence/spec.md)
- [`src/services/auth.js`](../../../src/services/auth.js),
  [`firebase.js`](../../../src/services/firebase.js),
  [`taskFirestore.js`](../../../src/services/taskFirestore.js),
  [`groupService.js`](../../../src/services/groupService.js), dan
  [`taskStorage.js`](../../../src/services/taskStorage.js)
- [`src/context/TaskContext.jsx`](../../../src/context/TaskContext.jsx)
- [`src/app/(auth)/login.jsx`](<../../../src/app/(auth)/login.jsx>),
  [`register.jsx`](<../../../src/app/(auth)/register.jsx>),
  [`forgot-password.jsx`](<../../../src/app/(auth)/forgot-password.jsx>)
- [`src/app/(tabs)/profile.jsx`](<../../../src/app/(tabs)/profile.jsx>)
  dan [`src/app/profile/edit.jsx`](../../../src/app/profile/edit.jsx),
  [`settings.jsx`](../../../src/app/profile/settings.jsx), serta
  [`help.jsx`](../../../src/app/profile/help.jsx)
- [`src/app/_layout.jsx`](../../../src/app/_layout.jsx),
  [`src/app/index.jsx`](../../../src/app/index.jsx),
  [`src/app/(tabs)/groups.jsx`](<../../../src/app/(tabs)/groups.jsx>),
  [`src/app/group/[groupId]/index.jsx`](<../../../src/app/group/[groupId]/index.jsx>),
  dan [`firestore.rules`](../../../firestore.rules)

