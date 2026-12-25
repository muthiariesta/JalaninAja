"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Camera, LocateFixed, MapPin, Plus, RefreshCw, Star, StarOff, X } from "lucide-react";
import CitySearch from "@/components/CitySearch";
import WeatherCard from "@/components/WeatherCard";
import SafetyCard from "@/components/SafetyCard";
import ReportsList from "@/components/ReportsList";
import AirQualityCard from "@/components/AirQualityCard";
import ForecastStrip from "@/components/ForecastStrip";
import WarningBanner from "@/components/WarningBanner";
import TravelInsightCard from "@/components/TravelInsightCard";
import TrendChart from "@/components/TrendChart";
import AppToast from "@/components/AppToast";
import Reveal from "@/components/Reveal";
import { WeatherSkeleton, CardSkeleton } from "@/components/Skeleton";
import { authHeaders, getClientVoterId, getStoredAuth } from "@/lib/client-auth";
import type { AirQualityData, BestDepartureSlot, HourlyForecastPoint, TrafficPrediction, WeatherData } from "@/lib/weather";
import type { Report, ReportSeverity, ReportType, User, WarriorNews } from "@/lib/db";
import type { EarthquakeInfo, WeatherWarningInfo } from "@/lib/bmkg";
import { calculateSafetyScore } from "@/lib/weather";

type WeatherApiResponse = {
  success?: boolean;
  error?: string;
  data: WeatherData;
  province: string;
  coordinates?: { lat: number; lon: number };
  airQuality: AirQualityData | null;
  hourlyForecast: HourlyForecastPoint[];
  bestDeparture: BestDepartureSlot | null;
  trafficPrediction: TrafficPrediction | null;
  warnings: WeatherWarningInfo[];
  latestEarthquake: EarthquakeInfo | null;
  nearbyEarthquakes: EarthquakeInfo[];
};

const CATEGORIES: Array<[ReportType | "all", string]> = [
  ["all", "Semua"],
  ["macet", "Kemacetan"],
  ["banjir", "Banjir"],
  ["tutup", "Jalan Ditutup"],
  ["longsor", "Longsor"],
  ["kecelakaan", "Kecelakaan"],
];

type ReportForm = {
  type: ReportType;
  description: string;
  severity: ReportSeverity;
  location: string;
  district: string;
  latitude: number | null;
  longitude: number | null;
  photoUrl: string | null;
};

