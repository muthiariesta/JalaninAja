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

Akun demo (dibuat saat database masih kosong):

| Email | Kata sandi |
| --- | --- |
| traveler@jalaninaja.local | traveler123 |
| warrior@jalaninaja.local | warrior123 |
| superadmin@jalaninaja.local | admin123 |

## Deploy tanpa laptop menyala

Aplikasi ini satu server Node biasa, jadi bisa dipasang di mana saja yang menerima Docker atau `npm start`. Tidak perlu tunnel.

### Gratis: Render + Turso

Disk Render gratis terhapus setiap kali servernya tidur, jadi datanya disimpan di Turso.

1. Buat database di https://turso.tech, lalu salin URL (`libsql://...`) dan token-nya.
2. Di https://render.com pilih New, Blueprint, lalu hubungkan repo ini. Pengaturannya sudah ada di `render.yaml`.
3. Isi variabel yang diminta (lihat tabel di bawah).

Server gratis Render tidur setelah 15 menit tanpa pengunjung, jadi kunjungan pertama butuh sekitar satu menit.

### VPS

```bash
cp .env.example .env    # isi SUPERADMIN_EMAIL dan SUPERADMIN_PASSWORD
docker compose up -d --build
```

Data tersimpan di folder `data/`. Pasang HTTPS di depannya (Caddy atau Nginx), karena deteksi lokasi browser hanya jalan di HTTPS atau localhost.

### Variabel

| Nama | Fungsi |
| --- | --- |
| `DATABASE_URL` | Kosong berarti SQLite lokal. Isi `libsql://...` untuk Turso |
| `DATABASE_AUTH_TOKEN` | Token Turso |
| `SUPERADMIN_EMAIL`, `SUPERADMIN_PASSWORD` | Superadmin pertama. Kalau diisi sejak database kosong, akun demo `admin123` tidak dibuat |
| `SEED_DEMO` | `false` supaya akun dan laporan demo tidak dibuat |

## Struktur

```
app/            halaman dan API
components/
  ui/           Button, Card, Dialog, Field, Chips, Badge, StatRow, EmptyState, Toast, ...
  charts/       ColumnChart, BarList, Heatmap
  layout/       AppNav, PageHeader, SceneBackdrop, RoleGate
  forms/        CityCombobox, CitySearch, PhotoField
  reports/      ReportCard, ReportFeed, ReportForm, ModerationQueue
  dashboard/ map/ account/ admin/ landing/
hooks/          useSession, useLoad, useNotice, useConfirm
lib/            database, cuaca, BMKG, format, metadata laporan
art/            sumber model 3D (Blender Python) untuk public/ilustrasi
```

Semua ilustrasi dibuat khusus untuk proyek ini. Untuk mengubahnya, edit `art/scenes.py` lalu jalankan `art/render.sh`.
