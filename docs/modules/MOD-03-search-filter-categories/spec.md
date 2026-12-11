# MOD-03 — Search, Filter & Categories — Specification

**Status:** Draft — menunggu persetujuan tim  
**Referensi:** `PRD.md`  
**Modul:** `MOD-03`

## 1. Tujuan
Membantu pengguna menemukan tugas berdasarkan judul, status, dan kategori.

## 2. Kondisi Awal
Modul ini disusun dari source code repository yang diberikan. Implementasi saat ini harus diverifikasi kembali pada aplikasi berjalan sebelum task implementasi dimulai.

## 3. Ruang Lingkup
- Pencarian judul tugas.
- Filter status.
- Filter kategori.
- Kombinasi dan reset filter.
- Konsistensi kategori dan prioritas.

## 4. Keluaran
- Pencarian dan filter yang konsisten.
- Empty state untuk hasil pencarian kosong.

## 5. Kriteria Penerimaan
- [ ] Pencarian judul tidak sensitif huruf besar/kecil.
- [ ] Filter status dan kategori dapat aktif bersamaan.
- [ ] Reset filter mengembalikan daftar sesuai perilaku yang disepakati.
- [ ] Kategori dan prioritas konsisten di form, kartu, detail, dan layar terkait.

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
