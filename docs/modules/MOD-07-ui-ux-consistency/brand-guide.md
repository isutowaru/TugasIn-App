# Brand Guide TugasInn — UI saat ini

Dokumen ini mencatat implementasi yang ditemukan pada source saat diperiksa. Ini adalah inventarisasi, bukan standar desain baru. Nilai yang berbeda tetap ditampilkan sebagai variasi/inkonsistensi.

## Ditemukan di kode

### Cakupan dan sumber

Inventarisasi meliputi seluruh file di `src/components/` dan `src/app/`, serta konfigurasi [app.json](../../../app.json) dan token [theme.js](../../../src/constants/theme.js). Sumber tiap komponen dan layar ditautkan pada bagian terkait.

### Warna

Token `C` di `src/constants/theme.js`:

| Nama | Hex | Fungsi yang tampak dari pemakaian | Contoh |
|---|---|---|---|
| `primary` | `#4963F4` | Warna aksen/aksi utama dan status aktif | Tombol utama, tab aktif, tanggal terpilih, kategori Kuliah — [UI.jsx](../../../src/components/UI.jsx), [(tabs)/_layout.jsx](../../../src/app/(tabs)/_layout.jsx), [(tabs)/calendar.jsx](../../../src/app/(tabs)/calendar.jsx), [(tabs)/categories.jsx](../../../src/app/(tabs)/categories.jsx) |
| `bg` | `#F7F8FC` | Latar layar | `Page` dan latar Stack — [UI.jsx](../../../src/components/UI.jsx), [_layout.jsx](../../../src/app/_layout.jsx) |
| `white` | `#FFFFFF` | Permukaan dan teks di atas aksen | Kartu, tombol utama, teks progress — [UI.jsx](../../../src/components/UI.jsx), [(tabs)/home.jsx](../../../src/app/(tabs)/home.jsx) |
| `text` | `#20243A` | Teks utama | Judul, isi, label — [UI.jsx](../../../src/components/UI.jsx) |
| `muted` | `#666E84` | Teks sekunder, placeholder, ikon netral | Subtitle, deadline, tab tidak aktif — [UI.jsx](../../../src/components/UI.jsx), [(tabs)/_layout.jsx](../../../src/app/(tabs)/_layout.jsx) |
| `border` | `#E8EAF2` | Garis tepi dan pemisah | Kartu, input, tab bar, baris detail — [UI.jsx](../../../src/components/UI.jsx), [task/[id].jsx](../../../src/app/task/[id].jsx), [(tabs)/_layout.jsx](../../../src/app/(tabs)/_layout.jsx) |
| `success` | `#0A8853` | Warna keberhasilan/penyelesaian | Statistik Selesai, status Completed, kategori Pekerjaan — [(tabs)/home.jsx](../../../src/app/(tabs)/home.jsx), [TaskCard.jsx](../../../src/components/TaskCard.jsx), [(tabs)/categories.jsx](../../../src/app/(tabs)/categories.jsx) |
| `warning` | `#B26200` | Status To Do dan prioritas Medium | Badge dan opsi status/prioritas — [TaskCard.jsx](../../../src/components/TaskCard.jsx), [TaskForm.jsx](../../../src/components/TaskForm.jsx) |
| `danger` | `#CF4652` | Aksi berbahaya/prioritas High dan kategori Pribadi | Tombol hapus, badge, kategori — [UI.jsx](../../../src/components/UI.jsx), [TaskCard.jsx](../../../src/components/TaskCard.jsx), [(tabs)/categories.jsx](../../../src/app/(tabs)/categories.jsx) |
| `dangerPale` | `#FFF1F2` | Latar tombol destructive | [UI.jsx](../../../src/components/UI.jsx) |
| `dangerBorder` | `#F8D5D9` | Border tombol destructive | [UI.jsx](../../../src/components/UI.jsx) |
| `pale` | `#EEF0FF` | Latar aksen pucat | Ikon EmptyState, profil, dan detail — [UI.jsx](../../../src/components/UI.jsx), [(tabs)/profile.jsx](../../../src/app/(tabs)/profile.jsx), [task/[id].jsx](../../../src/app/task/[id].jsx) |
| `surface` | `#F0F2F8` | Permukaan sekunder | Navigasi kalender dan jalur progress kategori — [(tabs)/calendar.jsx](../../../src/app/(tabs)/calendar.jsx), [(tabs)/categories.jsx](../../../src/app/(tabs)/categories.jsx) |
| `purple` | `#8854D0` | Aksen kategori Organisasi | [(tabs)/categories.jsx](../../../src/app/(tabs)/categories.jsx) |
| `progressText` | `#FFFFFF` | Teks pada kartu progress dashboard | [(tabs)/home.jsx](../../../src/app/(tabs)/home.jsx) |
| `progressTrack` | `#8294FF` | Jalur progress dashboard | [(tabs)/home.jsx](../../../src/app/(tabs)/home.jsx) |
| `progressIconBg` | `rgba(255,255,255,0.16)` | Latar ikon dalam kartu progress dashboard | [(tabs)/home.jsx](../../../src/app/(tabs)/home.jsx) |

