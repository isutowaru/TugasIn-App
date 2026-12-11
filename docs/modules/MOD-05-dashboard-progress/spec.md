# MOD-05 — Dashboard & Progress — Specification

**Status:** Draft — menunggu persetujuan tim  
**Referensi:** `PRD.md`  
**Modul:** `MOD-05`

## 1. Tujuan
Memberikan ringkasan kondisi tugas dan pekerjaan yang perlu diperhatikan.

## 2. Kondisi Awal
Modul ini disusun dari source code repository yang diberikan. Implementasi saat ini harus diverifikasi kembali pada aplikasi berjalan sebelum task implementasi dimulai.

## 3. Ruang Lingkup
- Total tugas.
- Jumlah selesai dan belum selesai.
- Persentase penyelesaian.
- Daftar tugas mendatang.

## 4. Keluaran
- Ringkasan dashboard berdasarkan data aktual.
- Empty/loading/error state sesuai kebutuhan.

## 5. Kriteria Penerimaan
- [ ] Total sama dengan jumlah seluruh tugas.
- [ ] Selesai menghitung status Completed.
- [ ] Belum selesai menghitung status selain Completed.
- [ ] Persentase dibulatkan sesuai aturan PRD dan bernilai 0% jika tidak ada tugas.
- [ ] Tugas mendatang hanya memuat tugas belum selesai dan diurutkan berdasarkan deadline.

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
