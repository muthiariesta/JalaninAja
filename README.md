# JalaninAja

Cek jalan sebelum berangkat: cuaca, kualitas udara, peringatan BMKG, dan laporan jalan dari warga dalam satu skor perjalanan per kota.

Next.js 16, React 19, Tailwind 4, Leaflet, dan SQLite (libSQL).

## Jalankan di laptop

```bash
npm install
npm run dev
```

Buka http://localhost:3001. Database dibuat otomatis di `data/jalaninaja.sqlite`.

Atau dengan Docker:

```bash
docker compose up --build                       # versi produksi
docker compose -f docker-compose.dev.yml up     # versi dev, berubah saat file disimpan
```

## Peran

| Peran | Bisa apa |
| --- | --- |
| Traveler | Melapor, memberi suara, menyimpan kota favorit dan rencana, mengajukan diri jadi Road Warrior |
| Road Warrior | Memverifikasi laporan di kota tugas, menulis kabar lapangan |
| Superadmin | Menyetujui akun, mengangkat Road Warrior, melihat ringkasan semua kota |

Masuk memakai username (email juga bisa). Akun bawaan dibuat otomatis saat server jalan:

| Username | Peran | Kata sandi |
| --- | --- | --- |
| `traveler` | Traveler | `DEMO_PASSWORD`, bawaannya `jalanaja` |
| `warrior` | Road Warrior | `DEMO_PASSWORD`, bawaannya `jalanaja` |
| `SUPERADMIN_USERNAME` | Superadmin | `SUPERADMIN_PASSWORD` di file `.env` |

Di laptop, halaman Masuk punya tombol untuk langsung masuk sebagai ketiganya. Laporan demo digeser ke waktu sekarang kalau sudah basi, jadi demonya tidak pernah kosong.

## Deploy tanpa laptop menyala

Aplikasi ini satu server Node biasa, jadi bisa dipasang di mana saja yang menerima Docker atau `npm start`. Tidak perlu tunnel.

### Gratis: Vercel + Turso

Cara yang dipakai sekarang. Vercel tidak menyimpan file, jadi datanya ada di Turso.

1. Buat database di https://turso.tech, lalu salin URL (`libsql://...`) dan token-nya.
2. Di https://vercel.com pilih Add New, Project, lalu impor repo ini.
3. Isi `DATABASE_URL`, `DATABASE_AUTH_TOKEN`, `SUPERADMIN_USERNAME`, `SUPERADMIN_PASSWORD`, dan `DEMO_PASSWORD`, lalu Deploy.

Server berjalan di Singapura (`sin1`, diatur di `vercel.json`) supaya dekat dengan databasenya.

### Gratis: Render + Turso

Disk Render gratis terhapus setiap kali servernya tidur, jadi datanya disimpan di Turso.

1. Buat database di https://turso.tech, lalu salin URL (`libsql://...`) dan token-nya.
2. Di https://render.com pilih New, Blueprint, lalu hubungkan repo ini. Pengaturannya sudah ada di `render.yaml`.
3. Isi `DATABASE_URL` dan `DATABASE_AUTH_TOKEN`. Kata sandi Superadmin dibuatkan Render, lihat di tab Environment.

Server gratis Render tidur setelah 15 menit tanpa pengunjung, jadi kunjungan pertama butuh sekitar satu menit.

### VPS

```bash
cp .env.example .env    # isi SUPERADMIN_USERNAME dan SUPERADMIN_PASSWORD
docker compose up -d --build
```

Data tersimpan di folder `data/`. Pasang HTTPS di depannya (Caddy atau Nginx), karena deteksi lokasi browser hanya jalan di HTTPS atau localhost.

### Variabel

| Nama | Fungsi |
| --- | --- |
| `DATABASE_URL` | Kosong berarti SQLite lokal. Isi `libsql://...` untuk Turso |
| `DATABASE_AUTH_TOKEN` | Token Turso |
| `SUPERADMIN_USERNAME`, `SUPERADMIN_PASSWORD` | Akun Superadmin. Mengganti nilainya berarti mengganti kata sandi |
| `DEMO_PASSWORD` | Kata sandi akun `traveler` dan `warrior` |
| `SEED_DEMO` | `false` supaya akun dan laporan demo tidak dibuat |

## Struktur

```
app/            halaman dan API
components/
  ui/           Art, Avatar, Button, Card, Dialog, Field, Select, Chips, Badge, StatusIcon, LiveArt, StatRow, EmptyState, Toast, ...
  charts/       ColumnChart, BarList, Heatmap
  layout/       AppNav, PageHeader, RoadTraffic, SceneBackdrop, RoleGate
  forms/        CityCombobox, CitySearch, PhotoField
  reports/      ReportCard, ReportFeed, ReportForm, ModerationQueue
  dashboard/ map/ account/ admin/ landing/
hooks/          useSession, useLoad, useNotice, useConfirm
lib/            database, cuaca, BMKG, format, metadata laporan, arti warna status
art/            sumber model 3D (Blender Python) untuk public/ilustrasi
```

Semua ilustrasi dibuat khusus untuk proyek ini. Untuk mengubahnya, edit `art/scenes.py` (adegan) atau `art/icons.py` (ikon, avatar, logo) lalu jalankan `art/render.sh`. Kendaraan, awan, dan tanaman depan dirender terpisah di `public/ilustrasi/lapis` supaya bisa bergerak; posisinya dicatat di `lib/scene-sprites.json`.