Warna kategori yang benar-benar dipetakan pada layar Kategori:

| Kategori | Warna |
|---|---|
| Kuliah | `C.primary` — `#4963F4` |
| Pribadi | `C.danger` — `#CF4652` |
| Organisasi | `C.purple` — `#8854D0` |
| Pekerjaan | `C.success` — `#0A8853` |

Pemetaan berasal dari urutan `categories` dan array `info` yang sejajar berdasarkan indeks di [theme.js](../../../src/constants/theme.js) dan [(tabs)/categories.jsx](../../../src/app/(tabs)/categories.jsx). Tidak ada token warna per kategori.

Warna prioritas: `High` memakai `C.danger` (`#CF4652`), `Medium` memakai `C.warning` (`#B26200`), dan `Low` memakai `C.success` (`#0A8853`). Status tugas: `To Do` memakai `C.warning`, `In Progress` memakai `C.primary`, dan `Completed` memakai `C.success`; status tak dikenal jatuh ke `C.muted`. Warna-warna ini dirakit di [theme.js](../../../src/constants/theme.js), [TaskCard.jsx](../../../src/components/TaskCard.jsx), dan [TaskForm.jsx](../../../src/components/TaskForm.jsx). Badge menggunakan latar `${color}18` (alpha heksadesimal `18`), bukan token solid tersendiri.

Warna literal di luar `theme.js`:

| Nilai | Pemakaian | Sumber |
|---|---|---|
| `transparent` | Latar tanggal kalender yang tidak dipilih | [(tabs)/calendar.jsx](../../../src/app/(tabs)/calendar.jsx) |
| `#E6F4FE` | Latar adaptive icon Android, konfigurasi app (bukan token UI layar) | [app.json](../../../app.json) |

Rasio kontras terukur setelah palet yang disetujui diterapkan: `C.muted` terhadap putih/bg/surface adalah 5.09:1, 4.79:1, dan 4.54:1; teks putih terhadap `C.primary`, `C.success`, `C.warning`, dan `C.danger` adalah 4.80:1, 4.51:1, 4.53:1, dan 4.52:1. Teks badge memakai `C.text` di atas latar tint. Temuan yang belum diubah karena membutuhkan persetujuan warna terpisah dicatat pada [laporan audit TASK-03](./accessibility-responsive-audit.md).

### Tipografi

Tidak ditemukan deklarasi `fontFamily`; teks memakai font default platform. Ukuran di bawah adalah nilai `fontSize` aktual (React Native points), bukan skala token.

