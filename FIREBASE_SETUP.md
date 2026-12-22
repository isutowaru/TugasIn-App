# Menyiapkan Firebase untuk TugasIn

1. Buat atau pilih project di [Firebase Console](https://console.firebase.google.com/).
2. Buka **Authentication → Sign-in method**, aktifkan **Email/Password**, lalu simpan.
3. Di **Project settings → Your apps**, daftarkan aplikasi web (`</>`) dan salin konfigurasi Firebase.
4. Salin `.env.example` menjadi `.env.local`, lalu isi `EXPO_PUBLIC_FIREBASE_API_KEY`, `EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN`, `EXPO_PUBLIC_FIREBASE_PROJECT_ID`, dan `EXPO_PUBLIC_FIREBASE_APP_ID` dari konfigurasi tersebut. `.env.local` tidak dimasukkan ke Git.
5. Buka **Firestore Database → Create database**, pilih **Production mode**, lalu pilih lokasi database. Lokasi tidak dapat diubah setelah database dibuat.
6. Buka tab **Rules**, salin isi file [`firestore.rules`](./firestore.rules), lalu klik **Publish**. Jika rules lama sudah pernah dipasang, publikasikan ulang versi terbaru agar kategori pribadi, proyek kelompok, dan undangan dapat digunakan. Jangan gunakan rules yang mengizinkan semua pengguna membaca atau menulis seluruh database.
7. Mulai ulang Expo setelah mengisi konfigurasi dan membuat Firestore. Daftar akun dari aplikasi, atau buat akun uji melalui tab **Users** di Firebase Authentication. Password minimal 6 karakter.
8. Untuk reset password, pilih **Lupa password?** di layar masuk. Firebase mengirim tautan reset ke email; pengguna mengatur password lewat tautan tersebut, lalu masuk kembali di aplikasi. Template email dapat dilihat di **Authentication → Templates → Password reset**.
9. Agar inbox undangan bekerja, buka **Firestore Database → Indexes → Create index**. Pilih collection ID `invitations`, query scope **Collection group**, lalu tambahkan field `invitedEmail` dengan urutan **Ascending**. Konfigurasi yang sama tersedia di [`firestore.indexes.json`](./firestore.indexes.json); tunggu sampai indeks berstatus **Enabled**.

Setiap tugas disimpan di `users/{uid}/tasks/{taskId}` dan dipisahkan berdasarkan UID akun yang sedang masuk. Database Firestore harus dibuat dan rules di atas harus dipublikasikan sebelum fitur tugas dapat digunakan. Saat aplikasi versi Firestore pertama kali dijalankan, data tugas lama di SQLite lokal akan dihapus satu kali sesuai pilihan untuk mulai dari data kosong; data itu tidak disalin ke cloud.

Nama profil diperbarui pada Firebase Authentication. Menu **Pengaturan** menyediakan pengiriman link reset password untuk akun email/password, serta pintasan ke pengelolaan kategori; **Pusat bantuan** menjelaskan alur tugas, kelompok, dan penyimpanan data.

Kategori bawaan tersedia untuk semua akun. Kategori tambahan dapat dibuat dari formulir tugas pribadi atau tab **Kategori**, dan disimpan pada `users/{uid}/settings/categories`; kategori tersebut hanya dapat digunakan oleh akun pemiliknya. Kategori khusus tidak berlaku untuk tugas kelompok. Kategori tambahan dapat dihapus dari tab **Kategori** hanya jika tidak sedang dipakai oleh tugas; pindahkan tugas ke kategori lain terlebih dahulu jika masih digunakan.

Proyek kelompok dibuat dari tab **Kelompok** dan terpisah dari tugas pribadi. Pembuat dapat mengundang email akun lain; undangan muncul di aplikasi penerima setelah ia masuk dengan email tersebut dan harus diterima sebelum bergabung. Undangan tidak mengirim email otomatis. Semua anggota dapat melihat tugas proyek, tetapi hanya pembuat yang dapat membuat, mengubah, atau menghapusnya. Setiap tugas ditugaskan kepada satu anggota dan tidak memerlukan kategori. Tugas kelompok yang ditugaskan kepada akun pengguna juga muncul di Home dan kalender akun tersebut; tugas anggota lain tidak. Penerima dapat memulai tugas, menulis catatan pekerjaan, lalu mengajukannya untuk diperiksa; status baru menjadi selesai setelah pembuat menyetujuinya. Pembuat dapat mengembalikan tugas yang belum disetujui ke status **In Progress**. Catatan pengajuan boleh dikosongkan. Perubahan tugas kelompok memerlukan rules terbaru di atas. Untuk tugas kelompok lama yang belum memiliki penerima, pembuat dapat membuka tugas dan memilih anggota lalu menyimpan perubahan.

Konfigurasi Firebase untuk aplikasi klien memang tersedia di bundle aplikasi; jangan menaruh service-account key atau private key di aplikasi.
