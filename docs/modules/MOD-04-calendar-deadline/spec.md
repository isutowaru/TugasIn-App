# MOD-04 — Calendar & Deadline — Specification

**Status:** Draft — menunggu persetujuan tim  
**Referensi:** `PRD.md`  
**Modul:** `MOD-04`

## 1. Tujuan
Menyajikan tugas berdasarkan tanggal deadline melalui tampilan kalender.

## 2. Kondisi Awal
Modul ini disusun dari source code repository yang diberikan. Implementasi saat ini harus diverifikasi kembali pada aplikasi berjalan sebelum task implementasi dimulai.

## 3. Ruang Lingkup
- Navigasi bulan dan tahun.
- Pemilihan tanggal.
- Indikator tanggal yang memiliki tugas.
- Daftar tugas pada tanggal terpilih.
- Validasi input deadline.

## 4. Keluaran
- Kalender yang konsisten dengan data tugas.
- Daftar tugas berdasarkan tanggal terpilih.

## 5. Kriteria Penerimaan
- [ ] Jumlah hari dan posisi tanggal benar untuk bulan yang ditampilkan.
- [ ] Navigasi bulan melintasi pergantian tahun dengan benar.
- [ ] Indikator muncul pada tanggal yang memiliki tugas.
- [ ] Daftar hanya menampilkan tugas dengan deadline tanggal terpilih.
- [ ] Tanggal tanpa tugas menampilkan empty state.

## 6. Batasan
- Tidak menambahkan backend, API, atau sinkronisasi cloud.
- Tidak memperluas fitur di luar PRD tanpa persetujuan tim.
- Implementasi harus kompatibel dengan versi Expo/React Native proyek.
- Perubahan harus mengikuti struktur Expo Router yang sudah digunakan.

## 7. Definition of Done
- Seluruh acceptance criteria task terkait terpenuhi.
- Pengujian relevan dilakukan dan hasilnya dicatat.
- Tidak ada regresi pada fitur terkait.
- Pull Request menjelaskan perubahan dan menghubungkan Issue.
- PR disetujui reviewer sebelum merge.
