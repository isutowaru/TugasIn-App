# MOD-09 — Focus Mode & Group Accountability — Specification

**Status:** Draft — menunggu persetujuan tim
**Referensi:** `PRD.md`
**Modul:** `MOD-09`

## 1. Tujuan
Membantu pengguna mempertahankan fokus saat mengerjakan satu tugas dan menyediakan ringkasan akuntabilitas kelompok yang dikelola secara manual pada satu perangkat.

## 2. Kondisi Awal
Aplikasi saat ini menggunakan React Context dan `useState` untuk data tugas. Belum ada timer fokus, riwayat sesi, model kelompok, atau sinkronisasi antar pengguna. Implementasi saat ini harus diverifikasi kembali pada aplikasi berjalan sebelum task implementasi dimulai.

## 3. Ruang Lingkup
- Menentukan perilaku Focus Mode untuk tugas yang dipilih.
- Memulai, menjeda, melanjutkan, dan menyelesaikan sesi fokus.
- Menyimpan sesi fokus yang selesai secara lokal.
- Menampilkan riwayat atau ringkasan sesi fokus yang tersedia pada perangkat.
- Mengelola nama kelompok dan daftar anggota secara lokal.
- Memperbarui status akuntabilitas anggota secara manual.
- Menampilkan ringkasan akuntabilitas kelompok tanpa mengklaim sinkronisasi.

## 4. Keluaran
- Keputusan perilaku Focus Mode dan batasan akuntabilitas kelompok.
- Sesi fokus yang dapat dikontrol pengguna untuk tugas terpilih.
- Riwayat/ringkasan sesi fokus lokal.
- Ringkasan akuntabilitas kelompok lokal yang dapat diperbarui manual.
- Pesan UI yang menjelaskan bahwa data tidak tersinkronisasi antar perangkat atau anggota.

## 5. Kriteria Penerimaan
- [ ] Focus Mode hanya dapat dijalankan untuk tugas yang tersedia pada perangkat.
- [ ] Pengguna dapat memulai, menjeda, melanjutkan, dan menyelesaikan satu sesi fokus.
- [ ] Waktu sesi tidak mundur atau bertambah tanpa tindakan pengguna yang sesuai.
- [ ] Sesi selesai disimpan lokal dan dapat dibaca kembali setelah aplikasi dibuka ulang.
- [ ] Kegagalan menyimpan atau membaca sesi fokus ditangani tanpa menyebabkan aplikasi crash.
- [ ] Nama kelompok dan anggota dapat dikelola pada perangkat tanpa backend.
- [ ] Status akuntabilitas diperbarui secara manual dan tidak dianggap tersinkronisasi.
- [ ] UI tidak mengklaim adanya server kelompok, sinkronisasi real-time, atau akun anggota.

## 6. Batasan
- Tidak menambahkan backend, REST API, cloud database, atau sinkronisasi antarperangkat.
- Tidak mengasumsikan adanya server kelompok atau akun anggota.
- Tidak mengklaim kolaborasi real-time atau status anggota yang terlihat oleh pengguna lain.
- Tidak mengubah arsitektur utama aplikasi tanpa persetujuan tim.
- Implementasi harus kompatibel dengan Expo/React Native yang digunakan proyek.
- Perubahan harus mengikuti struktur Expo Router yang sudah digunakan.
- Data sesi dan kelompok bersifat lokal dan dapat hilang jika aplikasi dihapus atau data aplikasi dibersihkan.

## 7. Definition of Done
- Seluruh acceptance criteria task terkait terpenuhi.
- Pengujian relevan dilakukan dan hasilnya dicatat.
- Tidak ada regresi pada fitur terkait.
- Batasan local-first dan manual ditampilkan dengan jelas pada UI atau dokumentasi.
- Pull Request menjelaskan perubahan dan menghubungkan Issue.
- PR disetujui reviewer sebelum merge.