function DashboardContent() {
  const searchParams = useSearchParams();
  const authCity = typeof window !== "undefined" ? getStoredAuth()?.user.city : null;
  const cityName = searchParams.get("city") || authCity || "Bandung";
  const initialProvince = searchParams.get("province") || "";

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [province, setProvince] = useState(initialProvince);
  const [airQuality, setAirQuality] = useState<AirQualityData | null>(null);
  const [hourlyForecast, setHourlyForecast] = useState<HourlyForecastPoint[]>([]);
  const [bestDeparture, setBestDeparture] = useState<BestDepartureSlot | null>(null);
  const [trafficPrediction, setTrafficPrediction] = useState<TrafficPrediction | null>(null);
  const [warnings, setWarnings] = useState<WeatherWarningInfo[]>([]);
  const [latestEarthquake, setLatestEarthquake] = useState<EarthquakeInfo | null>(null);
  const [nearbyEarthquakes, setNearbyEarthquakes] = useState<EarthquakeInfo[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [warriorNews, setWarriorNews] = useState<WarriorNews[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isFav, setIsFav] = useState(false);
  const [showReportForm, setShowReportForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [detectingLocation, setDetectingLocation] = useState(false);
  const [submitMessage, setSubmitMessage] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<ReportType | "all">("all");
  const [districtFilter, setDistrictFilter] = useState("");
  const [votedReports, setVotedReports] = useState<Record<number, "up" | "down">>({});
  const [reportForm, setReportForm] = useState<ReportForm>({
    type: "macet",
    description: "",
    severity: "sedang",
    location: "",
    district: "",
    latitude: null,
    longitude: null,
    photoUrl: null,
  });

  const canAttachPhoto = currentUser?.role === "traveler" || currentUser?.role === "warrior";
  const canModerate = currentUser?.role === "warrior" || currentUser?.role === "superadmin";
  const canCreateReport = currentUser?.role === "traveler" || currentUser?.role === "warrior";
  const canVote = currentUser?.role === "traveler";
  const canSaveFavorite = currentUser?.role === "traveler";

  const getVoteStorage = (): Record<number, "up" | "down"> => {
    if (typeof window === "undefined") return {};
    try { return JSON.parse(window.localStorage.getItem("jalaninaja_votes") || "{}"); } catch { return {}; }
  };

  const filteredReports = useMemo(() => {
    if (categoryFilter === "all") return reports;
    return reports.filter((report) => report.type === categoryFilter);
  }, [reports, categoryFilter]);

  const fetchData = async () => {
    setLoading(true);
    setError("");
    const auth = getStoredAuth();
    setCurrentUser(auth?.user || null);
    let nextError = "";
    try {
      const weatherRes = await fetch(`/api/weather?city=${encodeURIComponent(cityName)}`, { cache: "no-store" });
      const weatherPayload = (await weatherRes.json()) as WeatherApiResponse;
      if (!weatherRes.ok || !weatherPayload.success) throw new Error(weatherPayload.error || "Gagal memuat cuaca");

      setWeather(weatherPayload.data);
      setProvince(weatherPayload.province || initialProvince || "Indonesia");
      setAirQuality(weatherPayload.airQuality || null);
      setHourlyForecast(weatherPayload.hourlyForecast || []);
      setBestDeparture(weatherPayload.bestDeparture || null);
      setTrafficPrediction(weatherPayload.trafficPrediction || null);
      setWarnings(weatherPayload.warnings || []);
      setLatestEarthquake(weatherPayload.latestEarthquake || null);
      setNearbyEarthquakes(weatherPayload.nearbyEarthquakes || []);
    } catch (err: unknown) {
      setWeather(null);
      setAirQuality(null);
      setHourlyForecast([]);
      setBestDeparture(null);
      setTrafficPrediction(null);
      setWarnings([]);
      setLatestEarthquake(null);
      setNearbyEarthquakes([]);
      nextError = err instanceof Error ? `Cuaca gagal dimuat: ${err.message}` : "Cuaca gagal dimuat.";
    }

    if (auth) {
      try {
        const params = new URLSearchParams({ city: cityName, status: "verified" });
        if (districtFilter.trim()) params.set("district", districtFilter.trim());
        const reportsRes = await fetch(`/api/reports?${params.toString()}`, { cache: "no-store", headers: authHeaders() });
        const reportsPayload = await reportsRes.json();
        if (!reportsRes.ok) throw new Error(reportsPayload.error || "Gagal memuat laporan");
        setReports(reportsPayload.data || []);
      } catch (err: unknown) {
        setReports([]);
        nextError = nextError || (err instanceof Error ? err.message : "Gagal memuat laporan.");
      }
    } else {
      setReports([]);
    }

    try {
      const newsRes = await fetch(`/api/warrior-news?city=${encodeURIComponent(cityName)}`, { cache: "no-store" });
      const newsPayload = await newsRes.json();
      setWarriorNews(newsPayload.data || []);
    } catch {
      setWarriorNews([]);
    }

    try {
      if (auth) {
        const favoritesRes = await fetch("/api/favorites", { cache: "no-store", headers: authHeaders() });
        const favoritesPayload = await favoritesRes.json();
        const favs: Array<{ city: string }> = favoritesPayload.data || [];
        setIsFav(favs.some((fav) => fav.city.toLowerCase() === cityName.toLowerCase()));
      } else {
        setIsFav(false);
      }
    } catch {
      setIsFav(false);
    }

    if (nextError) setError(nextError);
    setLoading(false);
  };

  useEffect(() => {
    setVotedReports(getVoteStorage());
    setReportForm((current) => ({ ...current, location: "", district: "", latitude: null, longitude: null }));
    fetchData();
  }, [cityName, districtFilter]);

  useEffect(() => {
    const syncUser = () => setCurrentUser(getStoredAuth()?.user || null);
    syncUser();
    window.addEventListener("jalaninaja-auth-change", syncUser);
    return () => window.removeEventListener("jalaninaja-auth-change", syncUser);
  }, []);

  const toggleFav = async () => {
    setError("");
    setSubmitMessage("");
    if (!currentUser) {
      setError("Masuk diperlukan untuk menyimpan favorit.");
      return;
    }
    if (currentUser.role !== "traveler") {
      setError("Favorit kota hanya tersedia untuk Traveler.");
      return;
    }
    if (isFav) {
      const response = await fetch(`/api/favorites?city=${encodeURIComponent(cityName)}`, { method: "DELETE", headers: authHeaders() });
      if (response.ok || response.status === 404) {
        setIsFav(false);
        setSubmitMessage(`${cityName} dihapus dari favorit.`);
      } else {
        const payload = await response.json();
        setError(payload.error || "Gagal menghapus favorit.");
      }
    } else {
      const response = await fetch("/api/favorites", { method: "POST", headers: authHeaders({ "Content-Type": "application/json" }), body: JSON.stringify({ city: cityName, province: province || "Indonesia" }) });
      if (response.ok || response.status === 409) {
        setIsFav(true);
        setSubmitMessage(`${cityName} ditambahkan ke favorit.`);
      } else {
        const payload = await response.json();
        setError(payload.error || "Gagal menyimpan favorit.");
      }
    }
  };

  const submitReport = async () => {
    if (!currentUser) {
      setError("Masuk diperlukan untuk mengirim laporan.");
      return;
    }
    if (!reportForm.location.trim() || !reportForm.district.trim() || !reportForm.photoUrl) {
      setError("Titik kejadian, nama daerah, dan foto wajib diisi.");
      return;
    }
    setSubmitting(true);
    setSubmitMessage("");
    setError("");
    try {
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: authHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({ ...reportForm, city: cityName, province, description: reportForm.description.trim() || "Tidak ada deskripsi tambahan." }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Gagal mengirim laporan");
      setReportForm({ type: "macet", description: "", severity: "sedang", location: "", district: "", latitude: null, longitude: null, photoUrl: null });
      setShowReportForm(false);
      setSubmitMessage(payload.message || "Laporan berhasil dikirim.");
      await fetchData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengirim laporan");
    } finally {
      setSubmitting(false);
    }
  };

  const voteReport = async (id: number, vote: "up" | "down") => {
    if (!currentUser) {
      setError("Masuk diperlukan untuk memberi suara pada laporan.");
      return;
    }
    if (votedReports[id]) return;
    const voterId = getClientVoterId();
    const response = await fetch(`/api/reports/${id}/vote`, {
      method: "PATCH",
      headers: authHeaders({ "Content-Type": "application/json", "x-jalaninaja-client": voterId }),
      body: JSON.stringify({ vote, voterId }),
    });
    if (response.ok) {
      const payload = await response.json();
      setReports((current) => current.map((report) => (report.id === id ? payload.data : report)).filter((report) => report.status === "verified"));
      const nextVotes = { ...getVoteStorage(), [id]: vote } as Record<number, "up" | "down">;
      window.localStorage.setItem("jalaninaja_votes", JSON.stringify(nextVotes));
      setVotedReports(nextVotes);
      if (payload.message) setSubmitMessage(payload.message);
      await fetchData();
    } else {
      const payload = await response.json();
      setError(payload.error || "Gagal memproses vote.");
    }
  };

  const moderateReport = async (id: number, status: "verified" | "rejected", note?: string, patch?: { location?: string; district?: string; latitude?: number | null; longitude?: number | null }) => {
    const response = await fetch(`/api/reports/${id}/moderate`, {
      method: "PATCH",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ status, note, ...patch }),
    });
    const payload = await response.json();
    if (!response.ok) {
      setError(payload.error || "Gagal moderasi laporan.");
      return;
    }
    setSubmitMessage(status === "verified" ? "Laporan berhasil diverifikasi." : "Laporan berhasil ditolak.");
    await fetchData();
  };

  const detectGps = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setError("Browser tidak mendukung deteksi lokasi GPS.");
      return;
    }
    setDetectingLocation(true);
    navigator.geolocation.getCurrentPosition(async (position) => {
      const { latitude, longitude } = position.coords;
      try {
        const response = await fetch(`/api/geocode?lat=${latitude}&lon=${longitude}`);
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.error || "Gagal membaca lokasi GPS.");
        setReportForm((current) => ({
          ...current,
          latitude,
          longitude,
          location: payload.data?.road || current.location,
          district: payload.data?.district || current.district,
        }));
        setSubmitMessage("Lokasi GPS berhasil dibaca dan dikonversi ke nama jalan/daerah.");
      } catch (err) {
        setError(err instanceof Error ? err.message : "Gagal membaca lokasi GPS.");
      } finally {
        setDetectingLocation(false);
      }
    }, () => {
      setDetectingLocation(false);
      setError("Izin lokasi ditolak atau GPS tidak tersedia.");
    }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
  };

  const handlePhoto = (file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setReportForm((current) => ({ ...current, photoUrl: String(reader.result || "") }));
    reader.readAsDataURL(file);
  };

  const scoreReports = useMemo(() => {
    const tenHours = 10 * 60 * 60 * 1000;
    const now = Date.now();
    return reports.filter((report) => {
      const time = new Date(report.reported_at).getTime();
      return Number.isFinite(time) && now - time <= tenHours && (report.severity === "sedang" || report.severity === "buruk");
    });
  }, [reports]);

  const recentNewsCount = warriorNews.length;
  const safetyScore = weather ? calculateSafetyScore(
    weather,
    scoreReports.length,
    scoreReports.filter((report) => report.severity === "buruk").length,
    null,
    warnings.filter((warning) => warning.isRelevant).length,
    nearbyEarthquakes.length > 0,
    0,
    recentNewsCount
  ) : 0;

  return (
    <div className="min-h-screen bg-city-grid py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <MapPin size={16} className="text-blue-300" />
                <h1 className="text-white font-bold text-xl">Pantau Kota <span className="text-blue-300">{cityName}</span></h1>
              </div>
              {province && <p className="text-blue-100/70 text-sm ml-6">{province} · Indonesia</p>}
              {currentUser ? <p className="ml-6 mt-1 text-xs text-blue-100/55">Masuk sebagai {currentUser.name} · {currentUser.role === "superadmin" ? "Superadmin" : currentUser.role === "warrior" ? "Road Warrior" : "Traveler"}</p> : <p className="ml-6 mt-1 text-xs text-blue-100/55">Mode publik menampilkan ringkasan. Masuk untuk laporan lengkap dan fitur akun.</p>}
            </div>
            <div className="flex items-center gap-2">
              {canSaveFavorite ? (
                <button onClick={toggleFav} className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-sm font-medium transition-all hover:-translate-y-0.5 ${isFav ? "bg-yellow-500/15 border-yellow-500/30 text-yellow-200" : "bg-white/5 border-white/10 text-blue-50 hover:text-white"}`}>
                  {isFav ? <Star size={14} fill="currentColor" /> : <StarOff size={14} />}{isFav ? "Favorit" : "Tambah Favorit"}
                </button>
              ) : null}
              <button onClick={fetchData} className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-blue-50 hover:text-white text-sm transition-all hover:-translate-y-0.5">
                <RefreshCw size={14} className={loading ? "animate-spin" : ""} />Segarkan
              </button>
            </div>
          </div>
        </Reveal>

        <Reveal delay={80} className="mx-auto w-full max-w-xl mb-8"><CitySearch /></Reveal>

        <AppToast message={submitMessage} error={error} onClose={() => { setError(""); setSubmitMessage(""); }} />

        <Reveal delay={120} className="mb-4"><WarningBanner warnings={warnings} latestEarthquake={latestEarthquake} nearbyCount={nearbyEarthquakes.length} /></Reveal>

        {warriorNews.length > 0 ? (
          <Reveal delay={135} className="mb-6">
            <div className="rounded-3xl border border-cyan-400/15 bg-cyan-500/10 p-4 backdrop-blur-sm">
              <div className="mb-2 text-sm font-semibold text-cyan-100">Berita Road Warrior di {cityName}</div>
              <div className="grid grid-cols-1 gap-3">
                {warriorNews.slice(0, 2).map((item) => (
                  <div key={item.id} className="rounded-2xl border border-white/10 bg-slate-950/30 p-3">
                    <p className="text-sm font-semibold text-white">{item.title}</p>
                    <p className="mt-1 whitespace-pre-wrap text-xs leading-relaxed text-blue-100/65">{item.body}</p>
                    <p className="mt-2 text-[11px] text-cyan-100/60">oleh {item.author_name || "Road Warrior"} · {new Date(item.created_at).toLocaleString("id-ID", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false })}</p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        ) : null}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Reveal delay={160}>{loading ? <WeatherSkeleton /> : weather ? <WeatherCard weather={weather} province={province} /> : null}</Reveal>
            <Reveal delay={220}>{loading ? <CardSkeleton /> : weather ? <SafetyCard weather={weather} score={safetyScore} airQuality={airQuality} bestDeparture={bestDeparture} traffic={trafficPrediction} /> : null}</Reveal>
            <Reveal delay={260}>{loading ? <CardSkeleton /> : <TravelInsightCard bestDeparture={bestDeparture} traffic={trafficPrediction} />}</Reveal>
            <Reveal delay={300}>{loading ? <CardSkeleton /> : <ForecastStrip forecast={hourlyForecast} />}</Reveal>
            <Reveal delay={340}><TrendChart city={cityName} /></Reveal>
          </div>

          <div className="space-y-4">
            <Reveal delay={200}>{loading ? <CardSkeleton /> : <AirQualityCard airQuality={airQuality} />}</Reveal>
            <Reveal delay={260}>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-white font-semibold">Laporan Terverifikasi</h2>
                  <p className="text-blue-100/60 text-xs">Laporan resmi hanya tampil setelah diverifikasi Road Warrior atau Superadmin.</p>
                </div>
                {canCreateReport ? <button onClick={() => setShowReportForm(!showReportForm)} className="flex items-center gap-1 px-3 py-1.5 bg-blue-600/80 hover:bg-blue-600 text-white text-xs font-medium rounded-lg transition-all hover:-translate-y-0.5"><Plus size={12} />Laporkan</button> : null}
              </div>

              <input
                value={districtFilter}
                onChange={(event) => setDistrictFilter(event.target.value)}
                placeholder="nama daerah"
                className="mb-3 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-blue-50 placeholder:text-blue-100/40 focus:border-blue-500/40 focus:outline-none"
              />

              <div className="flex gap-2 overflow-x-auto pb-2 mb-3">
                {CATEGORIES.map(([value, label]) => (
                  <button key={value} onClick={() => setCategoryFilter(value)} className={`px-3 py-1.5 rounded-full border text-xs whitespace-nowrap transition-all ${categoryFilter === value ? "bg-blue-500/25 border-blue-300/30 text-blue-100" : "bg-white/5 border-white/10 text-blue-100/80 hover:bg-white/10"}`}>{label}</button>
                ))}
              </div>

              {showReportForm && (
                <div className="rounded-2xl bg-gradient-to-br from-white/[0.08] to-blue-500/[0.04] border border-white/10 p-4 space-y-3 mb-4 animate-fade-up backdrop-blur-sm">
                  <div className="flex items-center justify-between mb-1"><p className="text-white text-sm font-medium">Buat Laporan Baru</p><button onClick={() => setShowReportForm(false)}><X size={14} className="text-blue-100/70 hover:text-white" /></button></div>
                  <div className="rounded-xl bg-white/5 border border-white/10 px-3 py-2.5 text-sm text-blue-50">Kota laporan: <span className="font-semibold text-white">{cityName}</span></div>
                  {!currentUser ? <p className="rounded-xl border border-yellow-400/20 bg-yellow-500/10 p-3 text-xs text-yellow-100">Masuk diperlukan untuk mengirim laporan dan memberi suara.</p> : null}
                  <select value={reportForm.type} onChange={(e) => setReportForm({ ...reportForm, type: e.target.value as ReportType })} className="w-full px-3 py-2.5 rounded-xl bg-indigo-950/70 border border-white/10 text-blue-50 text-sm focus:outline-none focus:border-blue-500/40">
                    <option value="macet">Kemacetan</option><option value="banjir">Banjir / Genangan</option><option value="tutup">Jalan Ditutup</option><option value="longsor">Longsor</option><option value="kecelakaan">Kecelakaan</option>
                  </select>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <input value={reportForm.location} onChange={(e) => setReportForm({ ...reportForm, location: e.target.value })} placeholder="titik kejadian" className="w-full px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-blue-50 placeholder-blue-100/40 text-sm focus:outline-none focus:border-blue-500/40" />
                    <input value={reportForm.district} onChange={(e) => setReportForm({ ...reportForm, district: e.target.value })} placeholder="nama daerah" className="w-full px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-blue-50 placeholder-blue-100/40 text-sm focus:outline-none focus:border-blue-500/40" />
                  </div>
                  <button onClick={detectGps} disabled={detectingLocation} className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/20 bg-cyan-500/10 px-3 py-2 text-xs font-medium text-cyan-100 hover:bg-cyan-500/20 disabled:opacity-50"><LocateFixed size={14} />{detectingLocation ? "Mendeteksi GPS..." : "Deteksi Lokasi GPS"}</button>
                  <textarea placeholder="Deskripsi kondisi jalan" rows={3} value={reportForm.description} onChange={(e) => setReportForm({ ...reportForm, description: e.target.value })} className="w-full px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-blue-50 placeholder-blue-100/40 text-sm resize-none focus:outline-none focus:border-blue-500/40" />
                  <select value={reportForm.severity} onChange={(e) => setReportForm({ ...reportForm, severity: e.target.value as ReportSeverity })} className="w-full px-3 py-2.5 rounded-xl bg-indigo-950/70 border border-white/10 text-blue-50 text-sm focus:outline-none focus:border-blue-500/40">
                    <option value="baik">Tingkat: Baik</option><option value="sedang">Tingkat: Sedang</option><option value="buruk">Tingkat: Buruk</option>
                  </select>
                  {canAttachPhoto ? (
                    <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-blue-50 hover:bg-white/10">
                      <Camera size={14} /> Lampirkan foto kondisi (wajib)
                      <input type="file" accept="image/*" className="hidden" onChange={(event) => handlePhoto(event.target.files?.[0])} />
                    </label>
                  ) : <p className="text-blue-100/45 text-xs">Lampiran foto tersedia setelah masuk.</p>}
                  {reportForm.photoUrl ? <img src={reportForm.photoUrl} alt="Preview laporan" className="h-28 w-full rounded-2xl border border-white/10 object-cover" /> : null}
                  <p className="text-blue-100/55 text-xs">Foto, titik kejadian, dan nama daerah wajib diisi. Deskripsi boleh dikosongkan bila informasi lokasi dan foto sudah jelas.</p>
                  <button onClick={submitReport} disabled={submitting || !reportForm.location.trim() || !reportForm.district.trim() || !reportForm.photoUrl || !canCreateReport} className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-sm font-medium rounded-xl transition-all">{submitting ? "Mengirim..." : "Kirim Laporan"}</button>
                </div>
              )}

              {!currentUser ? (
                <div className="mb-3 rounded-2xl border border-blue-400/20 bg-blue-500/10 p-4 text-xs text-blue-100/75 backdrop-blur-sm">
                  <p className="mb-3">Masuk diperlukan untuk melihat daftar laporan terverifikasi, membuat laporan, memberi suara, menyimpan kota favorit, dan membuat rencana perjalanan.</p>
                  <Link href="/login" className="inline-flex rounded-xl bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-500">Masuk untuk melihat laporan</Link>
                </div>
              ) : loading ? <CardSkeleton /> : <ReportsList reports={filteredReports} city={cityName} onVote={canVote ? voteReport : undefined} onModerate={canModerate ? moderateReport : undefined} votedReports={votedReports} canModerate={canModerate} />}
            </Reveal>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return <Suspense fallback={<div className="min-h-screen bg-indigo-950" />}><DashboardContent /></Suspense>;
}