| Peran/komponen yang ditemukan | Nilai |
|---|---|
| Judul `Heading` | 25, weight `800`, letter spacing `-0.5`; [UI.jsx](../../../src/components/UI.jsx) |
| Judul layar alternatif | Dashboard nama pengguna 25/`900`; detail tugas 23/`900`, line-height 31; login “Selamat datang” 22/`900`; registrasi 27/`900`; judul lupa password 26/`900`; branding login 29/`900`; [(tabs)/home.jsx](../../../src/app/(tabs)/home.jsx), [task/[id].jsx](../../../src/app/task/[id].jsx), [(auth)/login.jsx](../../../src/app/(auth)/login.jsx), [(auth)/register.jsx](../../../src/app/(auth)/register.jsx), [(auth)/forgot-password.jsx](../../../src/app/(auth)/forgot-password.jsx) |
| Judul bagian/kartu | `Label` 16/`800`; kategori 15/`800`; kalender 17/`800`; judul TaskCard 15/`800`; [UI.jsx](../../../src/components/UI.jsx), [(tabs)/categories.jsx](../../../src/app/(tabs)/categories.jsx), [(tabs)/calendar.jsx](../../../src/app/(tabs)/calendar.jsx), [TaskCard.jsx](../../../src/components/TaskCard.jsx) |
| Subtitle dan deskripsi | `Heading` 13, line-height 19; umumnya 13; deskripsi auth 13/20 dan 14/22; TaskCard 12/18; detail tugas 14/22; [(UI.jsx)](../../../src/components/UI.jsx), [(auth)/register.jsx](../../../src/app/(auth)/register.jsx), [(auth)/forgot-password.jsx](../../../src/app/(auth)/forgot-password.jsx), [TaskCard.jsx](../../../src/components/TaskCard.jsx), [task/[id].jsx](../../../src/app/task/[id].jsx) |
| Isi/form/input | Field 14; pencarian 14; nilai detail 13/`700`; beberapa teks isi tidak mengatur ukuran secara eksplisit; [UI.jsx](../../../src/components/UI.jsx), [(tabs)/tasks.jsx](../../../src/app/(tabs)/tasks.jsx), [task/[id].jsx](../../../src/app/task/[id].jsx) |
| Label field | 13/`700`; [UI.jsx](../../../src/components/UI.jsx) |
| Tombol utama | 15/`700`; [UI.jsx](../../../src/components/UI.jsx) |
| Tombol teks/link | 13/`700`; [UI.jsx](../../../src/components/UI.jsx) |
| Chip | 12/`700`; [UI.jsx](../../../src/components/UI.jsx) |
| Badge | 10/`800`; [TaskCard.jsx](../../../src/components/TaskCard.jsx) |
| Caption/meta | Ditemukan ukuran 10, 11, 12, dan 13; weight yang dipakai antara lain `600`, `700`, `800`; tab label 10/`700`; [(tabs)/home.jsx](../../../src/app/(tabs)/home.jsx), [(tabs)/calendar.jsx](../../../src/app/(tabs)/calendar.jsx), [(tabs)/profile.jsx](../../../src/app/(tabs)/profile.jsx), [(tabs)/_layout.jsx](../../../src/app/(tabs)/_layout.jsx), [TaskCard.jsx](../../../src/components/TaskCard.jsx) |
| Progress dashboard | Angka 31/`900`, simbol `%` 17, teks “selesai” 13/`500`; [(tabs)/home.jsx](../../../src/app/(tabs)/home.jsx) |

Weight literal yang ditemukan: `500`, `600`, `700`, `800`, `900`. Line-height eksplisit: 18, 19, 20, 22, dan 31. Letter spacing eksplisit: `-0.5` pada `Heading`, `0.7` pada label PREFERENSI. Nilai berulang dan variasi per layar bukan token bersama.

**Inkonsistensi tipografi:** judul besar mempunyai ukuran 22, 23, 25, 26, 27, dan 29 (serta 25 dengan weight 800 atau 900). Isi/deskripsi memakai ukuran 12, 13, dan 14. Teks dengan peran serupa tidak semuanya menetapkan line-height/weight. Tidak dipilih satu nilai kanonis.

