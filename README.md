# Sistem POS & Akuntansi Terintegrasi Nicky Frozen Food

[![Project Status: Under Development](https://img.shields.io/badge/Project-UTS%20Pemrograman-blue.svg)](https://github.com/[username]/nicky-frozen-pos)
[![Academic Year](https://img.shields.io/badge/Academic%20Year-2025%20%2F%202026-green.svg)](https://github.com/[username]/nicky-frozen-pos)
[![Team](https://img.shields.io/badge/Team-KUMIZ%20STILL%20LEARNING-orange.svg)](https://github.com/[username]/nicky-frozen-pos)

> "Memperbaiki rumah yang rusak lebih susah dibandingkan membangun rumah dari awal."
> — **Tim Kumiz Still Learning**

Repositori ini berisi seluruh dokumentasi, perancangan sistem, dan kode sumber untuk **Sistem POS & Akuntansi Terintegrasi Nicky Frozen Food**. Proyek ini dikembangkan oleh **Tim KUMIZ STILL LEARNING** sebagai bagian dari pemenuhan tugas proyek Ujian Tengah Semester (UTS) Pemrograman Semester Genap 2025/2026, Program Studi S1 Informatika, Fakultas Ilmu Komputer, Universitas AMIKOM Yogyakarta.

---

## 📌 Latar Belakang & Permasalahan

Nicky Frozen Food merupakan salah satu pelaku UMKM makanan beku dengan dua cabang yang berjarak operasional sekitar 45 menit[. Operasional harian selama ini bergantung pada dua aplikasi pihak ketiga yang berdiri sendiri, yaitu **Pawoon** sebagai Point of Sale (POS) di kasir dan **Mekari Jurnal** untuk pencatatan akuntansi.

Masalah utama yang dihadapi meliputi:

- **Sinkronisasi Manual:** Sinkronisasi data di akhir shift masih dilakukan manual menggunakan ekspor-impor file Excel/CSV oleh admin.
- **Selisih Pencatatan:** Sering terjadi ketidakcocokan data uang masuk antara laporan POS dan jurnal akuntansi.
- **Ketidakstabilan Sistem:** Stok data tidak akurat serta aplikasi POS kerap tidak stabil akibat ketergantungan penuh pada server vendor pihak ketiga.
- **Layanan Lambat:** Dukungan pelanggan (CS) dari pihak ketiga lambat merespons ketika terjadi gangguan kritis.

Sistem All-in-One ini hadir untuk memangkas dependensi terhadap Pawoon serta mengotomatisasi pencatatan langsung ke Mekari Jurnal tanpa intervensi manual.

---

## 🚀 Fitur Utama Sistem (Functional Requirements)

Sistem dirancang dengan pendekatan **Offline-First** untuk menjamin operasional toko berjalan tanpa hambatan (_zero downtime_). Berikut fitur utamanya:

- **Mode Transaksi Offline:** POS tetap dapat memproses checkout, memotong stok lokal, dan mencetak struk bertanda khusus saat jaringan internet terputus.
- **Sinkronisasi Latar Belakang (Auto-Sync):** Mengirimkan antrean data offline ke cloud secara otomatis menggunakan metode FIFO dengan validasi ID unik (UUID) untuk mencegah duplikasi data begitu koneksi kembali pulih.
- **Otomatisasi Jurnal Mekari:** Sinkronisasi langsung via API ke Mekari Jurnal untuk pencatatan entri keuangan pada hari yang sama secara otomatis.
- **Panel Back-Office Terpusat:** Dashboard CRUD manajemen master data produk, kategori, serta fitur _bulk-update_ harga.
- **Push Update Harga Real-Time:** Perubahan harga dari back-office akan langsung didistribusikan ke seluruh mesin kasir cabang dalam waktu maks. 60 detik (Websocket dengan fallback polling).
- **Audit Trail Bisnis:** Fitur pelacakan tindakan krusial (void, edit harga, penyesuaian transaksi) yang bersifat _append-only_ untuk mencegah kebocoran kas (memerlukan otorisasi PIN Supervisor).
- **Dashboard Live & Laporan Keuangan:** Laporan laba/rugi otomatis (berdasarkan HPP) dan pantauan omzet dua cabang secara real-time bagi Owner.
- **Auto-Backup Cloud:** Menjalankan Cron Job pencadangan database otomatis setiap pukul 01:00 dini hari ke Cloud Storage (AWS S3 / GCS).

---

## 🛠️ Arsitektur & Desain Sistem

Sistem ini mengimplementasikan **Arsitektur 3-Tier** berbasis cloud dengan detail komponen sebagai berikut:

1. **Presentation Layer (Client Side):** Aplikasi POS Lokal (Android/Windows) dengan penyimpanan SQLite terenkripsi sebagai basis offline-first, serta Panel Back-Office Web (HTTPS).
2. **Application Layer (Server Side):** API Gateway (autentikasi OTP/JWT & routing), Application Server (business logic & HPP), Sync Service, Integration Service, dan Notification Service (Websocket).
3. **Data Layer:** Database Cloud RDBMS (PostgreSQL/MySQL) sebagai _Single Source of Truth_ serta Cloud Storage terpisah untuk backup harian.

### Desain Database (Entitas ERD)

Database dirancang relasional demi menjaga normalisasi dan integritas data, meliputi entitas:

- `Users` & `Branches` (Manajemen otorisasi multi-cabang).
- `Products`, `Categories`, `Inventory`, & `Inventory_Log` (Manajemen inventaris).
- `Transactions`, `Transaction_Items`, & `Payment_Methods` (Modul penjualan).
- `Audit_Trail` & `Price_Change_Log` (Log keamanan sistem).
- `Sync_Queue` (SQLite lokal kasir) & `Journal_Integration_Log` (Log API Mekari).

---

## 🔀 Strategi Branching (Git Flow)

Untuk menjaga kolaborasi kode tetap rapi dan selaras dengan metodologi Scrum yang kami terapkan, repositori ini menggunakan aturan Git Flow yang dimodifikasi:

- **`main`**: Berisi kode versi _production-ready_. Hanya menerima merge dari `develop` melalui Pull Request resmi.
- **`develop`**: Branch integrasi utama untuk seluruh fitur baru sebelum digabungkan ke production.
- **`feature/*`**: Branch pengerjaan fitur spesifik, di antaranya:
  - `feature/pos-transaction` (Modul transaksi & scan barcode).
  - `feature/offline-mode` (SQLite lokal & mekanisme auto-sync FIFO).
  - `feature/backoffice` (Master data, mapping akun, & audit trail).
  - `feature/integration-mekari` (Push API keuangan & logging).
  - `feature/owner-dashboard` (Statistik real-time & laporan laba/rugi).
- **`hotfix/*`**: Perbaikan bug kritis langsung pada production.

> **Aturan Kolaborasi:** Dilarang melakukan _direct push_ ke branch `main` atau `develop`. Setiap Pull Request wajib menyertakan testing checklist dan di-review minimal oleh 1-2 anggota tim sebelum di-merge.

---

## 👥 Anggota Tim & Fokus Kontribusi

Proyek ini dirancang dan dikembangkan secara kolaboratif oleh kelompok **KUMIZ STILL LEARNING**:

| No  | Nama Anggota                 | NIM        | Peran Utama   | Fokus Kontribusi (Fase Analisis & Desain)                                                                             |
| :-: | ---------------------------- | ---------- | ------------- | --------------------------------------------------------------------------------------------------------------------- |
|  1  | **I Gede Gupta Hariawan**    | 23.11.5581 | Product Owner | Identifikasi masalah, pengumpulan kebutuhan klien, validasi requirement, penyusunan latar belakang & tujuan sistem.   |
|  2  | **Hafiz Anwar**              | 23.11.5611 | Scrum Master  | Penyusunan Product Backlog & User Story, manajemen koordinasi sprint, manajemen branch repositori, serta code review. |
|  3  | **Andri Laksono**            | 23.11.5579 | Developer     | Penyusunan Acceptance Criteria, pengembangan modul transaksi POS, dan rancangan integrasi API.                        |
|  4  | **Naufal Atmaja Faadihilah** | 23.11.5584 | Developer     | Penyusunan Product Backlog & User Story, perencanaan arsitektur modul back-office serta dashboard.                    |
|  5  | **Naufal Latif Ramadhan**    | 23.11.5613 | Developer     | Penyusunan Acceptance Criteria, perancangan modul mode offline, dan mekanisme sinkronisasi background.                |
|  6  | **Yuafiq Alfin Alkhasan**    | 23.11.5596 | Developer     | Penyusunan Acceptance Criteria, perancangan skema log audit trail, dan pelaporan keuangan.                            |

---

_Dokumen Software Project Blueprint (SPB) ini merupakan acuan tunggal pengerjaan proyek selama semester berlangsung._
