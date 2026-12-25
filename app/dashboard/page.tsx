"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Plus, RefreshCw, Star } from "lucide-react";
import AirQualityCard from "@/components/dashboard/AirQualityCard";
import AlertPanel from "@/components/dashboard/AlertPanel";
import ForecastStrip from "@/components/dashboard/ForecastStrip";
import NewsCard from "@/components/dashboard/NewsCard";
import SafetyCard from "@/components/dashboard/SafetyCard";
import TrendCard from "@/components/dashboard/TrendCard";
import WeatherFacts from "@/components/dashboard/WeatherFacts";
import WeatherHero from "@/components/dashboard/WeatherHero";
import CitySearch from "@/components/forms/CitySearch";
import { Sheet } from "@/components/layout/PageHeader";
import ReportDialog from "@/components/reports/ReportDialog";
import ReportFeed from "@/components/reports/ReportFeed";
import type { Moderation } from "@/components/reports/ModerationDialog";
import Button, { ButtonLink } from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Chips from "@/components/ui/Chips";
import EmptyState from "@/components/ui/EmptyState";
import Skeleton, { PageSkeleton } from "@/components/ui/Skeleton";
import { Input } from "@/components/ui/Field";
import { useNotice } from "@/hooks/useNotice";
import { useSession } from "@/hooks/useSession";
import { api } from "@/lib/api";
import type { EarthquakeInfo, WeatherWarningInfo } from "@/lib/bmkg";
import { getClientVoterId } from "@/lib/client-auth";
import type { FavoriteCity, Report, ReportType, WarriorNews } from "@/lib/db";
import { REPORT_TYPES, REPORT_TYPE_KEYS } from "@/lib/report-meta";
import { localHour, pickScene } from "@/lib/scene";
import { calculateSafetyScore, findCity, type AirQualityData, type BestDepartureSlot, type HourlyForecastPoint, type TrafficPrediction, type WeatherData } from "@/lib/weather";

type Conditions = {
  data: WeatherData; province: string; airQuality: AirQualityData | null; hourlyForecast: HourlyForecastPoint[];
  bestDeparture: BestDepartureSlot | null; trafficPrediction: TrafficPrediction | null; warnings: WeatherWarningInfo[]; nearbyEarthquakes: EarthquakeInfo[];
};
type Votes = Record<number, "up" | "down">;
const TEN_HOURS = 10 * 60 * 60 * 1000;
const FILTERS = [{ value: "all" as const, label: "Semua" }, ...REPORT_TYPE_KEYS.map((value) => ({ value, label: REPORT_TYPES[value].short }))];

function readVotes(): Votes {
  try { return JSON.parse(window.localStorage.getItem("jalaninaja_votes") || "{}"); } catch { return {}; }
}

