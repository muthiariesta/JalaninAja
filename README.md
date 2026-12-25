# JalaninAja

JalaninAja adalah web app fullstack sederhana bertema Smart City & Mobility. Aplikasi ini membantu pengguna melihat kondisi perjalanan berdasarkan cuaca, kualitas udara, warning BMKG, gempa terbaru, peta laporan, dan laporan komunitas berbasis kota.

## Fitur utama

- Login dan register dengan approval superadmin.
- Role Superadmin, Road Warrior, dan Traveler.
- Superadmin bisa approve atau reject pendaftaran baru, aplikasi Road Warrior, dan laporan.
- Road Warrior bisa mengirim laporan yang langsung verified dan bisa moderasi laporan pending.
- Traveler bisa melihat dashboard, vote laporan, mengirim laporan pending, menyimpan favorit, membuat rencana perjalanan, dan apply menjadi Road Warrior.
- Favorit kota tersimpan per akun.
- Laporan komunitas mendukung lokasi GPS browser, reverse geocode OpenStreetMap, kecamatan, koordinat, dan foto untuk Road Warrior atau Superadmin.
- Auto-report cuaca membuat laporan otomatis dengan badge "📡 Terdeteksi Otomatis" saat hujan tinggi terdeteksi.
- Voting laporan memakai ambang dinamis sesuai jumlah user aktif. Komunitas kecil cukup 1 vote.
- Dashboard menampilkan prakiraan 8 jam dari jam sekarang, rekomendasi waktu berangkat, prediksi kemacetan 2 jam terakhir, filter kecamatan, dan grafik tren 48 jam.
- Halaman `/map` menampilkan laporan verified pada peta berbasis tile OpenStreetMap dengan marker per jenis laporan dan auto-refresh 15 menit.
- Halaman `/profile` menampilkan statistik akun, riwayat laporan, favorit, rencana perjalanan, countdown, dan aplikasi Road Warrior.
- SQLite lokal memakai `sql.js`.

## Akun demo

```txt
Superadmin
email: superadmin@jalaninaja.local
password: admin123

Road Warrior
email: warrior@jalaninaja.local
password: warrior123

Traveler
email: traveler@jalaninaja.local
password: traveler123
```

Register akun baru akan masuk status pending. Login baru bisa dilakukan setelah superadmin approve dari `/admin`.

## Install

```bash
npm install
npm run dev
```

Buka:

```txt
http://localhost:3000
```

## Build production

```bash
npm run build
npm run start
```

Catatan: `next.config.ts` memakai `experimental.cpus = 1` agar proses build stabil pada environment kecil.

## Struktur penting

```txt
app/
  api/
    auth/
    admin/
    weather/
    reports/
    favorites/
    profile/
    travel-plans/
    geocode/
    trends/
  dashboard/
  map/
  reports/
  favorites/
  profile/
  admin/
  login/
  register/
components/
lib/
  db.ts
  server-auth.ts
  client-auth.ts
  weather.ts
  bmkg.ts
  server-http.ts
data/
```

Database otomatis dibuat atau dimigrasi di:

```txt
data/jalaninaja.sqlite
```

Jika ingin reset data dummy, hapus file tersebut lalu jalankan ulang project.

## Endpoint cek cepat

```txt
http://localhost:3000/api/weather?city=Bandung
http://localhost:3000/api/reports?city=Bandung&status=all
http://localhost:3000/api/trends?city=Bandung
http://localhost:3000/api/earthquakes?city=Bandung
```

Endpoint yang menyimpan data akun, favorit, laporan, profil, travel plan, dan admin membutuhkan token login dari aplikasi.

## Deployment aaPanel + Cloudflare Tunnel

1. Upload folder project ke VPS.
2. Jalankan `npm install`.
3. Jalankan `npm run build`.
4. Gunakan PM2:

```bash
npm install -g pm2
pm2 start npm --name jalaninaja -- start
pm2 save
```

5. Buat reverse proxy di aaPanel ke port Next.js.
6. Arahkan domain melalui Cloudflare Tunnel.

Catatan: API eksternal dipanggil dari server Next.js, bukan langsung dari browser. Ini membantu mengurangi masalah CORS dan koneksi berbeda antara laptop dan HP.
