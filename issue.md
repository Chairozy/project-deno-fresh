# Project Setup: Deno + Fresh 2.3 + Prisma + PostgreSQL

Dokumen ini berisi instruksi tingkat tinggi (high-level) untuk menginisialisasi dan mengkonfigurasi project web baru. Silakan ikuti langkah-langkah di bawah ini untuk mengimplementasikan project.

## Tech Stack
- **Runtime:** Deno
- **Web Framework:** Fresh (versi 2.3)
- **UI/Styling:** Tailwind CSS + daisyUI
- **ORM:** Prisma
- **Database:** PostgreSQL

---

## Langkah-langkah Implementasi

### 1. Inisialisasi Project Fresh
- Buat project Fresh baru di direktori ini. Pastikan menggunakan Deno dan menargetkan Fresh versi 2.3.
- Pastikan struktur dasar project (seperti folder `routes`, `islands`, `components`, dan `static`) sudah terbentuk dengan benar.
- Verifikasi bahwa project dapat berjalan secara lokal.

### 2. Konfigurasi Tailwind CSS & daisyUI
- Setup Tailwind CSS pada project Fresh tersebut.
- Tambahkan `daisyui` sebagai plugin di dalam konfigurasi Tailwind (`tailwind.config.ts` atau file konfigurasi ekuivalen).
- Uji coba dengan menambahkan satu komponen UI dari daisyUI (misalnya sebuah _button_ atau _card_) di halaman utama (`routes/index.tsx`) untuk memastikan styling berjalan lancar.

### 3. Setup Database & Prisma
- Inisialisasi Prisma pada project dengan membuat folder `prisma` dan file `schema.prisma`.
- Set provider database ke `postgresql` pada file `schema.prisma`.
- Buat file `.env` (pastikan tidak masuk ke version control / di-ignore) dan tambahkan variabel `DATABASE_URL` dengan dummy koneksi PostgreSQL.
- Buat setidaknya satu model contoh (misalnya `User`) di dalam schema.
- Hasilkan (generate) Prisma Client yang kompatibel dengan Deno.

### 4. Integrasi & Koneksi Database
- Buat sebuah file _utility_ (contoh: `utils/db.ts`) untuk menginisialisasi dan mengekspor instance Prisma Client (singleton) agar bisa digunakan di seluruh aplikasi.
- Buat sebuah _route_ sederhana (bisa berupa API route atau SSR route) yang memanggil Prisma Client untuk melakukan _query_ ke database.

### 5. Konfigurasi Script
- Tambahkan atau perbarui _tasks_ di dalam `deno.json` untuk mempermudah operasional pengembangan, seperti:
  - Task untuk menjalankan development server (misal: `deno task dev`).
  - Task untuk Prisma (misal: `deno task db:generate`, `deno task db:push`).

> **Catatan untuk Implementator:** Lakukan implementasi secara bertahap. Pastikan setiap langkah berjalan tanpa error (misalnya UI tampil dengan benar atau koneksi database berhasil) sebelum lanjut ke langkah berikutnya.
