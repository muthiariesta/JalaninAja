import StatRow from "@/components/ui/StatRow";
import type { WeatherData } from "@/lib/weather";

export default function WeatherFacts({ weather }: { weather: WeatherData }) {
  const unit = (text: string) => <small className="font-sans text-sm font-bold"> {text}</small>;
  return (
    <StatRow stats={[
      { label: "Kelembapan", value: <>{weather.humidity}{unit("%")}</>, art: "tetes", tint: "sky" },
      { label: "Angin", value: <>{weather.windSpeed}{unit("km/jam")}</>, art: "kincir", tint: "mint" },
      { label: "Jarak pandang", value: <>{weather.visibility}{unit("km")}</>, art: "teropong", tint: "lilac" },
      { label: "Indeks UV", value: weather.uvIndex.toFixed(1).replace(".", ","), art: "uv", tint: "sun" },
    ]} />
  );
}
