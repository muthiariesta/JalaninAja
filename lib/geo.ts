import type { Report } from "@/lib/db";

export type Point = { lat: number; lon: number };
export const NEARBY_KM = 5;

export function distanceKm(a: Point, b: Point) {
  const rad = Math.PI / 180;
  const h = Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lon - a.lon) * rad) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

export function reportDistance(report: Report, from: Point | null) {
  if (!from || report.latitude === null || report.longitude === null) return null;
  return distanceKm(from, { lat: report.latitude, lon: report.longitude });
}

/** Laporan dalam radius dekat lebih dulu, sisanya dari yang terbaru. */
export function sortByNearby(reports: Report[], from: Point | null) {
  const newest = (a: Report, b: Report) => new Date(b.reported_at).getTime() - new Date(a.reported_at).getTime();
  return [...reports].sort((a, b) => {
    const da = reportDistance(a, from) ?? Infinity;
    const db = reportDistance(b, from) ?? Infinity;
    if (da <= NEARBY_KM || db <= NEARBY_KM) return da - db || newest(a, b);
    return newest(a, b);
  });
}

export function locate(): Promise<Point> {
  return new Promise((resolve, reject) => {
    if (!window.isSecureContext) return reject(new Error("Deteksi lokasi hanya bisa di localhost atau alamat HTTPS."));
    if (!navigator.geolocation) return reject(new Error("Browser ini tidak mendukung deteksi lokasi."));
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve({ lat: coords.latitude, lon: coords.longitude }),
      () => reject(new Error("Lokasi belum bisa dibaca. Izinkan akses lokasi di browser, lalu coba lagi.")),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
    );
  });
}