### Spacing, bentuk, garis, elevasi, dan kontrol

Angka berikut adalah nilai yang ditemukan di source, bukan skala spacing resmi.

- **Page dan kelompok:** `Page` memakai padding 20, padding bawah 36, dan lebar konten maksimum 640; halaman auth menimpa padding horizontal menjadi 24. Jarak heading bawah 22 dan gap antar elemen heading 12. Komponen menggunakan antara lain margin/padding 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 27, 32, dan 36. Contoh khusus: [UI.jsx](../../../src/components/UI.jsx), [TaskForm.jsx](../../../src/components/TaskForm.jsx), [(tabs)/home.jsx](../../../src/app/(tabs)/home.jsx), [(tabs)/calendar.jsx](../../../src/app/(tabs)/calendar.jsx).
- **Radius:** 4, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 24, dan 29. Kartu default 18; tombol 15; input 14; chip/status badge 20. Variasi layar: [UI.jsx](../../../src/components/UI.jsx), [TaskCard.jsx](../../../src/components/TaskCard.jsx), [(tabs)/calendar.jsx](../../../src/app/(tabs)/calendar.jsx), [(tabs)/profile.jsx](../../../src/app/(tabs)/profile.jsx), [(auth)/login.jsx](../../../src/app/(auth)/login.jsx).
- **Border:** kartu default 1, input 1, chip 1, tombol outline/danger 1, tab bar atas 1, garis detail 1 (kecuali baris terakhir 0). Umumnya memakai `C.border`; tombol danger memakai `C.dangerBorder`. Sumber: [UI.jsx](../../../src/components/UI.jsx), [theme.js](../../../src/constants/theme.js), [task/[id].jsx](../../../src/app/task/[id].jsx), [(tabs)/_layout.jsx](../../../src/app/(tabs)/_layout.jsx).
- **Elevasi/bayangan:** `elevation: 10` hanya ditemukan pada tab bar di [(tabs)/_layout.jsx](../../../src/app/(tabs)/_layout.jsx). Tidak ditemukan deklarasi `shadow*` pada komponen/layar yang diperiksa.
- **Ukuran kontrol/area interaksi:** tombol bersama `minHeight: 52`; tombol teks `minWidth: 48`, `minHeight: 48`; tombol ikon minimal 48×48; input row `minHeight: 54` dengan input minimal 48; input multiline `minHeight: 112` dengan field `minHeight: 102`; chip minimal 48×48; tombol tambah daftar minimal 48; tombol hapus pencarian minimal 48×48; navigasi bulan kalender 48×48; sel tanggal 48×48 dengan lingkaran tanggal 34×34. Grid kalender selebar 336 dan dapat digeser horizontal. Tab bar tinggi 68; area ikon detail dekoratif 34×34. Sumber: [UI.jsx](../../../src/components/UI.jsx), [(tabs)/tasks.jsx](../../../src/app/(tabs)/tasks.jsx), [(tabs)/calendar.jsx](../../../src/app/(tabs)/calendar.jsx), [(tabs)/_layout.jsx](../../../src/app/(tabs)/_layout.jsx), [task/[id].jsx](../../../src/app/task/[id].jsx).

### Ikon

- Library: `Ionicons` dari `@expo/vector-icons`, dipakai di komponen dan layar. Ikon tombol `Button` berukuran 18; EmptyState 27; badge 12; tab 21; ukuran lain ditentukan per layar, antara lain 13, 16, 17, 18, 19, 23, 24, 25, 26, 37, dan 40. Sumber: [UI.jsx](../../../src/components/UI.jsx), [TaskCard.jsx](../../../src/components/TaskCard.jsx), [(tabs)/_layout.jsx](../../../src/app/(tabs)/_layout.jsx), [(tabs)/home.jsx](../../../src/app/(tabs)/home.jsx), [(tabs)/profile.jsx](../../../src/app/(tabs)/profile.jsx).
- Tab bar memilih nama ikon pasangan filled/outline berdasarkan `focused` (misalnya `home`/`home-outline`, `person`/`person-outline`). Di tempat lain outline dan filled dipilih sesuai fungsi, misalnya `folder-outline`, `calendar-outline`, `checkmark-circle`, dan `flag`. Tidak ditemukan satu aturan filled/outline yang diterapkan konsisten ke semua komponen.
- Ikon tambah pada header daftar, kontrol kalender, serta beberapa aksi tidak memiliki teks visual di dekat ikon. [tasks.jsx](../../../src/app/(tabs)/tasks.jsx), [calendar.jsx](../../../src/app/(tabs)/calendar.jsx).

