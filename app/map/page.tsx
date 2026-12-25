"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { LocateFixed, MapPinned, RefreshCw, Satellite, X } from "lucide-react";
import CitySearch from "@/components/CitySearch";
import type { Report } from "@/lib/db";
import { INDONESIA_CITIES } from "@/lib/weather";
import { authHeaders, getStoredAuth } from "@/lib/client-auth";
import type { User } from "@/lib/db";

const Map = dynamic(() => import("@/components/Map"), {
  ssr: false,
  loading: () => <div className="flex h-full w-full items-center justify-center bg-slate-900 text-blue-100">Memuat peta...</div>,
});

const TYPE_LABEL: Record<Report["type"], string> = {
  macet: "Kemacetan",
  banjir: "Banjir / Genangan",
  tutup: "Jalan Ditutup",
  longsor: "Longsor",
  kecelakaan: "Kecelakaan",
};

function cityCoord(cityName: string) {
  return INDONESIA_CITIES.find((item) => item.name.toLowerCase() === cityName.toLowerCase()) || INDONESIA_CITIES.find((item) => item.name === "Bandung") || INDONESIA_CITIES[0];
}

function nearestCity(point: { lat: number; lon: number }) {
  return [...INDONESIA_CITIES].sort((a, b) => distanceKm(point, a) - distanceKm(point, b))[0];
}

function distanceKm(a: { lat: number; lon: number }, b: { lat: number; lon: number }) {
  const r = 6371;
  const dLat = (b.lat - a.lat) * Math.PI / 180;
  const dLon = (b.lon - a.lon) * Math.PI / 180;
  const lat1 = a.lat * Math.PI / 180;
  const lat2 = b.lat * Math.PI / 180;
  const v = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return 2 * r * Math.atan2(Math.sqrt(v), Math.sqrt(1 - v));
}

function formatReportDateTime(date: string) {
  return new Date(date).toLocaleString("id-ID", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Jakarta",
  }).replace(":", ".");
}

function reportPoint(report: Report) {
  const city = cityCoord(report.city);
  return {
    lat: typeof report.latitude === "number" ? report.latitude : city.lat,
    lon: typeof report.longitude === "number" ? report.longitude : city.lon,
  };
}

