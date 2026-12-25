import Art from "@/components/ui/Art";
import type { AirQualityData } from "@/lib/weather";
import { TINT, type Tint } from "@/lib/tint";
import { cn } from "@/lib/cn";

const LEVEL: Record<string, Tint> = { Baik: "mint", Sedang: "sun", Buruk: "coral" };

export default function AirQualityCard({ airQuality }: { airQuality: AirQualityData | null }) {
  const tint = LEVEL[airQuality?.label || ""] || "mint";
  return (
    <section className={cn("tinted relative mt-2 rounded-[2.25rem] rounded-tr-[6rem] p-6", TINT[tint])}>
      <Art name="daun" sizes="144px" className="absolute -top-6 -right-1 size-34 rotate-6" />
      <h2 className="text-xl">Kualitas udara</h2>
      {airQuality ? (
        <>
          <p className="mt-3 font-display text-6xl leading-none">{airQuality.aqi}</p>
          <p className="mt-1 text-sm font-semibold text-[var(--tint-ink)]">AQI US, {airQuality.label.toLowerCase()}</p>
          <div className="mt-5 rounded-[1.4rem] bg-white/75 p-4">
            <div className="relative grid h-4 grid-cols-[50fr_50fr_100fr] gap-1" aria-hidden>
              <span className="rounded-l-full bg-[#6fd3a0]" /><span className="bg-[#ffc53d]" /><span className="rounded-r-full bg-[#ff8d7e]" />
              <span className="absolute top-1/2 size-6 -translate-1/2 rounded-full border-[5px] border-ink bg-white" style={{ left: `clamp(12px, ${Math.min(airQuality.aqi, 200) / 2}%, calc(100% - 12px))` }} />
            </div>
            <dl className="mt-4 grid grid-cols-2 text-sm">
              <div><dt>PM2.5</dt><dd className="font-bold tabular-nums">{String(airQuality.pm25).replace(".", ",")} µg/m³</dd></div>
              <div><dt>PM10</dt><dd className="font-bold tabular-nums">{String(airQuality.pm10).replace(".", ",")} µg/m³</dd></div>
            </dl>
          </div>
          <p className="mt-4 text-sm">{airQuality.recommendation}</p>
        </>
      ) : <p className="mt-2 max-w-40 text-sm">Data untuk kota ini belum tersedia.</p>}
    </section>
  );
}
