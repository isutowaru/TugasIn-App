# Brand Guide TugasInn — UI saat ini

Dokumen ini mencatat implementasi yang ditemukan pada source saat diperiksa. Ini adalah inventarisasi, bukan standar desain baru. Nilai yang berbeda tetap ditampilkan sebagai variasi/inkonsistensi.

## Ditemukan di kode

### Cakupan dan sumber

Inventarisasi meliputi seluruh file di `src/components/` dan `src/app/`, serta konfigurasi [app.json](../../../app.json) dan token [theme.js](../../../src/constants/theme.js). Sumber tiap komponen dan layar ditautkan pada bagian terkait.

### Warna

Token `C` di `src/constants/theme.js`:

| Nama | Hex | Fungsi yang tampak dari pemakaian | Contoh |
|---|---|---|---|
| `primary` | `#536DFE` | Warna aksen/aksi utama dan status aktif | Tombol utama, tab aktif, tanggal terpilih, kategori Kuliah — [UI.jsx](../../../src/components/UI.jsx), [(tabs)/_layout.jsx](../../../src/app/(tabs)/_layout.jsx), [(tabs)/calendar.jsx](../../../src/app/(tabs)/calendar.jsx), [(tabs)/categories.jsx](../../../src/app/(tabs)/categories.jsx) |
| `bg` | `#F7F8FC` | Latar layar | `Page` dan latar Stack — [UI.jsx](../../../src/components/UI.jsx), [_layout.jsx](../../../src/app/_layout.jsx) |
| `white` | `#FFFFFF` | Permukaan dan teks di atas aksen | Kartu, tombol utama, teks progress — [UI.jsx](../../../src/components/UI.jsx), [(tabs)/home.jsx](../../../src/app/(tabs)/home.jsx) |
| `text` | `#20243A` | Teks utama | Judul, isi, label — [UI.jsx](../../../src/components/UI.jsx) |
| `muted` | `#8991A7` | Teks sekunder, placeholder, ikon netral | Subtitle, deadline, tab tidak aktif — [UI.jsx](../../../src/components/UI.jsx), [(tabs)/_layout.jsx](../../../src/app/(tabs)/_layout.jsx) |
| `border` | `#E8EAF2` | Garis tepi dan pemisah | Kartu, input, tab bar, baris detail — [UI.jsx](../../../src/components/UI.jsx), [task/[id].jsx](../../../src/app/task/[id].jsx), [(tabs)/_layout.jsx](../../../src/app/(tabs)/_layout.jsx) |
| `success` | `#22A06B` | Warna keberhasilan/penyelesaian | Statistik Selesai, status Completed, kategori Pekerjaan — [(tabs)/home.jsx](../../../src/app/(tabs)/home.jsx), [TaskCard.jsx](../../../src/components/TaskCard.jsx), [(tabs)/categories.jsx](../../../src/app/(tabs)/categories.jsx) |
| `warning` | `#F5A524` | Status To Do dan prioritas Medium | Badge dan opsi status/prioritas — [TaskCard.jsx](../../../src/components/TaskCard.jsx), [TaskForm.jsx](../../../src/components/TaskForm.jsx) |
| `danger` | `#E45B67` | Aksi berbahaya/prioritas High dan kategori Pribadi | Tombol hapus, badge, kategori — [UI.jsx](../../../src/components/UI.jsx), [TaskCard.jsx](../../../src/components/TaskCard.jsx), [(tabs)/categories.jsx](../../../src/app/(tabs)/categories.jsx) |
| `pale` | `#EEF0FF` | Latar aksen pucat | Ikon EmptyState, profil, dan detail — [UI.jsx](../../../src/components/UI.jsx), [(tabs)/profile.jsx](../../../src/app/(tabs)/profile.jsx), [task/[id].jsx](../../../src/app/task/[id].jsx) |
| `surface` | `#F0F2F8` | Permukaan sekunder | Navigasi kalender dan jalur progress kategori — [(tabs)/calendar.jsx](../../../src/app/(tabs)/calendar.jsx), [(tabs)/categories.jsx](../../../src/app/(tabs)/categories.jsx) |
| `purple` | `#8854D0` | Aksen kategori Organisasi | [(tabs)/categories.jsx](../../../src/app/(tabs)/categories.jsx) |