### Komponen dan pola pemakaian

| Komponen/pola | Kegunaan, props, varian, state yang ditemukan |
|---|---|
| `Page` | Pembungkus layar aman: `children`, `contentStyle`; SafeAreaView tepi atas/kiri/kanan, KeyboardAvoidingView (iOS `padding`, Android `height`), dan ScrollView dengan padding default, keyboard persist taps, scrollbar disembunyikan. Konten maksimal 640 lebar. Override konten dipakai pada layar autentikasi. [UI.jsx](../../../src/components/UI.jsx) |
| `Heading` | Judul/subjudul dan area trailing: `{ title, subtitle, right }`. `subtitle` opsional; `right` dipakai untuk aksi tambah atau “Lihat semua”. [UI.jsx](../../../src/components/UI.jsx), [(tabs)/tasks.jsx](../../../src/app/(tabs)/tasks.jsx), [(tabs)/home.jsx](../../../src/app/(tabs)/home.jsx) |
| `Button` | Aksi tekan: `{ title, onPress, outline=false, icon, iconSize=18, iconColor, style, danger=false, textButton=false, iconOnly=false, disabled=false, loading=false, loadingText, accessibilityLabel, accessibilityHint, hitSlop }`. Varian solid/default, outline, danger, dan teks; ikon opsional. Tombol teks minimal 48×48 dan tombol ikon minimal 48×48. Pressed dan disabled memakai opacity `.76`; loading menampilkan `ActivityIndicator` dan `accessibilityState` busy. Label screen reader default ke `title`, dapat dioverride. [UI.jsx](../../../src/components/UI.jsx), [TaskForm.jsx](../../../src/components/TaskForm.jsx) |
| `Field` | Input berlabel: `{ label, value, onChangeText, placeholder, secureTextEntry, multiline, keyboardType, right, accessibilityLabel, accessibilityHint, ...props }`. Label terlihat dan `accessibilityLabel` default ke label. [UI.jsx](../../../src/components/UI.jsx) |
| `Chip` | Pilihan/filter: `{ label, active, onPress, color, accessibilityLabel }`. Minimal 48×48. Aktif memakai `color` atau `C.primary`, teks putih; tidak aktif memakai permukaan putih dan teks muted. Role button dan state selected diumumkan. Pressed `.76`. [UI.jsx](../../../src/components/UI.jsx), [TaskForm.jsx](../../../src/components/TaskForm.jsx), [(tabs)/tasks.jsx](../../../src/app/(tabs)/tasks.jsx) |
| `Card` | Permukaan dengan `{ children, style, onPress, accessibilityLabel, accessibilityHint }`; `onPress` opsional menjadikan kartu button yang memakai feedback `.76`. [UI.jsx](../../../src/components/UI.jsx) |
| `Label` | Label bagian: `{ children, style }`; dipakai untuk kategori, prioritas, status dalam form. [UI.jsx](../../../src/components/UI.jsx), [TaskForm.jsx](../../../src/components/TaskForm.jsx) |
| `EmptyState` | Tampilan kosong/masalah/loading: `{ icon='file-tray-outline', title, description, action, loading=false }`; loading mengganti ikon dengan indikator dan mengumumkan status pemuatan. [UI.jsx](../../../src/components/UI.jsx), [(tabs)/home.jsx](../../../src/app/(tabs)/home.jsx), [(tabs)/tasks.jsx](../../../src/app/(tabs)/tasks.jsx), [(tabs)/calendar.jsx](../../../src/app/(tabs)/calendar.jsx), [(tabs)/categories.jsx](../../../src/app/(tabs)/categories.jsx) |
| `TaskCard` | Kartu tugas tekan: `{ task, onPress, compact=false }`. `compact` menyembunyikan deskripsi dan deadline; status dan prioritas tetap tampil. Judul/deskripsi membungkus sesuai ruang yang tersedia. Interaksi memakai `Card` dan pressed opacity `.76`; label/hint aksesibilitas menyebut tugas dalam bahasa Indonesia. [TaskCard.jsx](../../../src/components/TaskCard.jsx) |
| `StatusBadge` | Badge status atau prioritas: `{ value, priority=false }`. Memilih warna/ikon dari nilai; nilai tak dikenal memakai muted. Teks badge memakai `C.text`, ikon memakai warna status; prioritas menampilkan teks tambahan “priority”. [TaskCard.jsx](../../../src/components/TaskCard.jsx) |
| `TaskForm` | Form tambah/edit: `{ initial, submitLabel, onSubmit }`; nilai awal kategori pertama, priority default Medium, status To Do, deadline hari lokal. State untuk tiap field dan `submitting`; ref mencegah submit ganda; tombol disabled/loading menampilkan “Menyimpan...”. Validasi kosong/tanggal memunculkan dialog bersama. [TaskForm.jsx](../../../src/components/TaskForm.jsx) |
| `DialogProvider` / `useAppAlert` | Dialog berjudul, pesan, antrean dialog, tombol berurutan, varian cancel/destructive, dan API `showAlert(title, message, buttons)`. Tombol cancel ditampilkan outline dan destructive memakai danger. Dialog menggunakan React Native `Modal`, bukan `Alert.alert`. Dialog validasi login berhasil tampil di browser; alur aplikasi penuh dan konfirmasi hapus belum dapat diuji karena bundle Expo SQLite Web gagal menemukan `wa-sqlite.wasm`. [UI.jsx](../../../src/components/UI.jsx), [root _layout.jsx](../../../src/app/_layout.jsx) |
| Pola profil `row` | Baris kartu tekan dengan ikon, judul, chevron; fungsi lokal di layar, bukan komponen bersama. [profile.jsx](../../../src/app/(tabs)/profile.jsx) |
| Pola dashboard `stats`/progress | Kartu statistik dan progress dengan warna, ikon, nilai dinamis; dibentuk langsung di layar. [home.jsx](../../../src/app/(tabs)/home.jsx) |
| Pola kategori | Kartu kategori dengan ikon/warna per indeks, jumlah selesai, progress bar dan navigasi ke filter tugas. [categories.jsx](../../../src/app/(tabs)/categories.jsx) |
| Pola kalender | Kartu kalender bulanan, tombol navigasi 48×48, grid tanggal 48×48 dengan lebar 336 dan gulir horizontal, titik penanda tugas, dan TaskCard compact. Tanggal memiliki role, label, hint, dan state terpilih. Kontrol tanggal tidak memakai komponen UI bersama. [calendar.jsx](../../../src/app/(tabs)/calendar.jsx) |
| Pola pencarian/filter | TextInput pencarian, chip status horizontal, chip kategori wrap; state lokal `search`, `filter`, `category`. [tasks.jsx](../../../src/app/(tabs)/tasks.jsx) |
| Pola navigasi | Expo Router Stack dan Tabs; judul tab memakai bahasa Indonesia (`Beranda`, `Tugas`, `Kalender`, `Kategori`, `Profil`). [tabs/_layout.jsx](../../../src/app/(tabs)/_layout.jsx), [root _layout.jsx](../../../src/app/_layout.jsx), [auth/_layout.jsx](../../../src/app/(auth)/_layout.jsx) |

