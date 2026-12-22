# MOD-10 — Overdue Deadline Focus Lock — Specification

**Status:** Disetujui
**Referensi:** `PRD.md`, `MOD-09-focus-mode-group-accountability/spec.md`
**Modul:** `MOD-10`

## 1. Tujuan

Memaksa anggota proyek kelompok untuk menyelesaikan tugasnya sebelum atau sesegera mungkin setelah deadline dengan cara mengaktifkan Mode Fokus secara otomatis dan memblokir aplikasi hiburan ketika deadline terlewat. Pemblokiran hanya dapat dibuka oleh pembuat proyek melalui persetujuan tugas.

## 2. Kondisi Awal

- MOD-09 sudah menyediakan sesi Fokus Mode manual pada [`focus.jsx`](../../../src/app/focus.jsx) dengan pemicu dari pengguna.
- Native module `focus-blocker` menyimpan satu sesi dengan `expiresAt` sehingga sesi selalu berakhir sendiri.
- Alur tugas kelompok sudah memiliki `assigneeUid`, status `To Do`, `In Progress`, `Pending Review`, `Completed`, dan `reviewGroupTask` yang hanya dapat dijalankan pembuat proyek.
- [`firestore.rules`](../../../firestore.rules) sudah melarang penerima tugas menetapkan status `Completed`.

## 3. Ruang Lingkup

- Mendeteksi tugas kelompok milik pengguna yang belum `Completed` dan sudah melewati tanggal deadline.
- Mengaktifkan pemblokiran aplikasi secara otomatis tanpa aksi pengguna.
- Menjaga pemblokiran tetap aktif ketika aplikasi TugasIn tidak sedang dibuka.
- Menyediakan layar kunci yang menjelaskan tugas penyebab blokir dan langkah penyelesaiannya.
- Melepas pemblokiran hanya ketika seluruh tugas terlambat berstatus `Completed` atau tidak lagi memenuhi syarat keterlambatan.
- Membedakan sesi fokus manual dari kunci paksa pada lapisan native.
- Menyimpan status kunci lokal agar dapat dipulihkan setelah aplikasi dibuka ulang.

## 4. Definisi Keterlambatan

Sebuah tugas kelompok dianggap terlambat apabila seluruh kondisi berikut terpenuhi:

1. `task.groupId` tersedia dan tugas berasal dari koleksi tugas kelompok.
2. `task.assigneeUid` sama dengan `uid` pengguna yang sedang masuk.
3. `task.status` bukan `Completed`.
4. `task.deadline` berformat `YYYY-MM-DD` yang valid.
5. `task.deadline` lebih kecil dari tanggal lokal perangkat saat evaluasi.

Status `To Do`, `In Progress`, dan `Pending Review` seluruhnya dihitung sebagai belum selesai. Status `Pending Review` tidak melepas kunci.

Tugas pribadi tidak pernah memicu kunci.

## 5. Perilaku Blokir

| Kejadian | Perilaku |
|---|---|
| Deadline terlewat dan data tugas diterima | Kunci aktif, paket aplikasi terblokir |
| Anggota membuka aplikasi terblokir | Overlay layar penuh muncul |
| Anggota mengajukan `Pending Review` | Kunci tetap aktif |
| Pembuat menyetujui hingga `Completed` | Kunci dilepas otomatis |
| Pembuat mengembalikan ke `In Progress` | Kunci aktif kembali |
| Pembuat memperpanjang deadline ke depan | Kunci dilepas otomatis |
| Anggota dikeluarkan dari proyek | Kunci dilepas otomatis |
| Aplikasi TugasIn tertutup | Kunci tetap aktif melalui daftar pantau native |
| Aplikasi TugasIn dibuka ulang setelah deadline | Kunci dipulihkan dari daftar pantau native |
| Izin Aksesibilitas dicabut | Overlay tidak tampil, aplikasi menampilkan peringatan |

Daftar aplikasi yang diblokir pada kunci paksa memakai preset Instagram (`com.instagram.android`), Facebook (`com.facebook.katana`), dan TikTok (`com.zhiliaoapp.musically`). Aplikasi preset hanya diblokir bila terpasang pada perangkat.

## 6. Kriteria Penerimaan

- [ ] Tugas kelompok dengan deadline yang sudah lewat dan status bukan `Completed` memicu kunci otomatis tanpa aksi pengguna.
- [ ] Pemblokiran tetap berlaku ketika aplikasi TugasIn tidak sedang dibuka.
- [ ] Status `Pending Review` tidak melepas kunci.
- [ ] Kunci hanya lepas ketika pembuat proyek menyetujui tugas atau kondisi keterlambatan tidak lagi terpenuhi.
- [ ] Penerima tugas tidak memiliki jalur UI maupun jalur data untuk melepas kunci sendiri.
- [ ] Sesi fokus manual dan kunci paksa dapat aktif bersamaan tanpa saling menghapus.
- [ ] Layar kunci menampilkan judul tugas, deadline, status terkini, dan langkah penyelesaian.
- [ ] Layar kunci menyediakan aksi memulai tugas dan mengajukan pemeriksaan sesuai status tugas.
- [ ] Kunci yang dipulihkan setelah aplikasi dibuka ulang menghasilkan tampilan yang sama.
- [ ] Kegagalan membaca atau menulis status kunci lokal ditangani tanpa crash.
- [ ] Izin Aksesibilitas yang dicabut menghasilkan peringatan bahwa perlindungan tidak aktif.
- [ ] Tugas pribadi tidak memicu kunci.

## 7. Batasan

- Pemblokiran aplikasi lain hanya tersedia pada Android development build, bukan Expo Go.
- Pengguna masih dapat mencabut izin Aksesibilitas melalui Setelan Android; aplikasi tidak dapat mencegahnya tanpa Device Owner atau akses root.
- Pelepasan kunci memerlukan koneksi internet pada perangkat anggota karena status `Completed` berasal dari Firestore.
- Data kunci bersifat lokal dan hilang bila data aplikasi dibersihkan.
- Tidak ada perubahan pada `firestore.rules`; kepemilikan persetujuan sudah ditegakkan sisi server.
- Tidak mengubah arsitektur utama aplikasi di luar penambahan provider dan service.

## 8. Definition of Done

- Seluruh kriteria penerimaan terpenuhi dan diuji pada development build Android.
- Skenario pada matriks pengujian rencana implementasi diverifikasi dan hasilnya dicatat.
- Tidak ada regresi pada sesi Fokus Mode manual.
- Batasan penegakan dijelaskan pada UI dan dokumentasi.
- Pull Request menjelaskan perubahan dan menghubungkan Issue.