function Dashboard() {
  const { user, ready } = useSession();
  const params = useSearchParams();
  const city = params.get("city") || user?.city || "Bandung";
  const coord = findCity(city);
  const notice = useNotice();
  const { fail } = notice;
  const role = user?.role;

  const [conditions, setConditions] = useState<Conditions | null>(null);
  const [news, setNews] = useState<WarriorNews[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [favorite, setFavorite] = useState(false);
  const [votes, setVotes] = useState<Votes>({});
  const [loading, setLoading] = useState(true);
  const [now, setNow] = useState(0);
  const [type, setType] = useState<ReportType | "all">("all");
  const [district, setDistrict] = useState("");
  const [reporting, setReporting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const query = encodeURIComponent(city);
    const [weather, newsResult, reportResult, favoriteResult] = await Promise.allSettled([
      api<Conditions>(`/api/weather?city=${query}`),
      api<{ data: WarriorNews[] }>(`/api/warrior-news?city=${query}`),
      role ? api<{ data: Report[] }>(`/api/reports?city=${query}&status=verified`) : Promise.resolve({ data: [] }),
      role === "traveler" ? api<{ data: FavoriteCity[] }>("/api/favorites") : Promise.resolve({ data: [] }),
    ]);
    setConditions(weather.status === "fulfilled" ? weather.value : null);
    setNews(newsResult.status === "fulfilled" ? newsResult.value.data : []);
    setReports(reportResult.status === "fulfilled" ? reportResult.value.data : []);
    setFavorite(favoriteResult.status === "fulfilled" && favoriteResult.value.data.some((item) => item.city.toLowerCase() === city.toLowerCase()));
    setVotes(readVotes());
    setNow(Date.now());
    setLoading(false);
    const failed = [weather, reportResult].find((result) => result.status === "rejected");
    if (failed?.status === "rejected") fail(failed.reason);
  }, [city, role, fail]);

   
  useEffect(() => { if (ready) void load(); }, [ready, load]);

  const score = useMemo(() => {
    if (!conditions) return 0;
    const recent = reports.filter((report) => now - new Date(report.reported_at).getTime() <= TEN_HOURS && report.severity !== "baik");
    return calculateSafetyScore(conditions.data, recent.length, recent.filter((report) => report.severity === "buruk").length, null, conditions.warnings.length, conditions.nearbyEarthquakes.length > 0, 0, news.length);
  }, [conditions, reports, news, now]);

  const visible = reports.filter((report) => (type === "all" || report.type === type) && `${report.location} ${report.district || ""}`.toLowerCase().includes(district.trim().toLowerCase()));

  const toggleFavorite = async () => {
    try {
      if (favorite) await api(`/api/favorites?city=${encodeURIComponent(city)}`, { method: "DELETE" });
      else await api("/api/favorites", { method: "POST", body: { city, province: coord?.province || "Indonesia" } });
      setFavorite(!favorite);
      notice.ok(favorite ? `${city} dihapus dari favorit.` : `${city} masuk ke favorit.`);
    } catch (error) { fail(error); }
  };

  const vote = async (id: number, value: "up" | "down") => {
    const voterId = getClientVoterId();
    try {
      const { data, message } = await api<{ data: Report }>(`/api/reports/${id}/vote`, { method: "PATCH", body: { vote: value, voterId }, headers: { "x-jalaninaja-client": voterId } });
      const next = { ...readVotes(), [id]: value };
      window.localStorage.setItem("jalaninaja_votes", JSON.stringify(next));
      setVotes(next);
      setReports((current) => current.map((report) => (report.id === id ? data : report)));
      notice.ok(message || "Suara kamu tercatat.");
    } catch (error) { fail(error); }
  };

  const moderate = async (id: number, moderation: Moderation) => {
    try {
      await api(`/api/reports/${id}/moderate`, { method: "PATCH", body: moderation });
      notice.ok(moderation.status === "verified" ? "Laporan diverifikasi." : "Laporan ditolak.");
      await load();
    } catch (error) { fail(error); }
  };

  const scene = pickScene(conditions?.data.weatherCode ?? 1, coord ? localHour(coord.lon) : 12);
  const canReport = role === "traveler" || role === "warrior";

  if (!ready) return <PageSkeleton />;
  return (
    <>
      <WeatherHero
        city={city}
        province={conditions?.province || coord?.province || ""}
        weather={conditions?.data || null}
        scene={scene}
        loading={loading}
        search={<CitySearch placeholder="Cari kota lain" />}
        actions={
          <>
            {role === "traveler" ? <Button variant="outline" aria-pressed={favorite} onClick={toggleFavorite} aria-label={favorite ? `Hapus ${city} dari favorit` : `Simpan ${city} ke favorit`} className="px-3.5 md:px-5" icon={<Star size={18} className={favorite ? "fill-sun text-sun" : ""} />}><span className="hidden md:inline">{favorite ? "Favorit" : "Simpan kota"}</span></Button> : null}
            <Button variant="outline" onClick={load} disabled={loading} aria-label="Segarkan data" className="px-3.5 md:px-5" icon={<RefreshCw size={17} className={loading ? "animate-spin" : ""} />}><span className="hidden md:inline">Segarkan</span></Button>
          </>
        }
      />
      <Sheet>
        <div className="grid items-start gap-5 md:gap-6 lg:grid-cols-[minmax(0,1fr)_25rem]">
          <div className="min-w-0 space-y-5 md:space-y-6">
            {conditions ? (
              <>
                <WeatherFacts weather={conditions.data} />
                <SafetyCard weather={conditions.data} score={score} airQuality={conditions.airQuality} bestDeparture={conditions.bestDeparture} traffic={conditions.trafficPrediction} />
                <ForecastStrip forecast={conditions.hourlyForecast} />
              </>
            ) : loading ? <><Skeleton className="h-24" /><Skeleton className="h-96" /><Skeleton className="h-56" /></> : (
              <Card><EmptyState art="peta" title="Cuaca belum bisa dimuat" action={<Button onClick={load}>Muat ulang</Button>}>Server cuaca sedang tidak bisa dihubungi. Laporan warga tetap bisa dibuka.</EmptyState></Card>
            )}
            <TrendCard city={city} />
          </div>

          <div className="min-w-0 space-y-5 md:space-y-6">
            {conditions ? <AlertPanel warnings={conditions.warnings} earthquakes={conditions.nearbyEarthquakes} /> : null}
            <NewsCard news={news} city={city} />
            {conditions ? <AirQualityCard airQuality={conditions.airQuality} /> : null}
            <Card id="laporan" title="Laporan warga" description={user ? "Sudah diperiksa Road Warrior." : undefined} action={canReport ? <Button onClick={() => setReporting(true)} icon={<Plus size={18} />}>Lapor</Button> : null}>
              {!user ? (
                <EmptyState art="kunci" title="Masuk untuk membaca laporan" action={<ButtonLink href="/login">Masuk</ButtonLink>} className="py-0">Lihat titik macet, banjir, dan jalan ditutup di {city}.</EmptyState>
              ) : loading ? <Skeleton className="h-64" /> : (
                <>
                  <Chips label="Jenis laporan" value={type} onChange={setType} options={FILTERS} className="mb-3" />
                  <Input aria-label="Saring nama daerah" value={district} onChange={(event) => setDistrict(event.target.value)} placeholder="Saring nama daerah atau jalan" className="mb-5" />
                  <ReportFeed reports={visible} votes={votes} onVote={role === "traveler" ? vote : undefined} onModerate={role === "warrior" || role === "superadmin" ? moderate : undefined} emptyTitle="Belum ada laporan" emptyText={`Belum ada laporan terverifikasi yang cocok di ${city} dalam 14 hari terakhir.`} />
                </>
              )}
            </Card>
          </div>
        </div>
      </Sheet>
      {canReport ? <ReportDialog open={reporting} onClose={() => setReporting(false)} city={user?.city || city} onSent={(message) => { notice.ok(message); void load(); }} /> : null}
      {notice.view}
    </>
  );
}

export default function DashboardPage() {
  return <Suspense fallback={<PageSkeleton />}><Dashboard /></Suspense>;
}
