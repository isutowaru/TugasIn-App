# Panduan GitHub Project TugasInn

## 1. Kondisi Aktual

- Repository resmi: `isutowaru/TugasIn-App`
- Project Board resmi: [TugasInn — Software Development Board](https://github.com/users/isutowaru/projects/1)
- Owner Project resmi: `isutowaru`
- Project number resmi: `1`
- Repository sudah terhubung ke Project resmi.
- Issue #1 sampai #31 sudah masuk ke Project resmi.
- Semua Issue berstatus GitHub `OPEN`.
- Semua item Project resmi berstatus `Todo`.
- MOD-09 terdaftar sebagai Issue #28 sampai #31.

Project Board lama milik `faradhicya` tetap dipertahankan sebagai arsip/cadangan:

- [Project Board lama](https://github.com/users/faradhicya/projects/1)

Project lama bukan lagi Project utama dan tidak boleh dijadikan acuan untuk pengelolaan aktif.

## 2. Project Resmi

Project resmi berada dalam konteks pemilik repository `isutowaru`, sehingga repository dan Project dapat terhubung secara resmi.

Nama Project:

`TugasInn — Software Development Board`

URL Project:

https://github.com/users/isutowaru/projects/1

Deskripsi Project:

`Official software development board for TugasInn, containing development tasks, module tracking, review workflow, and project progress.`

Repository terhubung:

`isutowaru/TugasIn-App`

Project resmi harus menggunakan status workflow berikut:

- `Todo`
- `In Progress`
- `In Review`
- `Done`

## 3. Pengelolaan Project dengan GitHub CLI

Pastikan akun aktif adalah pemilik repository `isutowaru` sebelum mengelola Project resmi:

```powershell
gh auth status
gh auth switch --hostname github.com --user isutowaru
```

Verifikasi Project dan repository linking:

```powershell
gh project view 1 --owner isutowaru --format json
gh project field-list 1 --owner isutowaru --format json
gh api graphql -f query='query($login:String!, $number:Int!) { user(login:$login) { projectV2(number:$number) { repositories(first:100) { totalCount nodes { nameWithOwner } } } } }' -F login=isutowaru -F number=1
```

Jika deskripsi Project perlu diperbarui:

```powershell
gh project edit 1 --owner isutowaru --description "Official software development board for TugasInn, containing development tasks, module tracking, review workflow, and project progress."
```

Jika repository perlu dihubungkan kembali:

```powershell
gh project link 1 --owner isutowaru --repo isutowaru/TugasIn-App
```

Jangan mengubah ownership repository atau memindahkan repository.

## 4. Labels Modul

Gunakan label modul berikut pada Issue:

- `MOD-01` — Local Data Persistence
- `MOD-02` — Task Management
- `MOD-03` — Search, Filter & Categories
- `MOD-04` — Calendar & Deadline
- `MOD-05` — Dashboard & Progress
- `MOD-06` — Profile & Offline Auth Experience
- `MOD-07` — UI/UX Consistency
- `MOD-08` — Testing & Documentation
- `MOD-09` — Focus Mode & Group Accountability

Gunakan label tipe sesuai pekerjaan, misalnya `type: feature`, dan jangan membuat label MOD-10.

## 5. Menghubungkan Issue dengan Project Resmi

Tambahkan satu Issue ke Project resmi:

```powershell
gh project item-add 1 --owner isutowaru --url https://github.com/isutowaru/TugasIn-App/issues/<ISSUE_NUMBER> --format json
```

Atur status item menjadi `Todo`:

```powershell
gh project item-edit 1 --owner isutowaru --url https://github.com/isutowaru/TugasIn-App/issues/<ISSUE_NUMBER> --field Status --value Todo
```

Pastikan Issue hanya ditambahkan sekali. Gunakan perintah berikut untuk memeriksa item dan duplikasi:

```powershell
gh project item-list 1 --owner isutowaru --format json --limit 100
```

Issue #1 sampai #31 sudah masuk ke Project resmi. Jangan menambahkan ulang Issue yang sudah ada.

## 6. Workflow Status

Status Project resmi memiliki struktur berikut:

- `Todo` — pekerjaan belum dimulai.
- `In Progress` — pekerjaan sedang dikerjakan.
- `In Review` — implementasi selesai dan menunggu review.
- `Done` — pekerjaan selesai dan telah disetujui/digabungkan.

Alur penggunaan:

1. Issue baru yang belum dikerjakan masuk ke `Todo`.
2. Saat pekerjaan dimulai, pindahkan item ke `In Progress`.
3. Setelah implementasi dan PR dibuat, pindahkan item ke `In Review`.
4. Reviewer memeriksa acceptance criteria dan perubahan.
5. Setelah PR disetujui dan digabungkan, pindahkan item ke `Done`.

Jangan mengubah status Issue yang sedang dikerjakan atau sudah selesai saat melakukan administrasi backlog.

## 7. Aturan Penggunaan Issue

- Satu task resmi harus memiliki satu GitHub Issue.
- Format judul: `[MOD-XX][TASK-YY] Nama Task`.
- Issue Type harus `Task` jika tersedia.
- Gunakan label modul yang sesuai.
- Jangan menetapkan assignee secara otomatis.
- Jangan membuat Task ID atau acceptance criteria tanpa dasar di `BACKLOG.md` dan `spec.md`.
- Jangan membuat Issue duplikat.
- Jangan menghapus, menutup, atau mengubah Issue lama tanpa persetujuan.
- Jangan mengubah source code, package manifest, atau package lock melalui administrasi Project.
- Jangan melakukan commit atau push tanpa persetujuan.

## 8. Verifikasi Project Resmi

Periksa seluruh item Project:

```powershell
gh project item-list 1 --owner isutowaru --format json --limit 100
```

Periksa seluruh Issue repository:

```powershell
gh issue list --repo isutowaru/TugasIn-App --state all --limit 100 --json number,title,state,labels,assignees,issueType
```

Pastikan:

- Project resmi adalah `https://github.com/users/isutowaru/projects/1`.
- Repository linking mengarah ke `isutowaru/TugasIn-App`.
- Issue #1 sampai #31 ada di Project resmi.
- Tidak ada Issue duplikat.
- Semua Issue berstatus GitHub `OPEN`.
- Semua item yang belum dikerjakan berstatus `Todo`.
- Project lama tetap tersedia sebagai arsip/cadangan dan tidak digunakan sebagai Project utama.
