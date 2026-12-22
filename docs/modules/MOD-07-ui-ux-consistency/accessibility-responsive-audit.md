# MOD-07-TASK-03 — Audit Aksesibilitas dan Responsivitas

## Cakupan dan hasil ringkas

Audit source mencakup komponen dan seluruh route di `src/app/`. Aplikasi Web diuji pada viewport portrait 320×900, 360×900, 412×900, dan 768×900 untuk 11 route (44 kombinasi). Tidak ditemukan horizontal overflow dokumen; semua kontrol interaktif terukur minimal 48×48 px. Chip status dan grid kalender tetap dapat digeser secara horizontal pada lebar yang belum cukup untuk menampilkan seluruh konten.

Uji Web tidak menggantikan pemeriksaan perangkat. Keyboard virtual, pembesaran font sistem, VoiceOver, TalkBack, dan perilaku sentuh native belum diuji pada iOS/Android.

## Tabel audit

| Layar/komponen | Temuan awal | File sumber | Prioritas | Perbaikan/hasil |
|---|---|---|---|---|
| Tombol bersama, link teks, chip, dan input | Link teks Daftar/Masuk hanya selebar 39–40 px; chip sebelumnya lebih pendek dari target sentuh; input dan tombol memiliki ukuran berbeda. | [UI.jsx](../../../src/components/UI.jsx), [(auth)/login.jsx](../../../src/app/(auth)/login.jsx), [(auth)/register.jsx](../../../src/app/(auth)/register.jsx), [(tabs)/tasks.jsx](../../../src/app/(tabs)/tasks.jsx) | Tinggi | Ukuran minimal 48 px diberlakukan pada tombol teks, ikon, chip, dan input; tombol utama tetap setinggi minimal 52 px. Uji Web setelah perubahan: tidak ada target interaktif di bawah 48×48 px pada 44 kombinasi route/viewport. |
| Kalender | Navigasi bulan 36×36 px dan tanggal 44 px tinggi; tujuh kolom membutuhkan lebar minimum 336 px. Label tanggal belum menjelaskan adanya tenggat. | [(tabs)/calendar.jsx](../../../src/app/(tabs)/calendar.jsx) | Tinggi | Navigasi dan tanggal menjadi 48×48 px. Grid 336 px dapat digeser horizontal; tanggal memakai label yang mencakup tenggat bila ada serta state `pressed` pada Web dan `selected` di React Native. |
| Pencarian/filter | Input pencarian perlu semantik pencarian tanpa menghilangkan role textbox; state chip terpilih perlu tersedia di Web. | [(tabs)/tasks.jsx](../../../src/app/(tabs)/tasks.jsx), [UI.jsx](../../../src/components/UI.jsx) | Tinggi | Pencarian memakai landmark `search`, input mempertahankan textbox dan label yang jelas. Chip mengekspos `aria-pressed`; tombol hapus pencarian 48×48 px. |
| Kartu tugas dan detail | Judul/deskripsi TaskCard dipotong menjadi satu baris; nilai detail panjang berpotensi menekan layout. | [TaskCard.jsx](../../../src/components/TaskCard.jsx), [task/[id].jsx](../../../src/app/task/[id].jsx) | Sedang | TaskCard membungkus teks; nilai detail dapat menyusut dan rata kanan. Label aksesibilitas TaskCard serta StatusBadge memakai bahasa Indonesia. |
| Semantik navigasi dan judul | Tab memakai label Inggris; judul utama tidak konsisten diekspos sebagai heading. | [(tabs)/_layout.jsx](../../../src/app/(tabs)/_layout.jsx), [UI.jsx](../../../src/components/UI.jsx), [(auth)/login.jsx](../../../src/app/(auth)/login.jsx), [(auth)/register.jsx](../../../src/app/(auth)/register.jsx), [(auth)/forgot-password.jsx](../../../src/app/(auth)/forgot-password.jsx) | Sedang | Label tab menjadi Beranda, Tugas, Kalender, Kategori, Profil. Heading layar dan judul form utama memakai role header. |
| Keyboard dan layout tablet | Page menggunakan ScrollView tetapi tidak menghindari keyboard; konten tidak memiliki batas lebar tablet. | [UI.jsx](../../../src/components/UI.jsx) | Tinggi | Page memakai KeyboardAvoidingView (iOS `padding`, Android `height`), ScrollView tetap bisa digeser, dan konten dibatasi `maxWidth: 640`. Perilaku keyboard native masih perlu uji perangkat. |
| Kontras teks/status | `C.muted` lama `#8991A7` dan teks putih pada primary lama `#536DFE` tidak mencapai 4.5:1. Teks badge memakai warna status pada tint. | [theme.js](../../../src/constants/theme.js), [TaskCard.jsx](../../../src/components/TaskCard.jsx), [(tabs)/home.jsx](../../../src/app/(tabs)/home.jsx) | Tinggi | Warna yang disetujui tim diterapkan; teks badge memakai `C.text`, teks progress memakai putih. Rasio hasil dihitung pada bagian Kontras. |