export default function MapPage() {
  const router = useRouter();
  const [reports, setReports] = useState<Report[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [selected, setSelected] = useState<Report | null>(null);
  const [loading, setLoading] = useState(true);
  const [city, setCity] = useState("Bandung");
  const [area, setArea] = useState("");
  const [zoom, setZoom] = useState(13);
  const [userLocation, setUserLocation] = useState<{ lat: number; lon: number } | null>(null);
  const [detecting, setDetecting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fetchReports = async (targetCity = city) => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({ status: "verified", city: targetCity });
      const response = await fetch(`/api/reports?${params.toString()}`, { cache: "no-store", headers: authHeaders() });
      const payload = await response.json();
      if (response.status === 401) {
        router.replace("/login");
        return;
      }
      if (!response.ok) throw new Error(payload.error || "Gagal mengambil laporan.");
      setReports(payload.data || []);
      setSelected(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengambil laporan.");
      setReports([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const auth = getStoredAuth();
    if (!auth) {
      setCurrentUser(null);
      setAuthChecked(true);
      setLoading(false);
      router.replace("/login");
      return;
    }
    setCurrentUser(auth.user);
    if (auth.user.city) setCity(auth.user.city);
    setAuthChecked(true);
  }, [router]);
  useEffect(() => { if (authChecked && currentUser) fetchReports(city); }, [authChecked, city, currentUser]);

  const detectLocation = () => {
    setMessage("");
    setError("");
    if (typeof window !== "undefined" && !window.isSecureContext) {
      setError("Deteksi lokasi butuh akses aman. Gunakan localhost atau HTTPS.");
      return;
    }
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setError("Browser tidak mendukung deteksi lokasi.");
      return;
    }
    setDetecting(true);
    navigator.geolocation.getCurrentPosition(async (position) => {
      const { latitude, longitude } = position.coords;
      const point = { lat: latitude, lon: longitude };
      const nearbyCity = nearestCity(point);
      setUserLocation(point);
      setCity(nearbyCity.name);
      setZoom(14);
      setMessage(`Lokasi terkini aktif. Kota terdekat: ${nearbyCity.name}. Laporan radius 5 km ditandai dan diurutkan lebih dulu.`);
      setDetecting(false);
    }, () => {
      setDetecting(false);
      setError("Izin lokasi ditolak atau GPS tidak tersedia. Aktifkan izin lokasi di browser lalu coba lagi.");
    }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
  };

  const areaAnchor = useMemo(() => {
    if (!area.trim()) return null;
    const query = area.trim().toLowerCase();
    const matched = reports.find((report) => `${report.location} ${report.district || ""}`.toLowerCase().includes(query));
    return matched ? reportPoint(matched) : null;
  }, [area, reports]);

  const searchAnchor = areaAnchor || userLocation;
  const center = useMemo(() => searchAnchor || cityCoord(city), [city, searchAnchor]);

  const rankedReports = useMemo(() => {
    return reports
      .map((report) => {
        const point = reportPoint(report);
        const distance = searchAnchor ? distanceKm(searchAnchor, point) : null;
        return { report, distance };
      })
      .filter((item) => !area.trim() || (item.distance !== null && item.distance <= 5))
      .sort((a, b) => {
        if (searchAnchor && a.distance !== null && b.distance !== null) {
          const aNear = a.distance <= 5;
          const bNear = b.distance <= 5;
          if (aNear !== bNear) return aNear ? -1 : 1;
          if (a.distance !== b.distance) return a.distance - b.distance;
        }
        return new Date(b.report.reported_at).getTime() - new Date(a.report.reported_at).getTime();
      });
  }, [reports, searchAnchor, area]);

  const visibleReports = rankedReports.map((item) => item.report);
  const nearbyCount = rankedReports.filter((item) => item.distance !== null && item.distance <= 5).length;

  return (
    <div className="min-h-screen bg-city-grid py-8">
      <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
        {(message || error) ? (
          <div className={`fixed right-4 top-20 z-[120] w-[min(92vw,380px)] rounded-2xl border p-4 text-sm shadow-2xl backdrop-blur ${error ? "border-red-400/25 bg-red-500/15 text-red-100" : "border-emerald-400/25 bg-emerald-500/15 text-emerald-100"}`}>
            <button onClick={() => { setMessage(""); setError(""); }} className="float-right ml-3 rounded-lg p-1 text-white/70 hover:bg-white/10 hover:text-white">×</button>
            {error || message}
          </div>
        ) : null}

        <section className="rounded-3xl border border-white/10 bg-white/[0.06] p-6 backdrop-blur-sm">
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-blue-200"><MapPinned size={16} /> Peta Laporan</div>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-white">Titik Laporan di {city}</h1>
              <p className="mt-2 max-w-2xl text-sm text-blue-100/65">Hanya laporan terverifikasi yang tampil di peta. Gunakan lokasi terkini untuk melihat laporan terdekat dalam radius 5 km.</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="rounded-xl border border-cyan-400/20 bg-cyan-500/10 px-3 py-2 text-xs text-cyan-100">Real-time</div>
              <button onClick={() => fetchReports(city)} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500"><RefreshCw size={14} className={loading ? "animate-spin" : ""} />Segarkan</button>
            </div>
          </div>
        </section>

        <section className="rounded-3xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur-sm">
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1fr_320px_180px]">
            <CitySearch onSearch={(selectedCity) => { setCity(selectedCity.name); setUserLocation(null); setZoom(13); }} initialValue={city} buttonText="Cari Kota" />
            <input
              value={area}
              onChange={(event) => setArea(event.target.value)}
              placeholder="nama daerah"
              className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-blue-50 placeholder:text-blue-100/40 outline-none focus:border-blue-400/40"
            />
            <button onClick={detectLocation} disabled={detecting} className="inline-flex items-center justify-center gap-2 rounded-xl border border-cyan-400/20 bg-cyan-500/10 px-4 py-2 text-sm font-semibold text-cyan-100 hover:bg-cyan-500/20 disabled:opacity-50"><LocateFixed size={15} /> {detecting ? "Mendeteksi" : "Lokasi Saya"}</button>
          </div>
        </section>

        {!currentUser ? (
          <section className="rounded-3xl border border-blue-400/20 bg-blue-500/10 p-4 text-sm text-blue-100/75 backdrop-blur-sm">
            Mengarahkan ke halaman masuk untuk membuka peta laporan.
          </section>
        ) : null}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_340px]">
          <div className="relative min-h-[620px] overflow-hidden rounded-3xl border border-white/10 bg-slate-950 shadow-2xl">
            <div className="absolute left-4 top-4 z-[500] rounded-2xl border border-white/10 bg-slate-950/90 px-4 py-3 text-sm text-blue-100 shadow-xl backdrop-blur">
              <p className="font-semibold text-white">{area ? `Radius sekitar ${area}` : userLocation ? "Lokasi kamu aktif" : city}</p>
              <p className="text-xs text-blue-100/60">{visibleReports.length} laporan terverifikasi{searchAnchor ? ` · ${nearbyCount} dalam 5 km` : ""}</p>
            </div>

            <Map
              center={center}
              zoom={zoom}
              reports={visibleReports}
              onSelectReport={setSelected}
              userLocation={userLocation}
            />

            {!loading && visibleReports.length === 0 ? (
              <div className="absolute inset-0 z-[450] flex items-center justify-center px-6 text-center">
                <div className="rounded-3xl border border-white/10 bg-slate-950/85 p-6 backdrop-blur">
                  <p className="mb-1 font-semibold text-white">Belum ada titik laporan</p>
                  <p className="text-sm text-blue-100/60">Coba cari kota lain atau kosongkan filter daerah.</p>
                </div>
              </div>
            ) : null}
          </div>

          <aside className="rounded-3xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur-sm">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="font-semibold text-white">Detail Laporan</h2>
              {selected ? <button onClick={() => setSelected(null)} className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-blue-100/70 hover:text-white"><X size={14} /></button> : null}
            </div>
            {selected ? (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-white/10 bg-white/10 px-3 py-1 text-xs text-blue-100">{TYPE_LABEL[selected.type]}</span>
                  <span className="rounded-full border border-emerald-400/20 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-100">Terverifikasi</span>
                  {selected.auto_detected ? <span className="inline-flex items-center gap-1 rounded-full border border-cyan-400/20 bg-cyan-500/10 px-3 py-1 text-xs text-cyan-100"><Satellite size={12} /> Otomatis</span> : null}
                </div>
                {selected.photo_url ? <img src={selected.photo_url} alt="Foto laporan" className="aspect-[4/3] w-full rounded-2xl border border-white/10 object-cover" /> : null}
                <div>
                  <p className="text-lg font-semibold text-white">{selected.location}</p>
                  <p className="text-sm text-blue-100/55">{selected.city}{selected.district ? ` · ${selected.district}` : ""}</p>
                  {selected.reporter_name ? <p className="mt-1 text-xs text-blue-100/45">Dilaporkan oleh {selected.reporter_name}</p> : null}
                </div>
                <p className="text-sm leading-relaxed text-blue-100/75">{selected.description}</p>
                {selected.validation_note ? (
                  <div className="rounded-2xl border border-cyan-400/20 bg-cyan-500/10 p-3 text-xs text-cyan-100">
                    <p className="mb-1 font-semibold">Catatan validasi</p>
                    <p className="leading-relaxed">{selected.validation_note}</p>
                  </div>
                ) : null}
                <div className="rounded-2xl border border-white/10 bg-white/5 p-3 text-xs text-blue-100/60">Setuju {selected.upvotes} · Tidak valid {selected.downvotes} · {formatReportDateTime(selected.reported_at)}</div>
              </div>
            ) : (
              <p className="text-sm leading-relaxed text-blue-100/60">Pilih titik di peta untuk melihat lokasi, status, bukti foto, serta tanggal dan jam laporan.</p>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
