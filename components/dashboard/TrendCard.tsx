"use client";

import { useEffect, useMemo, useState } from "react";
import ColumnChart, { type Column } from "@/components/charts/ColumnChart";
import Card from "@/components/ui/Card";
import Chips from "@/components/ui/Chips";
import Skeleton from "@/components/ui/Skeleton";
import { api } from "@/lib/api";
import { formatDay, formatHour } from "@/lib/format";

type Point = { hour: string; value: number };
type Mode = "reports" | "aqi";
const aqiNote = (value: number) => (value <= 50 ? "baik" : value <= 100 ? "sedang" : "buruk");

function bucketize(points: Point[], mode: Mode): Column[] {
  const columns: Column[] = [];
  for (let index = 0; index < points.length; index += 4) {
    const chunk = points.slice(index, index + 4);
    const total = chunk.reduce((sum, point) => sum + point.value, 0);
    const start = chunk[0].hour;
    const end = new Date(new Date(chunk.at(-1)!.hour).getTime() + 3_600_000);
    columns.push({ id: start, label: formatHour(start), sublabel: formatDay(start), full: `${formatDay(start)}, ${formatHour(start)} sampai ${formatHour(end)}`, value: mode === "aqi" ? Math.round(total / chunk.length) : total });
  }
  return columns;
}

export default function TrendCard({ city }: { city: string }) {
  const [mode, setMode] = useState<Mode>("reports");
  const [state, setState] = useState<{ city: string; reports: Point[]; aqi: Point[] } | null>(null);
  useEffect(() => {
    let active = true;
    api<{ reports?: Point[]; aqi?: Point[] }>(`/api/trends?city=${encodeURIComponent(city)}`)
      .then((data) => ({ city, reports: data.reports || [], aqi: data.aqi || [] }), () => ({ city, reports: [], aqi: [] }))
      .then((next) => { if (active) setState(next); });
    return () => { active = false; };
  }, [city]);
  const columns = useMemo(() => (state ? bucketize(state[mode], mode) : []), [state, mode]);
  const hasData = columns.some((column) => column.value > 0);

  return (
    <Card
      tint="coral"
      art="bus"
      title="48 jam terakhir"
      description={mode === "reports" ? "Jumlah laporan macet terverifikasi per empat jam." : "Rata-rata AQI per empat jam. Di atas 100 berarti buruk."}
      action={<Chips label="Data yang ditampilkan" value={mode} onChange={setMode} options={[{ value: "reports", label: "Macet" }, { value: "aqi", label: "Udara" }]} />}
    >
      {!state || state.city !== city ? <Skeleton className="h-60" /> : hasData ? (
        <ColumnChart data={columns} unit={mode === "aqi" ? "AQI" : "laporan"} caption={`Tren 48 jam ${city}`} note={mode === "aqi" ? aqiNote : undefined} />
      ) : <p className="py-10 text-center text-ink-2">{mode === "aqi" ? "Data udara belum tersedia." : "Tidak ada laporan macet dalam 48 jam terakhir."}</p>}
    </Card>
  );
}
