import { Cloud, CloudFog, CloudLightning, CloudRain, CloudSun, Moon, Sun } from "lucide-react";
import Card from "@/components/ui/Card";
import type { HourlyForecastPoint } from "@/lib/weather";

function WeatherIcon({ code, hour }: { code: number; hour: number }) {
  const props = { size: 26, "aria-hidden": true } as const;
  if (code >= 95) return <CloudLightning {...props} className="text-[#7c54c9]" />;
  if (code >= 51) return <CloudRain {...props} className="text-brand" />;
  if (code >= 45) return <CloudFog {...props} className="text-ink-3" />;
  if (code === 3) return <Cloud {...props} className="text-ink-3" />;
  if (hour < 6 || hour >= 18) return <Moon {...props} className="text-[#5b6fc0]" />;
  return code === 2 ? <CloudSun {...props} className="text-[#d98d0b]" /> : <Sun {...props} className="text-[#d98d0b]" />;
}

export default function ForecastStrip({ forecast }: { forecast: HourlyForecastPoint[] }) {
  const days = forecast.reduce<Array<{ day: string; hours: HourlyForecastPoint[] }>>((groups, point) => {
    const day = point.time.slice(0, 10);
    const last = groups.at(-1);
    if (last?.day === day) last.hours.push(point);
    else groups.push({ day, hours: [point] });
    return groups;
  }, []);
  if (!days.length) return null;
  return (
    <Card title="Prakiraan 48 jam" description="Persentase adalah peluang hujan.">
      <div className="-mx-5 flex gap-6 overflow-x-auto px-5 pb-2 md:-mx-6 md:px-6" tabIndex={0} role="region" aria-label="Prakiraan per jam, geser ke samping">
        {days.map(({ day, hours }, index) => (
          <div key={day} className="shrink-0">
            <p className="sticky left-0 mb-2 w-fit text-sm font-bold">{index === 0 ? "Hari ini" : new Date(`${day}T12:00:00`).toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "short" })}</p>
            <ol className="flex">
              {hours.map((point) => (
                <li key={point.time} title={point.description} className="flex w-16 flex-col items-center gap-2 rounded-tile py-3 text-sm tabular-nums">
                  <span className="text-ink-2">{point.hour}</span>
                  <WeatherIcon code={point.weatherCode} hour={Number(point.time.slice(11, 13))} />
                  <b className="text-base">{point.temperature}°</b>
                  <span className={point.precipitationProbability >= 60 ? "font-bold text-brand-deep" : "text-ink-3"}>{point.precipitationProbability}%</span>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
    </Card>
  );
}
