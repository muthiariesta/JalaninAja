import { getSafetyLabel, getTravelRecommendations } from "@/lib/weather";
import type { AirQualityData, BestDepartureSlot, TrafficPrediction, WeatherData } from "@/lib/weather";
import { ShieldCheck, ShieldAlert } from "lucide-react";

interface SafetyCardProps {
  weather: WeatherData;
  score: number;
  airQuality?: AirQualityData | null;
  bestDeparture?: BestDepartureSlot | null;
  traffic?: TrafficPrediction | null;
}

export default function SafetyCard({ weather, score, airQuality, bestDeparture, traffic }: SafetyCardProps) {
  const { label, color, bg } = getSafetyLabel(score);
  const recommendations = getTravelRecommendations(weather, score, airQuality, bestDeparture, traffic);

  const circumference = 2 * Math.PI * 40;
  const dash = (score / 100) * circumference;

  const arcColor =
    score >= 80 ? "#34d399" : score >= 60 ? "#fbbf24" : score >= 40 ? "#fb923c" : "#f87171";

  return (
    <div className="rounded-2xl bg-white/3 border border-white/10 p-6 backdrop-blur-sm hover:-translate-y-1 hover:bg-white/[0.05] transition-all duration-300">
      <h3 className="text-white font-semibold text-lg mb-5">Safety Score</h3>

      <div className="flex items-center gap-6 mb-6">
        <div className="relative flex-shrink-0">
          <svg width="100" height="100" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="8" />
            <circle
              cx="50"
              cy="50"
              r="40"
              fill="none"
              stroke={arcColor}
              strokeWidth="8"
              strokeDasharray={`${dash} ${circumference}`}
              strokeLinecap="round"
              transform="rotate(-90 50 50)"
              style={{ transition: "stroke-dasharray 0.8s ease" }}
            />
            <text x="50" y="46" textAnchor="middle" fill="white" fontSize="20" fontWeight="700">
              {score}
            </text>
            <text x="50" y="62" textAnchor="middle" fill="#64748b" fontSize="9">
              /100
            </text>
          </svg>
        </div>

        <div>
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full ${bg} w-fit mb-2`}>
            {score >= 60 ? (
              <ShieldCheck size={14} className={color} />
            ) : (
              <ShieldAlert size={14} className={color} />
            )}
            <span className={`${color} text-sm font-semibold`}>{label}</span>
          </div>
          <p className="text-slate-400 text-sm">
            Skor dihitung dari cuaca, berita Road Warrior, laporan komunitas 10 jam terakhir, warning BMKG, dan gempa relevan. Laporan sedang menurunkan 2 poin, laporan buruk menurunkan 3 poin, sedangkan kualitas udara hanya ditampilkan terpisah.
          </p>
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-slate-500 text-xs uppercase tracking-wider font-medium mb-3">Rekomendasi Perjalanan</p>
        {recommendations.map((rec, i) => (
          <div
            key={i}
            className="px-3 py-2.5 rounded-xl bg-white/4 border border-white/8 text-slate-300 text-sm"
          >
            {rec}
          </div>
        ))}
      </div>
    </div>
  );
}
