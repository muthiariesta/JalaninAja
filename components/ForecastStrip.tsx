import type { HourlyForecastPoint } from "@/lib/weather";

function forecastDate(time: string): Date {
  return new Date(/Z$|[+-]\d{2}:?\d{2}$/.test(time) ? time : `${time}+07:00`);
}

function parseForecastTime(time: string): number {
  return forecastDate(time).getTime();
}

function forecastDateLabel(time: string): string {
  return forecastDate(time).toLocaleDateString("id-ID", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    timeZone: "Asia/Jakarta",
  });
}

export default function ForecastStrip({ forecast }: { forecast: HourlyForecastPoint[] }) {
  const upcoming = forecast
    .filter((item) => parseForecastTime(item.time) > Date.now())
    .sort((a, b) => parseForecastTime(a.time) - parseForecastTime(b.time))
    .slice(0, 48);
  if (!upcoming.length) return null;

  return (
    <div className="rounded-2xl bg-white/3 border border-white/10 p-5 backdrop-blur-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-white font-semibold">Prakiraan 48 Jam</h3>
        <span className="text-slate-500 text-xs">Per jam dari waktu sekarang</span>
      </div>
      <div className="flex gap-3 overflow-x-auto pb-1">
        {upcoming.map((item) => (
          <div
            key={item.time}
            className="min-w-[92px] rounded-2xl bg-white/5 border border-white/10 p-3 hover:bg-white/10 hover:-translate-y-1 transition-all duration-300"
          >
            <p className="text-slate-400 text-[11px] leading-tight">{forecastDateLabel(item.time)}</p>
            <p className="text-slate-500 text-xs mb-2">{item.hour}</p>
            <p className="text-white font-semibold">{item.temperature}°C</p>
            <p className="text-blue-300 text-xs mt-1">{item.precipitationProbability}% hujan</p>
            <p className="text-slate-500 text-[11px] mt-1 truncate">{item.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