## Kontras warna

Rasio dihitung dengan rumus luminans relatif sRGB. Teks `C.muted` kini memiliki rasio 5.09:1 terhadap putih, 4.79:1 terhadap `C.bg`, dan 4.54:1 terhadap `C.surface`. Teks putih terhadap `C.primary`, `C.success`, `C.warning`, dan `C.danger` masing-masing 4.80:1, 4.51:1, 4.53:1, dan 4.52:1. Teks `C.text` di atas latar tint badge memiliki rasio 13.49–13.54:1. Perubahan ini mengikuti persetujuan palette sebelumnya.

### Ditemukan di kode, belum diubah

| Pasangan warna saat ini | Rasio | Catatan |
|---|---:|---|
| `C.border #E8EAF2` pada putih | 1.20:1 | Garis tepi/pemisah kurang kontras. |
| `C.border #E8EAF2` pada `C.bg` | 1.13:1 | Garis tepi/pemisah kurang kontras. |
| `C.danger #CF4652` pada `C.dangerPale #FFF1F2` | 4.11:1 | Teks tombol destructive belum mencapai 4.5:1. `C.text` pada latar ini 13.90:1, tetapi perubahan pemakaian warna belum disetujui. |
| `C.progressTrack #8294FF` terhadap putih | 2.75:1 | Track dan bar putih belum mencapai 3:1. Track terhadap kartu `C.primary` 1.74:1. |

### Usulan, menunggu persetujuan tim

- Border `#8E9098` menghasilkan 3.19:1 pada putih dan 3.00:1 pada `C.bg`; belum diterapkan karena warna border global menjadi lebih gelap.
- Penggunaan `C.text` untuk label tombol destructive akan menghasilkan 13.90:1 terhadap `C.dangerPale`; belum diterapkan agar perubahan gaya destructive dikonfirmasi.
- Kandidat track `#7686E8` menghasilkan 3.31:1 terhadap putih tetapi hanya 1.45:1 terhadap `C.primary`. Kandidat ini belum diterapkan; perubahan indikator mungkin memerlukan persetujuan pendekatan visual, bukan sekadar mengganti token.

## Checklist uji manual per layar

Setiap route berikut telah masuk matriks Web empat ukuran di atas. Item perangkat pada kolom terakhir masih perlu dilakukan secara manual.