Warna kategori yang benar-benar dipetakan pada layar Kategori:

| Kategori | Warna |
|---|---|
| Kuliah | `C.primary` — `#536DFE` |
| Pribadi | `C.danger` — `#E45B67` |
| Organisasi | `C.purple` — `#8854D0` |
| Pekerjaan | `C.success` — `#22A06B` |

Pemetaan berasal dari urutan `categories` dan array `info` yang sejajar berdasarkan indeks di [theme.js](../../../src/constants/theme.js) dan [(tabs)/categories.jsx](../../../src/app/(tabs)/categories.jsx). Tidak ada token warna per kategori.

Warna prioritas: `High` memakai `C.danger` (`#E45B67`), `Medium` memakai `C.warning` (`#F5A524`), dan `Low` memakai `C.success` (`#22A06B`). Status tugas: `To Do` memakai `C.warning`, `In Progress` memakai `C.primary`, dan `Completed` memakai `C.success`; status tak dikenal jatuh ke `C.muted`. Warna-warna ini dirakit di [theme.js](../../../src/constants/theme.js), [TaskCard.jsx](../../../src/components/TaskCard.jsx), dan [TaskForm.jsx](../../../src/components/TaskForm.jsx). Badge menggunakan latar `${color}18` (alpha heksadesimal `18`), bukan token solid tersendiri.

Warna literal di luar `theme.js`:

| Nilai | Pemakaian | Sumber |
|---|---|---|
| `#FFF1F2` | Latar tombol danger | [UI.jsx](../../../src/components/UI.jsx) |
| `#F8D5D9` | Border tombol danger | [UI.jsx](../../../src/components/UI.jsx) |
| `#E4E8FF` | Teks di kartu progress dashboard | [(tabs)/home.jsx](../../../src/app/(tabs)/home.jsx) |
| `rgba(255,255,255,0.16)` | Latar ikon di kartu progress | [(tabs)/home.jsx](../../../src/app/(tabs)/home.jsx) |
| `#8294FF` | Jalur progress dashboard | [(tabs)/home.jsx](../../../src/app/(tabs)/home.jsx) |
| `transparent` | Latar tanggal kalender yang tidak dipilih | [(tabs)/calendar.jsx](../../../src/app/(tabs)/calendar.jsx) |
| `#E6F4FE` | Latar adaptive icon Android, konfigurasi app (bukan token UI layar) | [app.json](../../../app.json) |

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
| Chip | 12/`700`; [UI.jsx](../../../src/components/UI.jsx) |
| Badge | 10/`800`; [TaskCard.jsx](../../../src/components/TaskCard.jsx) |
| Caption/meta | Ditemukan ukuran 10, 11, 12, dan 13; weight yang dipakai antara lain `600`, `700`, `800`; tab label 10/`700`; [(tabs)/home.jsx](../../../src/app/(tabs)/home.jsx), [(tabs)/calendar.jsx](../../../src/app/(tabs)/calendar.jsx), [(tabs)/profile.jsx](../../../src/app/(tabs)/profile.jsx), [(tabs)/_layout.jsx](../../../src/app/(tabs)/_layout.jsx), [TaskCard.jsx](../../../src/components/TaskCard.jsx) |
| Progress dashboard | Angka 31/`900`, simbol `%` 17, teks “selesai” 13/`500`; [(tabs)/home.jsx](../../../src/app/(tabs)/home.jsx) |

Weight literal yang ditemukan: `500`, `600`, `700`, `800`, `900`. Line-height eksplisit: 18, 19, 20, 22, dan 31. Letter spacing eksplisit: `-0.5` pada `Heading`, `0.7` pada label PREFERENSI. Nilai berulang dan variasi per layar bukan token bersama.

**Inkonsistensi tipografi:** judul besar mempunyai ukuran 22, 23, 25, 26, 27, dan 29 (serta 25 dengan weight 800 atau 900). Isi/deskripsi memakai ukuran 12, 13, dan 14. Teks dengan peran serupa tidak semuanya menetapkan line-height/weight. Tidak dipilih satu nilai kanonis.

