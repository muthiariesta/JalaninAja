import { Activity, Gauge, Wind } from "lucide-react";
import type { AirQualityData } from "@/lib/weather";

export default function AirQualityCard({ airQuality }: { airQuality: AirQualityData | null }) {
  if (!airQuality) {
    return (
      <div className="rounded-2xl bg-white/3 border border-white/10 p-6 backdrop-blur-sm">
        <h3 className="text-white font-semibold text-lg mb-2">Kualitas Udara</h3>
        <p className="text-slate-500 text-sm">Data AQI belum tersedia untuk titik ini.</p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-white/3 border border-white/10 p-6 backdrop-blur-sm hover:-translate-y-1 hover:bg-white/[0.05] transition-all duration-300">
      <div className="flex items-start justify-between mb-5">
        <div>
          <h3 className="text-white font-semibold text-lg">Kualitas Udara</h3>
          <p className="text-slate-500 text-sm">US AQI saat ini. Baik 0-50, sedang 51-100, buruk di atas 100</p>
        </div>
        <div className="w-11 h-11 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
          <Wind size={19} className="text-cyan-300" />
        </div>
      </div>

      <div className="flex items-end gap-3 mb-4">
        <span className="text-5xl font-bold tracking-tighter text-white">{airQuality.aqi}</span>
        <div className="mb-1">
          <p className={`font-semibold ${airQuality.color}`}>{airQuality.label}</p>
          <p className="text-slate-500 text-xs">US AQI</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-4">
        <Metric icon={<Activity size={14} />} label="PM2.5" value={`${airQuality.pm25} µg/m³`} />
        <Metric icon={<Gauge size={14} />} label="PM10" value={`${airQuality.pm10} µg/m³`} />
      </div>

      <p className="text-slate-400 text-sm leading-relaxed">{airQuality.recommendation}</p>
    </div>
  );
}

function Metric({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-xl bg-white/5 border border-white/10 p-3">
      <div className="flex items-center gap-1.5 text-slate-500 text-xs mb-1">
        {icon}
        {label}
      </div>
      <p className="text-white text-sm font-semibold">{value}</p>
    </div>
  );
}
