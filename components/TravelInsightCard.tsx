import { Clock3, Route, TrafficCone } from "lucide-react";
import type { BestDepartureSlot, TrafficPrediction } from "@/lib/weather";

export default function TravelInsightCard({
  bestDeparture,
  traffic,
}: {
  bestDeparture: BestDepartureSlot | null;
  traffic: TrafficPrediction | null;
}) {
  const trafficClass =
    traffic?.level === "buruk"
      ? "text-red-400 bg-red-500/10 border-red-500/20"
      : traffic?.level === "sedang"
        ? "text-yellow-400 bg-yellow-500/10 border-yellow-500/20"
        : "text-emerald-400 bg-emerald-500/10 border-emerald-500/20";

  return (
    <div className="rounded-2xl bg-white/3 border border-white/10 p-6 backdrop-blur-sm hover:-translate-y-1 transition-all duration-300">
      <div className="flex items-start justify-between mb-5">
        <div>
          <h3 className="text-white font-semibold text-lg">Smart Travel Insight</h3>
          <p className="text-slate-500 text-sm">Insight dari forecast cuaca dan laporan komunitas</p>
        </div>
        <div className="w-11 h-11 rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center">
          <Route size={19} className="text-violet-300" />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
          <div className="flex items-center gap-2 text-slate-500 text-xs mb-2">
            <Clock3 size={14} />
            Estimasi waktu terbaik
          </div>
          <p className="text-2xl font-bold text-white">{bestDeparture?.hour || "-"}</p>
          <p className="text-slate-400 text-sm mt-2">{bestDeparture?.reason || "Data forecast belum cukup."}</p>
        </div>

        <div className={`rounded-2xl border p-4 ${trafficClass}`}>
          <div className="flex items-center gap-2 text-xs mb-2 opacity-80">
            <TrafficCone size={14} />
            Prediksi kepadatan
          </div>
          <p className="text-2xl font-bold">{traffic?.label || "-"}</p>
          <p className="text-slate-400 text-sm mt-2">{traffic?.reason || "Belum ada laporan kemacetan terbaru."}</p>
        </div>
      </div>
    </div>
  );
}
