import { AlertTriangle, RadioTower, Waves } from "lucide-react";
import type { EarthquakeInfo, WeatherWarningInfo } from "@/lib/bmkg";

export default function WarningBanner({
  warnings,
  latestEarthquake,
  nearbyCount,
}: {
  warnings: WeatherWarningInfo[];
  latestEarthquake: EarthquakeInfo | null;
  nearbyCount: number;
}) {
  const hasWeatherWarning = warnings.some((warning) => warning.isRelevant);
  const earthquakeNear = latestEarthquake?.isNearCity;

  if (!hasWeatherWarning && !earthquakeNear && nearbyCount === 0) {
    return (
      <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/20 p-4 flex items-start gap-3">
        <RadioTower size={18} className="text-emerald-300 mt-0.5" />
        <div>
          <p className="text-emerald-300 font-semibold text-sm">Tidak ada warning lokal kritis</p>
          <p className="text-slate-400 text-sm">Pantauan BMKG tidak menunjukkan peringatan cuaca atau gempa dekat kota pilihan saat ini.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-red-500/10 border border-red-500/25 p-4 space-y-3 shadow-lg shadow-red-950/20">
      <div className="flex items-start gap-3">
        <AlertTriangle size={18} className="text-red-300 mt-0.5" />
        <div>
          <p className="text-red-200 font-semibold text-sm">Warning perjalanan aktif</p>
          <p className="text-slate-400 text-sm">Cek kondisi terbaru sebelum berangkat.</p>
        </div>
      </div>

      {earthquakeNear && latestEarthquake && (
        <div className="rounded-xl bg-white/5 border border-white/10 p-3 flex gap-3">
          <Waves size={16} className="text-orange-300 mt-0.5" />
          <div>
            <p className="text-white text-sm font-medium">Gempa terbaru relatif dekat</p>
            <p className="text-slate-400 text-xs">
              M {latestEarthquake.magnitude}, {latestEarthquake.region}, jarak sekitar {latestEarthquake.distanceToCityKm} km.
            </p>
          </div>
        </div>
      )}

      {warnings.filter((warning) => warning.isRelevant).slice(0, 2).map((warning) => (
        <div key={`${warning.title}-${warning.pubDate}`} className="rounded-xl bg-white/5 border border-white/10 p-3">
          <p className="text-white text-sm font-medium">{warning.title}</p>
          <p className="text-slate-400 text-xs mt-1 line-clamp-3">{warning.description}</p>
        </div>
      ))}
    </div>
  );
}
