import { CircleCheck, TriangleAlert } from "lucide-react";
import type { EarthquakeInfo, WeatherWarningInfo } from "@/lib/bmkg";

export default function AlertPanel({ warnings, earthquakes }: { warnings: WeatherWarningInfo[]; earthquakes: EarthquakeInfo[] }) {
  if (!warnings.length && !earthquakes.length) {
    return <p className="flex items-center gap-3 rounded-card bg-leaf-soft px-5 py-4 text-[0.9375rem] font-semibold text-leaf-ink"><CircleCheck size={20} className="shrink-0" />Tidak ada peringatan BMKG untuk kota ini.</p>;
  }
  return (
    <section className="rounded-card bg-coral-soft p-5 md:p-6">
      <h2 className="flex items-center gap-2.5 font-bold text-coral-ink"><TriangleAlert size={20} />Peringatan BMKG</h2>
      <ul className="mt-3 space-y-3 text-[0.9375rem]">
        {warnings.slice(0, 2).map((warning) => <li key={`${warning.title}${warning.pubDate}`}><b className="block">{warning.title}</b><span className="line-clamp-3 text-ink-2">{warning.description}</span></li>)}
        {earthquakes.slice(0, 2).map((quake) => <li key={`${quake.dateTime}${quake.region}`}><b className="block">Gempa M{quake.magnitude}, sekitar {quake.distanceToCityKm} km dari kota</b><span className="text-ink-2">{quake.region}</span></li>)}
      </ul>
    </section>
  );
}
