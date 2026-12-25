import { Clock3, TrafficCone } from "lucide-react";
import Card from "@/components/ui/Card";
import { getSafetyLabel, getTravelRecommendations } from "@/lib/weather";
import type { AirQualityData, BestDepartureSlot, TrafficPrediction, WeatherData } from "@/lib/weather";

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const scoreColor = (score: number) => (score >= 80 ? "#1f8a54" : score >= 60 ? "#e09a10" : score >= 40 ? "#e8871e" : "#d64538");

export function SafetyGauge({ score, className }: { score: number; className?: string }) {
  const length = Math.PI * 80;
  return (
    <svg viewBox="0 0 200 116" className={className} role="img" aria-label={`Skor keamanan perjalanan ${score} dari 100`}>
      <path d="M20 104a80 80 0 0 1 160 0" fill="none" stroke="#e3edf7" strokeWidth="18" strokeLinecap="round" />
      {score > 0 ? <path d="M20 104a80 80 0 0 1 160 0" fill="none" stroke={scoreColor(score)} strokeWidth="18" strokeLinecap="round" strokeDasharray={`${(score / 100) * length} ${length}`} style={{ transition: "stroke-dasharray 600ms ease-out" }} /> : null}
      <text x="100" y="98" textAnchor="middle" fontSize="48" fontWeight="800" fill="#16234a" letterSpacing="-2">{score}</text>
    </svg>
  );
}

export default function SafetyCard({ weather, score, airQuality, bestDeparture, traffic }: { weather: WeatherData; score: number; airQuality: AirQualityData | null; bestDeparture: BestDepartureSlot | null; traffic: TrafficPrediction | null }) {
  // Dua saran pertama sudah tampil sebagai kartu sendiri di bawah.
  const tips = getTravelRecommendations(weather, score, airQuality, null, null);
  return (
    <Card>
      <div className="grid items-center gap-x-8 gap-y-5 md:grid-cols-[13rem_minmax(0,1fr)]">
        <div className="text-center">
          <SafetyGauge score={score} className="mx-auto w-52 md:w-full" />
          <p className="mt-1 text-lg leading-snug font-bold">{getSafetyLabel(score).label}</p>
        </div>
        <div className="grid gap-3 min-[480px]:grid-cols-2">
          <div className="rounded-tile bg-brand-soft p-4">
            <p className="flex items-center gap-2 text-sm font-semibold text-brand-deep"><Clock3 size={17} />Waktu berangkat</p>
            <p className="mt-1.5 text-2xl font-extrabold tabular-nums">{bestDeparture?.hour || "Belum ada"}</p>
            <p className="mt-1 text-sm text-ink-2">{capital(bestDeparture?.reason || "data prakiraan belum cukup.")}</p>
          </div>
          <div className="rounded-tile bg-sun-soft p-4">
            <p className="flex items-center gap-2 text-sm font-semibold text-sun-ink"><TrafficCone size={17} />Lalu lintas</p>
            <p className="mt-1.5 text-2xl font-extrabold">{traffic?.label || "Belum ada"}</p>
            <p className="mt-1 text-sm text-ink-2">{capital(traffic?.reason || "belum ada laporan terbaru.")}</p>
          </div>
        </div>
      </div>
      <div className="mt-6 border-t border-line pt-5">
        <h3 className="mb-2.5 font-bold">Sebelum jalan</h3>
        <ul className="space-y-2 text-[0.9375rem]">{tips.map((tip) => <li key={tip} className="flex gap-2.5"><span className="mt-2 size-2 shrink-0 rounded-full bg-sun" />{tip}</li>)}</ul>
        <details className="mt-4 text-sm text-ink-2">
          <summary className="min-h-8 font-semibold text-brand-deep">Skor ini dihitung dari apa?</summary>
          <p className="mt-1 max-w-prose">Mulai dari 100, lalu berkurang karena hujan, angin kencang, jarak pandang rendah, laporan jalan sedang atau parah dalam 10 jam terakhir, berita Road Warrior, peringatan BMKG, dan gempa di sekitar kota. Kualitas udara ditampilkan terpisah dan tidak mengurangi skor.</p>
        </details>
      </div>
    </Card>
  );
}
