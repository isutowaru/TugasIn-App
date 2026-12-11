# Panduan Setup GitHub Project TugasInn

## 1. Buat Project
1. Buka repository `isutowaru/TugasIn-App`.
2. Buka tab **Projects** atau halaman Projects akun/organisasi.
3. Buat project baru bernama **TugasInn — Software Development Board**.
4. Pilih tampilan Board.
5. Tambahkan field Status dengan opsi:
   - Ready
   - In Progress
   - In Review
   - Done

## 2. Buat Labels
Labels yang disarankan:
- `type: feature`
- `type: bug`
- `type: documentation`
- `type: testing`
- `priority: high`
- `priority: medium`
- `priority: low`
- `module: MOD-01`
- `module: MOD-02`
- `module: MOD-03`
- `module: MOD-04`
- `module: MOD-05`
- `module: MOD-06`
- `module: MOD-07`
- `module: MOD-08`

Gunakan label tipe, prioritas, dan modul secara bersamaan pada Issue.

## 3. Aturan Workflow
1. Spec modul harus disetujui sebelum task dibuat menjadi Issue.
2. Satu task dari `tasks.md` menjadi satu GitHub Issue.
3. Issue baru masuk ke `Ready`.
4. Saat AI Agent mulai bekerja, penanggung jawab memindahkan item ke `In Progress`.
5. Setelah implementasi selesai dan PR dibuat, pindahkan ke `In Review`.
6. Reviewer memeriksa perubahan dan acceptance criteria.
7. Jika revisi diperlukan, kembalikan ke `In Progress`.
8. Setelah PR disetujui dan di-merge, pindahkan ke `Done`.

## 4. Branch dan Pull Request
- Satu task idealnya dikerjakan pada branch terpisah.
- Contoh branch: `feat/MOD-02-TASK-01-task-form-validation`.
- PR harus merujuk Issue, misalnya `Closes #12`.
- PR berisi ringkasan perubahan, alasan, cara pengujian, dan screenshot bila perubahan UI.
- Jangan merge sebelum review dan pemeriksaan selesai.

## 5. Pembagian Tanggung Jawab
- **Leader/Product Owner:** memfasilitasi persetujuan PRD/spec, prioritas, dan pembagian modul.
- **Module Owner:** satu orang bertanggung jawab terhadap satu modul, memecah/mengawasi task, dan memvalidasi hasil AI Agent.
- **AI Agent:** mengerjakan satu Issue sesuai spec; tidak mengubah scope atau merge PR sendiri tanpa prosedur tim.
- **Reviewer:** memeriksa kesesuaian implementasi, kualitas kode, pengujian, dan regresi.

## 6. Catatan
GitHub Project adalah papan pelacakan pekerjaan. Backlog adalah daftar pekerjaan yang belum dikerjakan. GitHub Issue adalah unit pekerjaan yang dapat ditugaskan dan didiskusikan. PR adalah usulan perubahan kode untuk direview sebelum digabungkan.
