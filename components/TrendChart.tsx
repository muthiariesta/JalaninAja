"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Activity, BarChart3, CalendarDays, Car, Gauge, TrendingUp } from "lucide-react";

type TrendPoint = { hour: string; value: number; rush_hour?: number };
type TrendPayload = { reports: TrendPoint[]; aqi: TrendPoint[]; pm25?: TrendPoint[]; pm10?: TrendPoint[] };
type Mode = "traffic" | "aqi";
type Bucket = {
  id: string;
  label: string;
  dateLabel: string;
  fullLabel: string;
  value: number;
};

const MODES: Array<{ value: Mode; label: string; icon: ReactNode; suffix: string; measure: string; title: string; zeroLabel: string; totalLabel: string; empty: string }> = [
  {
    value: "traffic",
    label: "Kemacetan",
    icon: <Car size={14} />,
    suffix: " laporan",
    measure: "Laporan macet",
    title: "Jam paling ramai",
    zeroLabel: "Tanpa laporan macet",
    totalLabel: "Total laporan macet",
    empty: "Belum ada laporan macet terverifikasi dalam 48 jam terakhir.",
  },
  {
    value: "aqi",
    label: "AQI",
    icon: <Gauge size={14} />,
    suffix: " AQI",
    measure: "Skor AQI rata-rata",
    title: "AQI tertinggi",
    zeroLabel: "AQI 0",
    totalLabel: "Rata-rata AQI",
    empty: "Belum ada data kualitas udara dalam 48 jam terakhir.",
  },
];

function parseDate(iso: string) {
  return new Date(iso);
}

function labelHour(iso: string) {
  return parseDate(iso).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", hour12: false }).replace(":", ".");
}

function compactDate(iso: string) {
  return parseDate(iso).toLocaleDateString("id-ID", { day: "2-digit", month: "short" });
}

function fullDate(iso: string) {
  return parseDate(iso).toLocaleDateString("id-ID", { weekday: "short", day: "2-digit", month: "short" });
}

function aqiLabel(value: number) {
  if (value <= 50) return "Baik";
  if (value <= 100) return "Sedang";
  return "Buruk";
}

function formatValue(mode: Mode, value: number) {
  if (mode === "aqi") return Math.round(value).toString();
  return Math.round(value).toString();
}

function bucketize(points: TrendPoint[], mode: Mode): Bucket[] {
  const sorted = [...points].sort((a, b) => parseDate(a.hour).getTime() - parseDate(b.hour).getTime());
  const chunks: Bucket[] = [];
  for (let index = 0; index < sorted.length; index += 4) {
    const chunk = sorted.slice(index, index + 4);
    if (!chunk.length) continue;
    const total = chunk.reduce((sum, item) => sum + (Number.isFinite(item.value) ? item.value : 0), 0);
    const value = mode === "aqi" ? Math.round(total / chunk.length) : total;
    const start = chunk[0];
    const end = chunk[chunk.length - 1];
    chunks.push({
      id: start.hour,
      label: `${labelHour(start.hour)}-${labelHour(end.hour)}`,
      dateLabel: compactDate(start.hour),
      fullLabel: `${fullDate(start.hour)}, ${labelHour(start.hour)}-${labelHour(end.hour)}`,
      value,
    });
  }
  return chunks;
}

function tooltipPosition(index: number, total: number): string {
  if (index <= 1) return "left-0 translate-x-0";
  if (index >= total - 2) return "right-0 translate-x-0";
  return "left-1/2 -translate-x-1/2";
}