### Interaksi dan feedback

- **Pressed/disabled:** komponen Button, Chip, Card interaktif, TaskCard, kartu kategori, dan tanggal kalender memakai opacity `.76`. Button disabled/loading tidak menjalankan handler; state disabled/busy diekspos ke screen reader. [UI.jsx](../../../src/components/UI.jsx), [TaskCard.jsx](../../../src/components/TaskCard.jsx), [(tabs)/calendar.jsx](../../../src/app/(tabs)/calendar.jsx), [(tabs)/categories.jsx](../../../src/app/(tabs)/categories.jsx).
- **Loading:** layar berdata tugas memakai EmptyState loading yang seragam; TaskForm menampilkan indikator di Button dan mencegah submit berulang. [home.jsx](../../../src/app/(tabs)/home.jsx), [(tabs)/tasks.jsx](../../../src/app/(tabs)/tasks.jsx), [(tabs)/categories.jsx](../../../src/app/(tabs)/categories.jsx), [(tabs)/calendar.jsx](../../../src/app/(tabs)/calendar.jsx), [TaskForm.jsx](../../../src/components/TaskForm.jsx).
- **Error:** dashboard, daftar tugas, kategori, kalender, detail, dan edit memakai EmptyState error dengan pesan dari context; validasi/aksi menggunakan dialog bersama. [home.jsx](../../../src/app/(tabs)/home.jsx), [(tabs)/tasks.jsx](../../../src/app/(tabs)/tasks.jsx), [(tabs)/categories.jsx](../../../src/app/(tabs)/categories.jsx), [(tabs)/calendar.jsx](../../../src/app/(tabs)/calendar.jsx), [task/[id].jsx](../../../src/app/task/[id].jsx), [task/edit/[id].jsx](../../../src/app/task/edit/[id].jsx).
- **Kosong:** `EmptyState` memberi ikon, judul, deskripsi, action opsional. Digunakan untuk task, hasil pencarian, kalender, kategori, dan dashboard. [UI.jsx](../../../src/components/UI.jsx).
- **Dialog konfirmasi/validasi:** semua dialog menggunakan `DialogProvider`; tombol Batal berada sebelum Hapus, dan Hapus memakai varian destructive. Dialog menggunakan `Modal` dan tidak memanggil `Alert.alert`. Dialog validasi login telah tampil di browser; konfirmasi hapus Web belum teruji karena bundling Expo SQLite Web gagal mencari `wa-sqlite.wasm`. Kegagalan tambah/ubah/hapus menjelaskan bahwa perubahan belum tersimpan. [UI.jsx](../../../src/components/UI.jsx), [task/[id].jsx](../../../src/app/task/[id].jsx), [task/add.jsx](../../../src/app/task/add.jsx), [task/edit/[id].jsx](../../../src/app/task/edit/[id].jsx), [(auth)/login.jsx](../../../src/app/(auth)/login.jsx), [(auth)/register.jsx](../../../src/app/(auth)/register.jsx), [(auth)/forgot-password.jsx](../../../src/app/(auth)/forgot-password.jsx), [(tabs)/profile.jsx](../../../src/app/(tabs)/profile.jsx).

