import Art, { type ArtName } from "@/components/ui/Art";
import type { HourlyForecastPoint } from "@/lib/weather";
import { cn } from "@/lib/cn";

function artFor(code: number, hour: number): ArtName {
  if (code >= 95) return "w-petir";
  if (code >= 51) return "w-hujan";
  if (code >= 45) return "w-kabut";
  if (code === 3) return "w-awan";
  if (hour < 6 || hour >= 18) return "w-malam";
  return code === 2 ? "w-cerah-awan" : "w-cerah";
}

/** Warna langit pada jam tertentu; kolom yang bersebelahan menyambung jadi satu gradasi. */
const SKY: Array<[hour: number, color: string]> = [[0, "#1c2a63"], [4, "#2f3f86"], [5.5, "#8d7fc4"], [6.5, "#ffc98f"], [8, "#a9d8ff"], [12, "#7cc2ff"], [16, "#a4d2fb"], [17.3, "#ffbe85"], [18.3, "#8f74bd"], [19.5, "#2f3f86"], [24, "#1c2a63"]];
function skyAt(hour: number) {
  const next = Math.max(1, SKY.findIndex(([at]) => at >= hour));
  const [fromHour, from] = SKY[next - 1];
  const [toHour, to] = SKY[next];
  return `color-mix(in oklab, ${to} ${Math.round(((hour - fromHour) / (toHour - fromHour)) * 100)}%, ${from})`;
}

export default function ForecastStrip({ forecast }: { forecast: HourlyForecastPoint[] }) {
  if (!forecast.length) return null;
  return (
    <section>
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4"><h2 className="text-xl md:text-2xl">Langit 48 jam ke depan</h2><p className="text-sm text-ink-2">Persentase adalah peluang hujan</p></div>
      <ol tabIndex={0} aria-label="Prakiraan per jam, geser ke samping" className="flex overflow-x-auto rounded-[2.25rem] shadow-float">
        {forecast.map((point, index) => {
          const hour = Number(point.time.slice(11, 13));
          const night = hour < 6 || hour >= 18;
          const newDay = index === 0 || hour === 0;
          return (
            <li key={point.time} title={point.description} className={cn("flex w-[4.75rem] shrink-0 flex-col items-center pt-3 pb-4 text-sm tabular-nums", night ? "text-white" : "text-ink")} style={{ background: `linear-gradient(90deg, ${skyAt(hour)}, ${skyAt(hour + 1)})` }}>
              <b className="h-5 text-xs whitespace-nowrap">{newDay ? (index === 0 ? "Hari ini" : new Date(`${point.time.slice(0, 10)}T12:00:00`).toLocaleDateString("id-ID", { weekday: "short", day: "numeric" })) : null}</b>
              <span>{point.hour}</span>
              <Art name={artFor(point.weatherCode, hour)} sizes="64px" className="my-1 size-15" />
              <span className="font-display text-xl">{point.temperature}°</span>
              <span className={cn("mt-1 rounded-full px-2 py-0.5 text-xs font-semibold", point.precipitationProbability >= 60 ? "bg-white text-brand-deep" : "")}>{point.precipitationProbability}%</span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