export default function TrendChart({ city }: { city: string }) {
  const [mode, setMode] = useState<Mode>("traffic");
  const [payload, setPayload] = useState<TrendPayload | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(`/api/trends?city=${encodeURIComponent(city)}`, { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (active) setPayload({ reports: data.reports || [], aqi: data.aqi || [], pm25: data.pm25 || [], pm10: data.pm10 || [] });
      })
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [city]);

  const activeMode = MODES.find((item) => item.value === mode) || MODES[0];
  const rawPoints = mode === "traffic" ? payload?.reports || [] : payload?.aqi || [];
  const buckets = useMemo(() => bucketize(rawPoints, mode), [rawPoints, mode]);
  const maxBucket = useMemo(() => buckets.length ? [...buckets].sort((a, b) => b.value - a.value)[0] : null, [buckets]);
  const maxValue = Math.max(maxBucket?.value || 0, 1);
  const totalValue = mode === "aqi"
    ? (buckets.length ? Math.round(buckets.reduce((sum, bucket) => sum + bucket.value, 0) / buckets.length) : 0)
    : buckets.reduce((sum, bucket) => sum + bucket.value, 0);
  const zeroBuckets = buckets.filter((bucket) => bucket.value === 0).length;

  return (
    <div className="relative overflow-visible rounded-3xl border border-white/10 bg-gradient-to-br from-white/[0.07] to-blue-500/[0.03] p-5 backdrop-blur-sm">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="mb-1 flex items-center gap-2 font-semibold text-white"><BarChart3 size={16} className="text-blue-200" /> Tren 48 Jam Terakhir</div>
          <p className="text-xs text-blue-100/55">Fokus pada kemacetan dan kualitas udara. Satu titik mewakili empat jam.</p>
        </div>
        <div className="flex gap-2">
          {MODES.map((item) => (
            <button key={item.value} onClick={() => setMode(item.value)} className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition-all ${mode === item.value ? "border-blue-300/40 bg-blue-500/30 text-blue-50 shadow-lg shadow-blue-500/10" : "border-white/10 bg-white/5 text-blue-100/70 hover:bg-white/10"}`}>{item.icon}{item.label}</button>
          ))}
        </div>
      </div>

      {loading ? <div className="h-64 animate-pulse rounded-2xl border border-white/10 bg-white/5" /> : buckets.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-slate-950/30 p-6 text-sm text-blue-100/65">{activeMode.empty}</div>
      ) : (
        <>
          <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <InfoBox icon={<TrendingUp size={13} />} label={activeMode.title} value={maxBucket ? maxBucket.fullLabel : "Belum ada data"} note={maxBucket ? `${formatValue(mode, maxBucket.value)}${activeMode.suffix}${mode === "aqi" ? ` · ${aqiLabel(maxBucket.value)}` : ""}` : `0${activeMode.suffix}`} highlight />
            <InfoBox label={activeMode.totalLabel} value={`${formatValue(mode, totalValue)}${activeMode.suffix}${mode === "aqi" ? ` · ${aqiLabel(totalValue)}` : ""}`} />
            <InfoBox label={activeMode.zeroLabel} value={`${zeroBuckets} dari ${buckets.length} rentang`} />
          </div>

          <div className="relative overflow-visible rounded-2xl border border-white/10 bg-slate-950/30 p-4 pt-14">
            <div className="overflow-x-auto overflow-y-visible pb-4">
              <div className="grid min-w-[780px] grid-cols-12 gap-3 px-8 sm:min-w-0 sm:px-2">
              {buckets.map((bucket, index) => {
                const isMax = !!maxBucket && maxBucket.id === bucket.id && bucket.value === maxBucket.value;
                const isEmpty = bucket.value === 0;
                const height = isEmpty ? 8 : Math.max(22, Math.round((bucket.value / maxValue) * 170));
                const displayValue = `${formatValue(mode, bucket.value)}${activeMode.suffix}`;
                return (
                  <div key={bucket.id} className="group relative flex h-56 flex-col items-center justify-end gap-2">
                    <div className={`pointer-events-none absolute top-1/2 z-[999] hidden w-56 -translate-y-1/2 rounded-2xl border border-blue-300/25 bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950 px-3 py-2 text-left text-[11px] text-blue-50 shadow-2xl shadow-slate-950/80 group-hover:block ${tooltipPosition(index, buckets.length)}`}>
                      <p className="flex items-center gap-1.5 font-semibold text-white"><CalendarDays size={12} /> {bucket.fullLabel}</p>
                      <p className="mt-1 text-blue-100/75">{activeMode.measure}: <b className="text-white">{displayValue}</b>{mode === "aqi" ? ` · ${aqiLabel(bucket.value)}` : ""}</p>
                      {mode === "aqi" ? <p className="mt-1 text-blue-100/60">Kategori: 0–50 baik, 51–100 sedang, &gt;100 buruk.</p> : null}
                      <p className="mt-1 flex items-center gap-1.5 text-blue-100/60"><Activity size={11} /> {isEmpty ? "Nilai pada rentang ini adalah 0." : isMax ? "Ini nilai tertinggi dalam 48 jam." : "Data untuk rentang 4 jam ini."}</p>
                    </div>
                    <div className={`w-full rounded-t-2xl border transition-all group-hover:brightness-125 ${isMax ? "border-amber-200/70" : isEmpty ? "border-white/10 opacity-70" : "border-blue-200/20"}`} style={{ height, background: isMax ? "linear-gradient(180deg,#facc15,#2563eb)" : isEmpty ? "linear-gradient(180deg,rgba(148,163,184,.4),rgba(51,65,85,.25))" : "linear-gradient(180deg,#38bdf8,#2563eb)" }} />
                    <div className="min-h-9 text-center leading-tight">
                      <p className="text-[10px] font-semibold text-blue-100/75">{bucket.dateLabel}</p>
                      <p className="text-[10px] text-blue-100/45">{bucket.label.split("-")[0]}</p>
                    </div>
                  </div>
                );
              })}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function InfoBox({ label, value, note, icon, highlight = false }: { label: string; value: string; note?: string; icon?: ReactNode; highlight?: boolean }) {
  return (
    <div className={`rounded-2xl border px-4 py-3 ${highlight ? "border-blue-300/30 bg-blue-500/10" : "border-white/10 bg-white/5"}`}>
      <p className="mb-1 flex items-center gap-1.5 text-xs text-blue-100/50">{icon}{label}</p>
      <p className="text-sm font-semibold text-white">{value}</p>
      {note ? <p className="mt-1 text-xs text-blue-100/55">{note}</p> : null}
    </div>
  );
}