### Inkonsistensi dan risiko yang terlihat dari source

- Nilai pressed yang digunakan bersama `.76`; tanggal kalender menggunakan style pressed yang sama. Kontrol tanggal masih memakai Pressable khusus agar bentuk grid kalender tetap dipertahankan.
- Beberapa nilai UI masih berbahasa Inggris, termasuk status tugas (`To Do`, `In Progress`, `Completed`) dan teks visual “priority” pada badge. Label tab kini berbahasa Indonesia. [tabs/_layout.jsx](../../../src/app/(tabs)/_layout.jsx), [TaskCard.jsx](../../../src/components/TaskCard.jsx).
- Field form dan pencarian memiliki label visual dan nama aksesibilitas; pencarian memakai role `search`. Tombol ikon pencarian dan navigasi bulan memiliki `accessibilityLabel`; setiap tanggal mempunyai label, hint, dan state terpilih. [UI.jsx](../../../src/components/UI.jsx), [(tabs)/tasks.jsx](../../../src/app/(tabs)/tasks.jsx), [(tabs)/calendar.jsx](../../../src/app/(tabs)/calendar.jsx).
- Nilai judul/isi/caption bervariasi; tidak ada skala tipografi bernama atau deklarasi font yang diterapkan bersama.
- Konten `Page` dibatasi lebar maksimum 640; ukuran teks mengikuti font scaling platform. Judul/deskripsi TaskCard membungkus dan nilai detail dapat menyusut/membungkus. Hasil uji viewport web dan keterbatasan uji perangkat dicatat pada laporan audit TASK-03.
- `Page` memakai KeyboardAvoidingView dan ScrollView agar form dapat digeser saat keyboard muncul; keyboard virtual iOS/Android tetap perlu diverifikasi pada perangkat.
- `Button` menampilkan disabled/loading menggunakan pressed opacity `.76`; perbedaan state warna/opacity khusus tidak ditambahkan.