| Layar | Checklist perangkat yang perlu dijalankan | Status |
|---|---|---|
| Login — [login.jsx](../../../src/app/(auth)/login.jsx) | Perbesar font sistem; fokuskan Email/Password; pastikan tombol tetap terlihat saat keyboard terbuka; periksa label dengan VoiceOver/TalkBack. | Web layout lulus; perangkat belum diuji. |
| Daftar — [register.jsx](../../../src/app/(auth)/register.jsx) | Uji empat input dengan font besar dan keyboard; periksa urutan fokus dan tombol submit. | Web layout lulus; perangkat belum diuji. |
| Lupa password — [forgot-password.jsx](../../../src/app/(auth)/forgot-password.jsx) | Fokuskan input dan tombol saat keyboard terbuka; pastikan teks instruksi membungkus. | Web layout lulus; perangkat belum diuji. |
| Beranda — [home.jsx](../../../src/app/(tabs)/home.jsx) | Uji nama panjang, kartu statistik, progress, dan TaskCard saat font sistem besar. | Web layout lulus; font sistem/perangkat belum diuji. |
| Daftar tugas — [tasks.jsx](../../../src/app/(tabs)/tasks.jsx) | Uji pencarian, tombol hapus, chip status/kategori, reset filter, dan akses keyboard ke kartu tugas. | Web layout dan ukuran kontrol lulus; screen reader native belum diuji. |
| Kalender — [calendar.jsx](../../../src/app/(tabs)/calendar.jsx) | Geser kalender pada lebar 320/360; uji navigasi bulan dan tanggal dengan TalkBack/VoiceOver; pastikan tenggat diumumkan. | Web scroll, label, state, dan ukuran lulus; perangkat belum diuji. |
| Kategori — [categories.jsx](../../../src/app/(tabs)/categories.jsx) | Fokuskan setiap kartu kategori; uji nama/jumlah kategori panjang dan pembesaran font. | Web layout lulus; perangkat belum diuji. |
| Profil — [profile.jsx](../../../src/app/(tabs)/profile.jsx) | Uji fokus pada setiap baris navigasi dan label akun dengan font besar. | Web layout lulus; perangkat belum diuji. |
| Tambah tugas — [add.jsx](../../../src/app/task/add.jsx) | Uji keyboard pada judul/deskripsi/deadline; navigasikan chip kategori/prioritas/status; pastikan tombol simpan terjangkau. | Web layout lulus; keyboard dan screen reader native belum diuji. |
| Detail tugas — [[id].jsx](../../../src/app/task/[id].jsx) | Uji judul/deskripsi/nilai panjang, urutan fokus, serta tombol edit/hapus saat font besar. | Web layout lulus; perangkat belum diuji. |
| Edit tugas — [[id].jsx](../../../src/app/task/edit/[id].jsx) | Uji seluruh field/chip dengan keyboard dan font besar; pastikan tombol ubah dapat dijangkau. | Web layout lulus; perangkat belum diuji. |

## Status acceptance criteria MOD-07

| Kriteria | Status | Bukti dan batasan |
|---|---|---|
| Brand guide menggunakan nilai yang ditemukan atau disepakati | **Terpenuhi** | Palette yang disetujui diperbarui pada [brand-guide.md](./brand-guide.md); nilai kontras yang belum disetujui dipisahkan sebagai usulan. |
| Komponen sejenis memiliki perilaku dan gaya konsisten | **Terpenuhi di source/Web; perangkat belum diuji** | Ukuran target dan semantik state diseragamkan pada komponen bersama; 44 kombinasi Web diperiksa. |
| Tombol dan input memiliki label yang jelas | **Terpenuhi di source/Web; screen reader perangkat belum diuji** | Field memiliki label; tombol ikon memiliki label; pencarian punya landmark dan textbox; chip/tanggal mengekspos state pilihan pada Web. |
| Layout penting dapat digunakan pada ukuran yang didukung | **Terpenuhi pada Web yang diuji; belum diuji di perangkat** | 11 route pada lebar 320, 360, 412, dan 768 px tanpa horizontal overflow dokumen; kontrol minimal 48×48 px. Keyboard virtual dan font sistem besar belum diuji pada perangkat. |
| Kontras warna memenuhi target | **Terpenuhi sebagian** | Teks muted, teks putih pada primary/status, dan badge telah diperbaiki. `C.border`, tombol destructive, dan progress track tetap menjadi temuan menunggu persetujuan seperti di atas. |

## Validasi yang dijalankan

- `npx expo lint` — lulus.
- `npx expo export --platform web --clear` — lulus.
- Matriks Playwright Web: 11 route × 4 viewport; tidak ada overflow horizontal dokumen atau target kontrol di bawah 48×48 px.
- Interaksi Web: kalender digeser sampai ujung, pilihan tanggal berpindah dan diumumkan sebagai `pressed`, navigasi bulan bekerja, serta state chip filter berubah.
- Tidak ada `tsconfig` maupun source TypeScript; typecheck TypeScript tidak berlaku untuk project JavaScript/JSX ini.