### Spacing, bentuk, garis, elevasi, dan kontrol

Angka berikut adalah nilai yang ditemukan di source, bukan skala spacing resmi.

- **Page dan kelompok:** `Page` memakai padding 20, padding bawah 36; halaman auth menimpa padding horizontal menjadi 24. Jarak heading bawah 22 dan gap antar elemen heading 12. Komponen menggunakan antara lain margin/padding 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 27, 32, dan 36. Contoh khusus: [UI.jsx](../../../src/components/UI.jsx), [TaskForm.jsx](../../../src/components/TaskForm.jsx), [(tabs)/home.jsx](../../../src/app/(tabs)/home.jsx), [(tabs)/calendar.jsx](../../../src/app/(tabs)/calendar.jsx).
- **Radius:** 4, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 24, dan 29. Kartu default 18; tombol 15; input 14; chip/status badge 20. Variasi layar: [UI.jsx](../../../src/components/UI.jsx), [TaskCard.jsx](../../../src/components/TaskCard.jsx), [(tabs)/calendar.jsx](../../../src/app/(tabs)/calendar.jsx), [(tabs)/profile.jsx](../../../src/app/(tabs)/profile.jsx), [(auth)/login.jsx](../../../src/app/(auth)/login.jsx).
- **Border:** kartu default 1, input 1, chip 1, tombol outline/danger 1, tab bar atas 1, garis detail 1 (kecuali baris terakhir 0). Umumnya memakai `C.border`; pengecualian danger memakai literal. Sumber: [UI.jsx](../../../src/components/UI.jsx), [task/[id].jsx](../../../src/app/task/[id].jsx), [(tabs)/_layout.jsx](../../../src/app/(tabs)/_layout.jsx).
- **Elevasi/bayangan:** `elevation: 10` hanya ditemukan pada tab bar di [(tabs)/_layout.jsx](../../../src/app/(tabs)/_layout.jsx). Tidak ditemukan deklarasi `shadow*` pada komponen/layar yang diperiksa.
- **Ukuran kontrol/area interaksi:** tombol bersama `minHeight: 52`; input `minHeight: 54`; input multiline `minHeight: 112` dengan field `minHeight: 102`; pencarian tinggi 52; tombol tambah daftar 44×44; kontrol navigasi kalender 36×36; sel tanggal 44 tinggi dengan lingkaran tanggal 34×34; tab bar tinggi 68; area ikon detail 34×34. `hitSlop` kalender 10 dan tombol hapus pencarian 8. Sumber: [UI.jsx](../../../src/components/UI.jsx), [(tabs)/tasks.jsx](../../../src/app/(tabs)/tasks.jsx), [(tabs)/calendar.jsx](../../../src/app/(tabs)/calendar.jsx), [(tabs)/_layout.jsx](../../../src/app/(tabs)/_layout.jsx), [task/[id].jsx](../../../src/app/task/[id].jsx).

### Ikon

- Library: `Ionicons` dari `@expo/vector-icons`, dipakai di komponen dan layar. Ikon tombol `Button` berukuran 18; EmptyState 27; badge 12; tab 21; ukuran lain ditentukan per layar, antara lain 13, 16, 17, 18, 19, 23, 24, 25, 26, 37, dan 40. Sumber: [UI.jsx](../../../src/components/UI.jsx), [TaskCard.jsx](../../../src/components/TaskCard.jsx), [(tabs)/_layout.jsx](../../../src/app/(tabs)/_layout.jsx), [(tabs)/home.jsx](../../../src/app/(tabs)/home.jsx), [(tabs)/profile.jsx](../../../src/app/(tabs)/profile.jsx).
- Tab bar memilih nama ikon pasangan filled/outline berdasarkan `focused` (misalnya `home`/`home-outline`, `person`/`person-outline`). Di tempat lain outline dan filled dipilih sesuai fungsi, misalnya `folder-outline`, `calendar-outline`, `checkmark-circle`, dan `flag`. Tidak ditemukan satu aturan filled/outline yang diterapkan konsisten ke semua komponen.
- Ikon tambah pada header daftar, kontrol kalender, serta beberapa aksi tidak memiliki teks visual di dekat ikon. [tasks.jsx](../../../src/app/(tabs)/tasks.jsx), [calendar.jsx](../../../src/app/(tabs)/calendar.jsx).