## Usulan, menunggu persetujuan tim

- Kontras token `C.border` masih rendah untuk garis tepi/pemisah. Kandidat `#8E9098` mencapai rasio kontras yang dicatat pada laporan audit, tetapi belum diterapkan karena belum mendapat persetujuan perubahan warna.
- `C.danger` pada latar `C.dangerPale` memiliki rasio 4.11:1; kandidat penggunaan teks `C.text` dan perubahan lain tercatat pada laporan audit, belum diterapkan.
- `C.progressTrack` terhadap putih memiliki rasio 2.75:1; kandidat `#7686E8` mencapai 3.31:1 terhadap putih dan 1.45:1 terhadap `C.primary`, belum diterapkan karena belum mendapat persetujuan.
- Pengujian keyboard virtual, font sistem besar, VoiceOver, dan TalkBack pada perangkat fisik tetap diperlukan.

Perubahan yang disetujui untuk TASK-03 menerapkan nilai warna yang disepakati, target kontrol minimal 48 px, lebar konten maksimum 640 px, dan keyboard avoidance. Tidak ada skala spacing atau font baru yang dibuat.

## Status acceptance criteria MOD-07-TASK-01

Status di bawah berdasarkan source dan dokumentasi ini; bukan klaim bahwa UI sudah diuji pada perangkat.

| Kriteria | Status | Bukti/catatan |
|---|---|---|
| Brand guide memakai nilai yang ditemukan atau disepakati tim | **Terpenuhi untuk dokumentasi** | Nilai yang tercantum berasal dari `theme.js`, seluruh komponen/layar yang diperiksa, dan `app.json`; variasi dicatat tanpa memilih nilai kanonis. Belum ada nilai baru yang disepakati tim. |
| Komponen sejenis memiliki perilaku dan gaya konsisten | **Diperbaiki di source; belum diuji manual** | Feedback pressed diseragamkan, state tombol dan dialog dibuat bersama, dan layar data memakai pola loading/error EmptyState yang sama. |
| Tombol dan input memiliki label yang jelas | **Terpenuhi di source; perlu verifikasi screen reader** | Field memiliki label visual dan accessibilityLabel; kontrol tombol memperoleh label dari judul atau accessibilityLabel eksplisit. |
| Layout penting dapat digunakan pada ukuran layar yang didukung | **Belum diuji di perangkat** | Source menetapkan portrait dan mendukung tablet di `app.json`; tidak ada hasil uji pada ukuran layar/perangkat. Risiko layar kecil dicatat di atas. |

Kriteria terkait perilaku konsistensi, label, dan layout perlu ditangani/diverifikasi pada task implementasi atau pengujian berikutnya. Task ini hanya menghasilkan dokumentasi.
