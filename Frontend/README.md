
# NEXUS Library — Integrated Multi-Project Library Management System

Platform manajemen perpustakaan terpadu berbasis konsep **multi-proyek beranak** (single core backend & database dengan pemisahan data berbasis `project_id`), dibangun menggunakan **React.js, Tailwind CSS, PHP Native OOP, dan MySQL**.

## Fitur Utama

- **Sistem Induk & RBAC:** Autentikasi aman (`password_hash` + PHP Session), 4 role (`super_admin`, `admin_project`, `staff`, `participant`), serta pengelolaan proyek anak (buat & aktif/nonaktifkan modul).
- **Modul 1 — Katalog & Peminjaman Buku:** Manajemen koleksi & stok buku, peminjaman anti stok minus (transaksi database), serta pengembalian dengan **perhitungan denda otomatis Rp2.000/hari**.
- **Modul 2 — Keuangan & Denda:** Pencatatan pemasukan/pengeluaran perpustakaan dengan ringkasan Total Pemasukan, Total Pengeluaran, dan Saldo Kas otomatis.
- **Modul 3 — Peraturan & SOP:** Direktori aturan & dokumen SOP dengan pencarian cepat dan filter kategori.

## Teknologi

- **Frontend:** React.js (Vite), Tailwind CSS, Lucide Icons
- **Backend:** PHP 8.x Native OOP (REST API + PDO Prepared Statements)
- **Database:** MySQL / MariaDB
- **Environment:** Laragon

## Cara Menjalankan di Lokal

1. Buat database `nexus_library` di MySQL dan jalankan skrip SQL tabel.
2. Jalankan Backend PHP di folder `Backend/`:
   ```bash
   php -S localhost:8000
   ```
