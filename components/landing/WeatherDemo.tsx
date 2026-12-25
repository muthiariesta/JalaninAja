"use client";

import { useState } from "react";
import Chips from "@/components/ui/Chips";
import SceneBackdrop from "@/components/layout/SceneBackdrop";
import { Speedometer } from "@/components/dashboard/SafetyCard";
import { calculateSafetyScore, getSafetyLabel, type WeatherData } from "@/lib/weather";
import type { SceneName } from "@/lib/scene";

const BASE: WeatherData = { city: "Bandung", temperature: 27, feelsLike: 28, humidity: 70, windSpeed: 8, weatherCode: 0, description: "", icon: "", isRaining: false, precipitation: 0, uvIndex: 6, visibility: 10 };
const DEMOS: Array<{ value: SceneName; label: string; weather: Partial<WeatherData>; reports: number; text: string }> = [
  { value: "cerah", label: "Cerah", weather: {}, reports: 0, text: "Jalan kering dan belum ada laporan macet. Kamu bisa berangkat kapan saja." },
  { value: "berawan", label: "Berawan", weather: { weatherCode: 3 }, reports: 4, text: "Belum hujan, tapi ada empat laporan jalan ramai. Tambah waktu tempuh sedikit." },
  { value: "hujan", label: "Hujan", weather: { weatherCode: 61, isRaining: true, precipitation: 1 }, reports: 2, text: "Jalan licin. Siapkan jas hujan, atau tunggu jam yang peluang hujannya lebih kecil." },
  { value: "badai", label: "Badai", weather: { weatherCode: 95, isRaining: true, precipitation: 4, windSpeed: 34 }, reports: 5, text: "Petir, angin kencang, dan ada genangan. Lebih aman tunda dulu." },
  { value: "malam", label: "Malam", weather: { weatherCode: 1 }, reports: 1, text: "Langit cerah dan jalan mulai lengang. Tetap pilih rute yang terang." },
];

/** Contoh interaktif memakai rumus skor yang sama dengan halaman Pantau Kota. */
export default function WeatherDemo() {
  const [scene, setScene] = useState<SceneName>("hujan");
  const demo = DEMOS.find((item) => item.value === scene)!;
  const score = calculateSafetyScore({ ...BASE, ...demo.weather }, demo.reports, 0);
  return (
    <div className="overflow-hidden rounded-[2.75rem] bg-surface p-2 shadow-float">
      <div className="relative aspect-4/3 overflow-hidden rounded-[2.25rem] md:aspect-[2/1]"><SceneBackdrop scene={scene} /></div>
      <div className="grid items-center gap-6 p-5 md:grid-cols-[minmax(0,1fr)_auto] md:p-8">
        <div className="min-w-0">
          <Chips label="Contoh cuaca" value={scene} onChange={setScene} options={DEMOS} />
          <p aria-live="polite" className="mt-4 max-w-xl text-lg leading-relaxed"><b>{getSafetyLabel(score).label}.</b> {demo.text}</p>
          <p className="mt-2 text-sm text-ink-3">Contoh perhitungan, bukan kondisi saat ini.</p>
        </div>
        <div className="mx-auto rounded-[2rem] rounded-b-[3.5rem] bg-ink px-6 pt-5 pb-4"><Speedometer score={score} className="w-52" /></div>
      </div>
    </div>
  );
}