### Komponen dan pola pemakaian

| Komponen/pola | Kegunaan, props, varian, state yang ditemukan |
|---|---|
| `Page` | Pembungkus layar aman: `children`, `contentStyle`; SafeAreaView tepi atas/kiri/kanan dan ScrollView dengan padding default, keyboard persist taps, scrollbar disembunyikan. Override konten dipakai pada layar autentikasi. [UI.jsx](../../../src/components/UI.jsx) |
| `Heading` | Judul/subjudul dan area trailing: `{ title, subtitle, right }`. `subtitle` opsional; `right` dipakai untuk aksi tambah atau “Lihat semua”. [UI.jsx](../../../src/components/UI.jsx), [(tabs)/tasks.jsx](../../../src/app/(tabs)/tasks.jsx), [(tabs)/home.jsx](../../../src/app/(tabs)/home.jsx) |
| `Button` | Aksi tekan: `{ title, onPress, outline=false, icon, style, danger=false }`. Varian default, outline, danger; ikon opsional. `pressed` menurunkan opacity menjadi `.76`. Tidak memiliki prop disabled/loading; layar dapat memasok `onPress` undefined ketika submit berlangsung. [UI.jsx](../../../src/components/UI.jsx), [TaskForm.jsx](../../../src/components/TaskForm.jsx) |
| `Field` | Input berlabel: `{ label, value, onChangeText, placeholder, secureTextEntry, multiline, keyboardType, right, ...props }`. `right` untuk konten trailing; props lain diteruskan ke `TextInput`. Tidak memiliki state error/fokus/disabled khusus. [UI.jsx](../../../src/components/UI.jsx) |
| `Chip` | Pilihan/filter: `{ label, active, onPress, color }`. Aktif memakai `color` atau `C.primary`, teks putih; tidak aktif memakai permukaan putih dan teks muted; pressed `.76`. [UI.jsx](../../../src/components/UI.jsx), [TaskForm.jsx](../../../src/components/TaskForm.jsx), [(tabs)/tasks.jsx](../../../src/app/(tabs)/tasks.jsx) |
| `Card` | Permukaan dengan `{ children, style, onPress }`; `onPress` opsional membuat kartu dapat ditekan dengan feedback `.76`. [UI.jsx](../../../src/components/UI.jsx) |
| `Label` | Label bagian: `{ children, style }`; dipakai untuk kategori, prioritas, status dalam form. [UI.jsx](../../../src/components/UI.jsx), [TaskForm.jsx](../../../src/components/TaskForm.jsx) |
| `EmptyState` | Tampilan kosong/masalah: `{ icon='file-tray-outline', title, description, action }`; deskripsi dan action opsional. Dipakai untuk tidak ada data, hasil filter kosong, dan error dashboard. [UI.jsx](../../../src/components/UI.jsx), [(tabs)/home.jsx](../../../src/app/(tabs)/home.jsx), [(tabs)/tasks.jsx](../../../src/app/(tabs)/tasks.jsx), [(tabs)/calendar.jsx](../../../src/app/(tabs)/calendar.jsx), [(tabs)/categories.jsx](../../../src/app/(tabs)/categories.jsx) |
| `TaskCard` | Kartu tugas tekan: `{ task, onPress, compact=false }`. `compact` menyembunyikan deskripsi dan deadline; status dan prioritas tetap tampil. Judul/deskripsi dibatasi satu baris. Pressed opacity `.78`. [TaskCard.jsx](../../../src/components/TaskCard.jsx) |
| `StatusBadge` | Badge status atau prioritas: `{ value, priority=false }`. Memilih warna dan ikon dari nilai; nilai tak dikenal memakai muted. Prioritas menampilkan teks tambahan “priority”. [TaskCard.jsx](../../../src/components/TaskCard.jsx) |
| `TaskForm` | Form tambah/edit: `{ initial, submitLabel, onSubmit }`; nilai awal kategori pertama, priority default Medium, status To Do, deadline hari lokal. State untuk tiap field dan `submitting`; ref mencegah submit ganda. Validasi kosong/tanggal memunculkan Alert. [TaskForm.jsx](../../../src/components/TaskForm.jsx) |
| Pola profil `row` | Baris kartu tekan dengan ikon, judul, chevron; fungsi lokal di layar, bukan komponen bersama. [profile.jsx](../../../src/app/(tabs)/profile.jsx) |
| Pola dashboard `stats`/progress | Kartu statistik dan progress dengan warna, ikon, nilai dinamis; dibentuk langsung di layar. [home.jsx](../../../src/app/(tabs)/home.jsx) |
| Pola kategori | Kartu kategori dengan ikon/warna per indeks, jumlah selesai, progress bar dan navigasi ke filter tugas. [categories.jsx](../../../src/app/(tabs)/categories.jsx) |
| Pola kalender | Kartu kalender bulanan, tombol navigasi, grid tanggal, titik penanda tugas, dan TaskCard compact. Kontrol tanggal tidak memakai komponen UI bersama. [calendar.jsx](../../../src/app/(tabs)/calendar.jsx) |
| Pola pencarian/filter | TextInput pencarian, chip status horizontal, chip kategori wrap; state lokal `search`, `filter`, `category`. [tasks.jsx](../../../src/app/(tabs)/tasks.jsx) |
| Pola navigasi | Expo Router Stack dan Tabs; tab memakai judul berbahasa Inggris (`Home`, `Tasks`, `Calendar`, `Categories`, `Profile`). [tabs/_layout.jsx](../../../src/app/(tabs)/_layout.jsx), [root _layout.jsx](../../../src/app/_layout.jsx), [auth/_layout.jsx](../../../src/app/(auth)/_layout.jsx) |

