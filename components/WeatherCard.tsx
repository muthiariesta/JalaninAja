import { Droplets, Wind, Eye, Sun, CloudRain } from "lucide-react";
import type { WeatherData } from "@/lib/weather";

interface WeatherCardProps {
  weather: WeatherData;
  province: string;
}

export default function WeatherCard({ weather, province }: WeatherCardProps) {
  return (
    <div className="rounded-2xl bg-gradient-to-br from-blue-600/20 to-violet-600/20 border border-blue-500/20 p-6 backdrop-blur-sm">
      <div className="flex items-start justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-white">{weather.city}</h2>
          <p className="text-slate-400 text-sm mt-0.5">{province} · Indonesia</p>
        </div>
        <span className="text-5xl leading-none">{weather.icon}</span>
      </div>

      <div className="mb-6">
        <div className="flex items-end gap-2">
          <span className="text-6xl font-bold text-white tracking-tighter">{weather.temperature}°</span>
          <span className="text-slate-400 mb-3 text-lg">C</span>
        </div>
        <p className="text-slate-300 font-medium">{weather.description}</p>
        <p className="text-slate-500 text-sm mt-0.5">Terasa seperti {weather.feelsLike}°C</p>
      </div>

      {weather.isRaining && (
        <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-500/20 border border-blue-500/30 mb-5 w-fit">
          <CloudRain size={14} className="text-blue-400" />
          <span className="text-blue-300 text-sm font-medium">
            Presipitasi: {weather.precipitation} mm
          </span>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatItem icon={<Droplets size={14} className="text-blue-400" />} label="Kelembapan" value={`${weather.humidity}%`} />
        <StatItem icon={<Wind size={14} className="text-violet-400" />} label="Kec. Angin" value={`${weather.windSpeed} km/h`} />
        <StatItem icon={<Eye size={14} className="text-cyan-400" />} label="Visibilitas" value={`${weather.visibility} km`} />
        <StatItem icon={<Sun size={14} className="text-yellow-400" />} label="Indeks UV" value={weather.uvIndex.toFixed(1)} />
      </div>
    </div>
  );
}

function StatItem({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1 p-3 rounded-xl bg-white/5 border border-white/10">
      <div className="flex items-center gap-1.5">
        {icon}
        <span className="text-slate-500 text-xs">{label}</span>
      </div>
      <span className="text-white font-semibold text-sm">{value}</span>
    </div>
  );
}
