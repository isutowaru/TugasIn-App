# MOD-06 — Profile & Offline Auth Experience — Specification

**Status:** Draft — menunggu persetujuan tim  
**Referensi:** `PRD.md`  
**Modul:** `MOD-06`

## 1. Tujuan
Membuat profil dan alur autentikasi demo konsisten dengan keputusan produk offline/local-only.

## 2. Kondisi Awal
Modul ini disusun dari source code repository yang diberikan. Implementasi saat ini harus diverifikasi kembali pada aplikasi berjalan sebelum task implementasi dimulai.

## 3. Ruang Lingkup
- Menentukan perilaku login/register pada aplikasi tanpa backend.
- Menggunakan sumber data profil lokal yang konsisten.
- Menyempurnakan atau menghilangkan aksi placeholder.
- Menjelaskan batasan forgot password demo.

## 4. Keluaran
- Keputusan perilaku autentikasi offline.
- Profil lokal yang konsisten.
- UI tidak membuat klaim layanan server yang tidak tersedia.

## 5. Kriteria Penerimaan
- [ ] Tidak ada klaim bahwa akun diverifikasi oleh server.
- [ ] Tidak ada klaim email reset benar-benar dikirim.
- [ ] Data profil yang ditampilkan memiliki sumber state yang jelas.
- [ ] Setiap aksi profil/pengaturan berfungsi sesuai spec atau tidak ditampilkan.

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
