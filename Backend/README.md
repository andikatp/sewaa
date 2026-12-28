# Sewaa Server

Backend service yang dibangun menggunakan **Bun**, **Express.js**, **TypeScript**, dan **Prisma ORM** dengan database **PostgreSQL (Neon Serverless)**.

---

## Prasyarat (Prerequisites)

Pastikan kamu sudah menginstall [Bun](https://bun.sh/) di komputermu:

```bash
# Cek apakah bun sudah terinstall
bun -v

# Jika belum ada, install Bun (macOS/Linux):
curl -fsSL https://bun.sh/install | bash
```

---

## Panduan Setup & Instalasi

Ikuti langkah-langkah berikut setelah melakukan `git clone`:

### 1. Masuk ke Direktori Proyek

```bash
cd Backend
```

### 2. Install Dependencies

```bash
bun install
```

### 3. Konfigurasi Environment Variable (`.env`)

Salin file `.env.example` menjadi file `.env`:

```bash
cp .env.example .env
```

Buka file `.env` dan masukkan connection string database Neon PostgreSQL milikmu atau yang sudah disediakan tim:

```env
PORT=5000
APP_VERSION=1.0.0
# Postgres — your database connection
DATABASE_URL="YOUR_DATABASE_URL"
DATABASE_URL_POOLED="YOUR_DATABASE_URL_POOLED"
# Other
SESSION_SECRET=your-secret-key
CLIENT_ORIGIN=http://localhost:3000,http://localhost:5000
# Resend Email Config
RESEND_API_KEY="re_your_api_key_here"
EMAIL_FROM="sewaa <noreply@yourdomain.com>"
# Cloudinary Config
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

### 4. Sinkronisasi Database & Generate Prisma Client

Project ini menggunakan Prisma 7 dengan konfigurasi `prisma7.config.ts` dan multi-file schema di folder `prisma/`. Jalankan perintah berikut:

```bash
# 1. Generate Prisma Client TypeScript
bunx prisma generate --config prisma7.config.ts --schema prisma

# 2. Buat dan terapkan migrasi database dari perubahan schema
bunx prisma migrate dev --config prisma7.config.ts --schema prisma --name <nama-perubahan>

# 3. Seed mock data untuk development
bun run seed

# (Opsional) Push schema langsung ke database Neon tanpa file migrasi
bunx prisma db push --config prisma7.config.ts --schema prisma
```

### 5. Jalankan Development Server

```bash
bun dev
```

Server akan aktif di: **`http://localhost:5000`** 🚀

Health check endpoint tersedia di:
**`http://localhost:5000/health`**

## Workflow Migrasi Database (Tim & Production)

1. **Saat mengubah schema (`prisma/models/*.prisma`) — sebelum push ke Git:**
   Jalankan `migrate dev` terhadap database **dev**, lalu **commit** file model **dan** folder baru di `prisma/migrations/`:
   ```bash
   bunx prisma migrate dev --config prisma7.config.ts --schema prisma --name <nama-perubahan>
   ```
2. **Setelah pull dari GitHub (atau saat deploy ke Neon prod / Render):**
   Jalankan `migrate deploy` untuk menerapkan migrasi yang belum jalan tanpa membuat file migrasi baru (tidak menghapus data yang sudah ada):
   ```bash
   bunx prisma migrate deploy --config prisma7.config.ts --schema prisma
   ```
   > **Catatan Render:** `Dockerfile` hanya menjalankan `prisma:generate`, bukan migrasi. Jangan set `PORT` di Environment Variables Render karena Render mengatur `PORT` secara otomatis.

## Daftar Perintah Berguna (Cheatsheet)

| Perintah                                                                                     | Deskripsi                                                                                                        |
| :------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------- |
| `bun dev`                                                                                    | Menjalankan server dalam mode _watch_ (auto-reload saat ada perubahan kode)                                      |
| `bun run lint`                                                                               | Menjalankan OXLint untuk cek kualitas kode                                                                       |
| `bun run lint:fix`                                                                           | Menjalankan OXLint dengan auto-fix                                                                               |
| `bunx knip`                                                                                  | Mendeteksi unused exports, files, dan dependencies di seluruh project                                            |
| `bunx prisma migrate dev --config prisma7.config.ts --schema prisma --name <nama-perubahan>` | Membuat file migrasi dari perubahan schema, lalu menerapkannya ke database (workflow utama)                      |
| `bunx prisma generate --config prisma7.config.ts --schema prisma`                            | Men-generate ulang TypeScript client setiap kali schema diubah                                                   |
| `bunx prisma migrate deploy --config prisma7.config.ts --schema prisma`                      | Menerapkan migrasi yang belum jalan, tanpa membuat migrasi baru (setelah pull dari GitHub, dan untuk production) |
| `bunx prisma migrate reset --config prisma7.config.ts --schema prisma`                       | Reset database development: hapus semua data, lalu terapkan ulang semua migrasi dari awal                        |
| `bunx prisma db push --config prisma7.config.ts --schema prisma`                             | Sinkronisasi schema model langsung ke database Neon                                                              |
| `bunx prisma studio --config prisma7.config.ts --schema prisma`                              | Membuka web GUI visual untuk melihat dan mengedit data di browser                                                |

---

## Code Quality Tools

| Tool                                                 | Deskripsi                                                                                           |
| :--------------------------------------------------- | :-------------------------------------------------------------------------------------------------- |
| **[OXLint](https://oxc.rs/docs/guide/usage/linter)** | Linter cepat berbasis Rust untuk TypeScript/JavaScript                                              |
| **[Knip](https://knip.dev)**                         | Mendeteksi unused exports, unused files, dan unused `package.json` dependencies secara project-wide |

```bash
# Cek unused code di seluruh project
bunx knip
```

## Struktur Direktori

```text
├── prisma/
│   ├── models/               # Definisi model modular (booking, property, user)
│   └── schema.prisma         # Konfigurasi generator & datasource
├── src/
│   ├── configs/              # Konfigurasi aplikasi & koneksi database (app, db)
│   ├── generated/            # Output Prisma Client (auto-generated, gitignored)
│   ├── libs/                 # Utility external library (logger)
│   ├── app.ts                # Konfigurasi Express application & middleware
│   └── server.ts             # Server entry point & graceful shutdown
├── .env.example              # Template environment variables
├── knip.json                 # Konfigurasi Knip
├── package.json
├── prisma7.config.ts         # Konfigurasi Prisma 7 CLI
└── tsconfig.json
```
