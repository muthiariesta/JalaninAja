import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import type { AirQualityData } from "@/lib/weather";

const TONE = { Baik: "green", Sedang: "yellow", Buruk: "red" } as const;

export default function AirQualityCard({ airQuality }: { airQuality: AirQualityData | null }) {
  if (!airQuality) return <Card title="Kualitas udara"><p className="text-sm text-ink-2">Data untuk kota ini belum tersedia.</p></Card>;
  return (
    <Card title="Kualitas udara" action={<Badge tone={TONE[airQuality.label as keyof typeof TONE] || "gray"}>{airQuality.label}</Badge>}>
      <p className="text-4xl font-extrabold tracking-tight tabular-nums">{airQuality.aqi} <span className="text-sm font-semibold tracking-normal text-ink-2">AQI US</span></p>
      <div className="relative mt-4 grid h-3 grid-cols-[50fr_50fr_100fr] gap-0.5" aria-hidden>
        <span className="rounded-l-full bg-[#7ccf9f]" /><span className="bg-sun" /><span className="rounded-r-full bg-[#ee8a80]" />
        <span className="absolute top-1/2 size-5 -translate-1/2 rounded-full border-4 border-ink bg-white" style={{ left: `clamp(10px, ${Math.min(airQuality.aqi, 200) / 2}%, calc(100% - 10px))` }} />
      </div>
      <dl className="mt-5 grid grid-cols-2 gap-4 text-sm">
        <div><dt className="text-ink-2">PM2.5</dt><dd className="font-bold tabular-nums">{String(airQuality.pm25).replace(".", ",")} µg/m³</dd></div>
        <div><dt className="text-ink-2">PM10</dt><dd className="font-bold tabular-nums">{String(airQuality.pm10).replace(".", ",")} µg/m³</dd></div>
      </dl>
      <p className="mt-4 text-sm text-ink-2">{airQuality.recommendation}</p>
    </Card>
  );
}
