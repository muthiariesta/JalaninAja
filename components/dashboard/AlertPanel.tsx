import Art from "@/components/ui/Art";
import type { EarthquakeInfo, WeatherWarningInfo } from "@/lib/bmkg";
import { TINT } from "@/lib/tint";
import { cn } from "@/lib/cn";

export default function AlertPanel({ warnings, earthquakes }: { warnings: WeatherWarningInfo[]; earthquakes: EarthquakeInfo[] }) {
  const calm = !warnings.length && !earthquakes.length;
  return (
    <section className={cn("tinted relative mt-3 rounded-[2.25rem] p-5 pl-28", calm && "rounded-l-[4rem]", TINT[calm ? "mint" : "coral"])}>
      <Art name={calm ? "perisai" : "sirene"} sizes="128px" className={cn("absolute left-2 size-24", calm ? "top-1/2 -translate-y-1/2" : "-top-4")} />
      <h2 className="text-lg leading-tight">{calm ? "Aman dari peringatan" : "Peringatan BMKG"}</h2>
      {calm ? <p className="mt-0.5 text-sm">BMKG tidak mengeluarkan peringatan cuaca atau gempa untuk kota ini.</p> : (
        <ul className="mt-2 space-y-3 text-sm">
          {warnings.slice(0, 2).map((warning) => <li key={`${warning.title}${warning.pubDate}`}><b className="block">{warning.title}</b><span className="line-clamp-3">{warning.description}</span></li>)}
          {earthquakes.slice(0, 2).map((quake) => <li key={`${quake.dateTime}${quake.region}`}><b className="block">Gempa M{quake.magnitude}, sekitar {quake.distanceToCityKm} km dari kota</b>{quake.region}</li>)}
        </ul>
      )}
    </section>
  );
}
