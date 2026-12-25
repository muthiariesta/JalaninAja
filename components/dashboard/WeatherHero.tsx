import type { ReactNode } from "react";
import SceneBackdrop from "@/components/layout/SceneBackdrop";
import { SCENES, type SceneName } from "@/lib/scene";
import type { WeatherData } from "@/lib/weather";
import { cn } from "@/lib/cn";

/** Pemandangan kota yang mengikuti cuaca dan jam setempat. */
export default function WeatherHero({ city, province, weather, scene, loading, search, actions }: { city: string; province: string; weather: WeatherData | null; scene: SceneName; loading: boolean; search: ReactNode; actions: ReactNode }) {
  const dark = SCENES[scene].dark;
  return (
    <div className="relative isolate">
      <SceneBackdrop scene={scene} priority className="-z-10" />
      <div className={cn("page flex min-h-[34rem] flex-col pt-4 md:min-h-[max(33rem,40vw)] md:pt-6", dark && "text-white")}>
        <div className="flex items-center gap-2 md:justify-between">
          <div className="min-w-0 flex-1 text-ink md:max-w-md">{search}</div>
          <div className="flex shrink-0 gap-2">{actions}</div>
        </div>
        <div className="mt-6 md:mt-8">
          <h1 className="text-2xl font-extrabold md:text-3xl">{city}</h1>
          <p className={dark ? "text-white/85" : "text-ink-2"}>{province || "Indonesia"}</p>
          {weather ? (
            <div className="mt-2 flex items-end gap-4">
              <span className="text-7xl leading-none font-extrabold tracking-tighter tabular-nums md:text-8xl">{weather.temperature}°</span>
              <p className="pb-1.5 leading-snug"><b className="block text-lg">{weather.description}</b>Terasa {weather.feelsLike}°</p>
            </div>
          ) : (
            <p className="mt-3 max-w-xs font-semibold">{loading ? "Mengambil cuaca terbaru…" : "Cuaca belum bisa dimuat. Tekan segarkan untuk mencoba lagi."}</p>
          )}
        </div>
      </div>
    </div>
  );
}
