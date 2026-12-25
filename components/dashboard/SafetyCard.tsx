import Art from "@/components/ui/Art";
import { getSafetyLabel, getTravelRecommendations } from "@/lib/weather";
import type { AirQualityData, BestDepartureSlot, TrafficPrediction, WeatherData } from "@/lib/weather";
import { TINT } from "@/lib/tint";
import { cn } from "@/lib/cn";

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const ZONES = [{ from: 0, to: 40, color: "#ff8d7e" }, { from: 40, to: 60, color: "#ffab5c" }, { from: 60, to: 80, color: "#ffcf4d" }, { from: 80, to: 100, color: "#6fdca6" }];
const point = (value: number, radius: number) => {
  const angle = Math.PI * (1 - value / 100);
  return `${(100 + Math.cos(angle) * radius).toFixed(2)} ${(102 - Math.sin(angle) * radius).toFixed(2)}`;
};

/** Speedometer motor: jarumnya menunjuk skor. */
export function Speedometer({ score, className }: { score: number; className?: string }) {
  return (
    <svg viewBox="0 0 200 150" className={className} role="img" aria-label={`Skor perjalanan ${score} dari 100`}>
      {ZONES.map((zone) => <path key={zone.from} d={`M${point(zone.from + 1.2, 82)}A82 82 0 0 1 ${point(zone.to - 1.2, 82)}`} fill="none" stroke={zone.color} strokeWidth="15" strokeLinecap="round" />)}
      {Array.from({ length: 11 }, (_, index) => <path key={index} d={`M${point(index * 10, 66)}L${point(index * 10, index % 5 ? 62 : 57)}`} stroke="#fff" strokeOpacity=".55" strokeWidth="2.5" strokeLinecap="round" />)}
      <g style={{ transform: `rotate(${score * 1.8 - 90}deg)`, transformOrigin: "100px 102px", transition: "transform 700ms cubic-bezier(.3,1.3,.5,1)" }}>
        <path d="M95 102 100 46 105 102Z" fill="#fff" stroke="#fff" strokeWidth="3" strokeLinejoin="round" />
      </g>
      <circle cx="100" cy="102" r="10" fill="#ffb938" />
      <text x="100" y="146" textAnchor="middle" fontSize="38" fill="#fff" fontFamily="var(--font-display)">{score}</text>
    </svg>
  );
}

function Tip({ art, tint, label, value, text }: { art: "jam" | "lampu"; tint: "sky" | "sun"; label: string; value: string; text: string }) {
  return (
    <div className={cn("tinted relative rounded-[1.75rem] p-5 pr-24", TINT[tint])}>
      <Art name={art} className="absolute top-1/2 -right-2 size-26 -translate-y-1/2" />
      <p className="text-sm font-semibold text-[var(--tint-ink)]">{label}</p>
      <p className="font-display text-[1.9rem] leading-tight">{value}</p>
      <p className="mt-1 text-sm">{capital(text)}</p>
    </div>
  );
}

export default function SafetyCard({ weather, score, airQuality, bestDeparture, traffic }: { weather: WeatherData; score: number; airQuality: AirQualityData | null; bestDeparture: BestDepartureSlot | null; traffic: TrafficPrediction | null }) {
  // Dua saran pertama sudah punya kartunya sendiri.
  const tips = getTravelRecommendations(weather, score, airQuality, null, null);
  return (
    <section aria-label="Skor perjalanan" className="space-y-4">
      <div className="grid gap-4 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <div className="relative flex flex-col items-center rounded-[2.25rem] rounded-b-[4.5rem] bg-ink px-6 pt-6 pb-7 text-center text-white">
          <Speedometer score={score} className="w-full max-w-64" />
          <h2 className="mt-1 text-xl leading-snug">{getSafetyLabel(score).label}</h2>
        </div>
        <div className="grid gap-4">
          <Tip art="jam" tint="sky" label="Waktu berangkat" value={bestDeparture?.hour || "Belum ada"} text={bestDeparture?.reason || "data prakiraan belum cukup."} />
          <Tip art="lampu" tint="sun" label="Lalu lintas" value={traffic?.label || "Belum ada"} text={traffic?.reason || "belum ada laporan terbaru."} />
        </div>
      </div>
      <div className="flex items-end gap-4">
        <Art name="helm" className="size-16 shrink-0 md:size-24" />
        <div className="bubble-left min-w-0 flex-1 p-5 md:p-6">
          <h3 className="font-display text-lg">Pesan sebelum jalan</h3>
          <ul className="mt-2 space-y-1.5 text-[0.9375rem]">{tips.map((tip) => <li key={tip}>{tip}</li>)}</ul>
          <details className="mt-3 text-sm text-ink-2">
            <summary className="min-h-8 font-semibold text-brand-deep">Skor ini dihitung dari apa?</summary>
            <p className="mt-1 max-w-prose">Mulai dari 100, lalu berkurang karena hujan, angin kencang, jarak pandang rendah, laporan jalan sedang atau parah dalam 10 jam terakhir, kabar Road Warrior dalam 24 jam terakhir, peringatan BMKG, dan gempa di sekitar kota. Kualitas udara ditampilkan terpisah dan tidak mengurangi skor.</p>
          </details>
        </div>
      </div>
    </section>
  );
}