### Interaksi dan feedback

- **Pressed:** tombol, chip dan Card bersama menggunakan opacity `.76`; TaskCard dan kartu kategori memiliki nilai `.78`. Pola Pressable lain tidak selalu menunjukkan feedback pressed eksplisit. Sumber: [UI.jsx](../../../src/components/UI.jsx), [TaskCard.jsx](../../../src/components/TaskCard.jsx), [(tabs)/categories.jsx](../../../src/app/(tabs)/categories.jsx).
- **Loading:** dashboard menampilkan `ActivityIndicator` besar berwarna primary dan teks saat `loading` dari context. Form tugas menandai `submitting` dan mencegah submit berulang, tetapi tidak menampilkan indikator loading khusus. [home.jsx](../../../src/app/(tabs)/home.jsx), [TaskForm.jsx](../../../src/components/TaskForm.jsx).
- **Error:** dashboard menampilkan `EmptyState` dengan pesan error; form dan aksi tugas memakai `Alert.alert`. Tidak ada state error visual/validasi inline pada `Field`. [home.jsx](../../../src/app/(tabs)/home.jsx), [TaskForm.jsx](../../../src/components/TaskForm.jsx), [task/add.jsx](../../../src/app/task/add.jsx), [task/edit/[id].jsx](../../../src/app/task/edit/[id].jsx), [task/[id].jsx](../../../src/app/task/[id].jsx).
- **Kosong:** `EmptyState` memberi ikon, judul, deskripsi, action opsional. Digunakan untuk task, hasil pencarian, kalender, kategori, dan dashboard. [UI.jsx](../../../src/components/UI.jsx).
- **Alert konfirmasi/validasi:** hapus tugas meminta konfirmasi; login/register dan lupa password memvalidasi lewat Alert; form tugas memeriksa judul dan deadline. [task/[id].jsx](../../../src/app/task/[id].jsx), [(auth)/login.jsx](../../../src/app/(auth)/login.jsx), [(auth)/register.jsx](../../../src/app/(auth)/register.jsx), [(auth)/forgot-password.jsx](../../../src/app/(auth)/forgot-password.jsx), [TaskForm.jsx](../../../src/components/TaskForm.jsx).

### Inkonsistensi dan risiko yang terlihat dari source

