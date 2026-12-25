import { Droplets, Eye, Sun, Wind } from "lucide-react";
import StatRow from "@/components/ui/StatRow";
import type { WeatherData } from "@/lib/weather";

export default function WeatherFacts({ weather }: { weather: WeatherData }) {
  return (
    <StatRow stats={[
      { label: "Kelembapan", value: `${weather.humidity}%`, icon: <Droplets size={20} /> },
      { label: "Angin", value: <>{weather.windSpeed} <small className="text-sm font-semibold">km/jam</small></>, icon: <Wind size={20} /> },
      { label: "Jarak pandang", value: <>{weather.visibility} <small className="text-sm font-semibold">km</small></>, icon: <Eye size={20} /> },
      { label: "Indeks UV", value: weather.uvIndex.toFixed(1).replace(".", ","), icon: <Sun size={20} />, tone: "yellow" },
    ]} />
  );
}
