"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Locate, X } from "@/components/ui/icons";
import CitySearch from "@/components/forms/CitySearch";
import RoleGate from "@/components/layout/RoleGate";
import ReportPhoto from "@/components/reports/ReportPhoto";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Chips from "@/components/ui/Chips";
import EmptyState from "@/components/ui/EmptyState";
import Skeleton from "@/components/ui/Skeleton";
import { useNotice } from "@/hooks/useNotice";
import { api } from "@/lib/api";
import { cn } from "@/lib/cn";
import type { Report, ReportType, User } from "@/lib/db";
import { formatDateTime } from "@/lib/format";
import { distanceKm, locate, NEARBY_KM, reportDistance, sortByNearby, type Point } from "@/lib/geo";
import { REPORT_TYPES, REPORT_TYPE_KEYS, SEVERITY } from "@/lib/report-meta";
import { findCity, INDONESIA_CITIES } from "@/lib/weather";

const ReportMap = dynamic(() => import("@/components/map/ReportMap"), { ssr: false, loading: () => <Skeleton className="size-full rounded-none" /> });
const FILTERS = [{ value: "all" as const, label: "Semua" }, ...REPORT_TYPE_KEYS.map((value) => ({ value, label: REPORT_TYPES[value].short }))];
const REFRESH_MS = 15 * 60 * 1000;

function MapView({ user }: { user: User }) {
  const notice = useNotice();
  const { fail } = notice;
  const [city, setCity] = useState(user.city || "Bandung");
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [type, setType] = useState<ReportType | "all">("all");
  const [selected, setSelected] = useState<Report | null>(null);
  const [here, setHere] = useState<Point | null>(null);
  const [locating, setLocating] = useState(false);

  const load = useCallback(() => api<{ data: Report[] }>(`/api/reports?status=verified&city=${encodeURIComponent(city)}`)
    .then(({ data }) => setReports(data), fail)
    .finally(() => setLoading(false)), [city, fail]);

  useEffect(() => {
    void load();
    const timer = window.setInterval(load, REFRESH_MS);
    return () => window.clearInterval(timer);
  }, [load]);

  const coord = findCity(city) || INDONESIA_CITIES[0];
  const visible = useMemo(() => sortByNearby(reports.filter((report) => type === "all" || report.type === type), here), [reports, type, here]);
  const nearby = here ? visible.filter((report) => (reportDistance(report, here) ?? Infinity) <= NEARBY_KM).length : 0;

  const changeCity = (name: string) => { setCity(name); setHere(null); setSelected(null); setLoading(true); };
  const findMe = async () => {
    setLocating(true);
    try {
      const point = await locate();
      const nearest = [...INDONESIA_CITIES].sort((a, b) => distanceKm(point, a) - distanceKm(point, b))[0];
      if (nearest.name !== city) changeCity(nearest.name);
      setHere(point);
    } catch (error) { fail(error); } finally { setLocating(false); }
  };
  const center = selected?.latitude != null && selected.longitude != null ? { lat: selected.latitude, lon: selected.longitude } : here || coord;

  return (
    <div className="lg:grid lg:h-[calc(100dvh-4rem)] lg:min-h-[36rem] lg:grid-cols-[26rem_minmax(0,1fr)]">
      <div className="relative h-[56dvh] min-h-88 lg:order-2 lg:h-full">
        <ReportMap center={center} city={coord} zoom={selected || here ? 14 : 13} reports={visible} selectedId={selected?.id ?? null} onSelect={setSelected} userLocation={here} />
        <div className="absolute inset-x-4 top-4 z-10 flex gap-2 lg:right-auto lg:left-6 lg:w-md">
          <CitySearch className="flex-1" placeholder={city} onPick={(next) => changeCity(next.name)} />
          <Button variant="outline" size="icon" loading={locating} onClick={findMe} aria-label="Pakai lokasi saya" title="Pakai lokasi saya" className="size-14 border-transparent text-brand shadow-float" icon={<Locate size={20} />} />
        </div>
      </div>

      <aside className="relative z-10 -mt-8 min-h-72 rounded-t-[2.25rem] bg-surface px-4 pt-6 pb-8 lg:mt-0 lg:overflow-y-auto lg:rounded-none lg:border-r lg:border-line lg:px-6">
        {selected ? (
          <article>
            <div className="mb-4 flex items-start justify-between gap-3">
              <div className="min-w-0"><h1 className="text-2xl leading-tight">{selected.location}</h1><p className="text-sm text-ink-2">{[selected.district, selected.city].filter(Boolean).join(", ")}</p></div>
              <Button variant="soft" size="icon" onClick={() => setSelected(null)} aria-label="Kembali ke daftar" icon={<X size={18} />} />
            </div>
            <ReportPhoto report={selected} className="aspect-4/3 w-full rounded-card" />
            <div className="mt-4 flex flex-wrap gap-1.5"><Badge tone={SEVERITY[selected.severity].tone}>{REPORT_TYPES[selected.type].label}, {SEVERITY[selected.severity].label.toLowerCase()}</Badge>{selected.auto_detected ? <Badge tone="blue">Dari data cuaca</Badge> : null}</div>
            <p className="mt-3 leading-relaxed">{selected.description}</p>
            <p className="mt-3 text-sm text-ink-2">{formatDateTime(selected.reported_at)}{selected.reporter_name ? `, oleh ${selected.reporter_name}` : ""}. {selected.upvotes} setuju, {selected.downvotes} tidak sesuai.</p>
          </article>
        ) : (
          <>
            <h1 className="text-2xl leading-tight">Laporan di {city}</h1>
            <p aria-live="polite" className="mt-1 mb-4 text-sm text-ink-2">{loading ? "Memuat titik laporan…" : `${visible.length} titik terverifikasi${here ? `, ${nearby} dalam ${NEARBY_KM} km dari kamu` : ""}.`}</p>
            <Chips label="Jenis laporan" value={type} onChange={setType} options={FILTERS} className="mb-3" />
            {loading ? <Skeleton className="h-64" /> : visible.length ? (
              <ul>
                {visible.map((report) => {
                  const distance = reportDistance(report, here);
                  return (
                    <li key={report.id}>
                      <button type="button" onClick={() => setSelected(report)} className="flex w-full items-center gap-3 rounded-tile p-2 text-left hover:bg-canvas">
                        <ReportPhoto report={report} className="size-16 shrink-0 rounded-control" />
                        <span className="min-w-0 flex-1"><b className="block truncate">{report.location}</b><span className="block truncate text-sm text-ink-2">{REPORT_TYPES[report.type].short} {SEVERITY[report.severity].label.toLowerCase()}, {formatDateTime(report.reported_at)}</span></span>
                        {distance !== null ? <span className={cn("text-sm font-semibold tabular-nums", distance <= NEARBY_KM ? "text-brand-deep" : "text-ink-3")}>{distance.toFixed(1)} km</span> : null}
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : <EmptyState art="peta" title="Belum ada titik laporan">Coba jenis lain, atau cari kota terdekat.</EmptyState>}
          </>
        )}
      </aside>
      {notice.view}
    </div>
  );
}

export default function MapPage() {
  return <RoleGate>{(user) => <MapView key={user.id} user={user} />}</RoleGate>;
}