- Komponen serupa tidak seragam sepenuhnya: feedback pressed `.76` dan `.78`; beberapa tombol dibangun sebagai `Button`, sedangkan aksi lain adalah Pressable khusus. Variasi detail tercatat pada tabel komponen.
- Label navigasi tab dan sejumlah teks UI memakai bahasa Inggris sementara sebagian besar label layar/form berbahasa Indonesia. Contoh tab di [(tabs)/_layout.jsx](../../../src/app/(tabs)/_layout.jsx), filter `All` di [(tabs)/tasks.jsx](../../../src/app/(tabs)/tasks.jsx), prioritas badge “priority” di [TaskCard.jsx](../../../src/components/TaskCard.jsx).
- Field form memiliki label eksplisit, tetapi pencarian tugas hanya memiliki placeholder “Cari tugas...” tanpa label tampak. Tombol tambah daftar dan kontrol panah kalender hanya berupa ikon; source tidak menetapkan `accessibilityLabel` untuk pola-pola tersebut. [TaskForm.jsx](../../../src/components/TaskForm.jsx), [(tabs)/tasks.jsx](../../../src/app/(tabs)/tasks.jsx), [(tabs)/calendar.jsx](../../../src/app/(tabs)/calendar.jsx).
- Nilai judul/isi/caption bervariasi; tidak ada skala tipografi bernama atau deklarasi font yang diterapkan bersama.
- Layout menggunakan padding tepi statis (umumnya 20; auth 24), ukuran kontrol dan ukuran teks statis. Tidak tampak breakpoint/responsivitas berbasis lebar layar. Pada layar sempit, judul panjang, kumpulan chip kategori, teks nilai detail, atau tiga kartu statistik berdampingan berpotensi tertekan/terpotong; TaskCard membatasi judul dan deskripsi menjadi satu baris. Ini adalah risiko dari struktur kode, bukan hasil uji perangkat.
- Layar login/register menggunakan konten flex-grow yang dipusatkan vertikal bersama ScrollView; kombinasi layar pendek dan keyboard perlu diverifikasi langsung. Belum ada hasil uji perangkat dalam inventarisasi ini.
- Komponen bersama tidak memiliki gaya fokus/error/disabled konsisten. `Button` tidak mendeklarasikan state disabled; `TaskForm` menghilangkan handler selama submit tanpa perubahan tampilan disabled khusus. [UI.jsx](../../../src/components/UI.jsx), [TaskForm.jsx](../../../src/components/TaskForm.jsx).

## Usulan, menunggu persetujuan tim

Belum ada perubahan atau nilai visual yang diusulkan dalam task dokumentasi ini. Penyeragaman tipografi, pressed state, label/accessibility, feedback form, dan layout layar kecil perlu dibahas dan disetujui sebelum implementasi (ruang lingkup TASK-02/TASK-03).

## Status acceptance criteria MOD-07-TASK-01

Status di bawah berdasarkan source dan dokumentasi ini; bukan klaim bahwa UI sudah diuji pada perangkat.

| Kriteria | Status | Bukti/catatan |
|---|---|---|
| Brand guide memakai nilai yang ditemukan atau disepakati tim | **Terpenuhi untuk dokumentasi** | Nilai yang tercantum berasal dari `theme.js`, seluruh komponen/layar yang diperiksa, dan `app.json`; variasi dicatat tanpa memilih nilai kanonis. Belum ada nilai baru yang disepakati tim. |
| Komponen sejenis memiliki perilaku dan gaya konsisten | **Belum terpenuhi** | Ditemukan variasi pressed opacity, variasi gaya/ukuran per layar, dan pola aksi khusus yang tidak selalu menggunakan komponen bersama. |
| Tombol dan input memiliki label yang jelas | **Belum terpenuhi** | Field form bernama, tetapi pencarian tidak memiliki label tampak dan beberapa aksi ikon tidak memiliki label aksesibilitas di source. |
| Layout penting dapat digunakan pada ukuran layar yang didukung | **Belum diuji di perangkat** | Source menetapkan portrait dan mendukung tablet di `app.json`; tidak ada hasil uji pada ukuran layar/perangkat. Risiko layar kecil dicatat di atas. |

Kriteria terkait perilaku konsistensi, label, dan layout perlu ditangani/diverifikasi pada task implementasi atau pengujian berikutnya. Task ini hanya menghasilkan dokumentasi.
