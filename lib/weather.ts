export interface WeatherData {
  city: string;
  temperature: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  weatherCode: number;
  description: string;
  icon: string;
  isRaining: boolean;
  precipitation: number;
  uvIndex: number;
  visibility: number;
}

export interface AirQualityData {
  aqi: number;
  pm25: number;
  pm10: number;
  label: string;
  color: string;
  recommendation: string;
  time: string;
}

export interface HourlyForecastPoint {
  time: string;
  hour: string;
  temperature: number;
  precipitationProbability: number;
  rain: number;
  weatherCode: number;
  description: string;
  isRaining: boolean;
}

export interface BestDepartureSlot {
  hour: string;
  score: number;
  reason: string;
}

export interface TrafficPrediction {
  level: "baik" | "sedang" | "buruk";
  label: string;
  reason: string;
  score: number;
}

export interface CityCoord {
  name: string;
  province: string;
  lat: number;
  lon: number;
}

export const INDONESIA_CITIES: CityCoord[] = [
  { name: "Jakarta", province: "DKI Jakarta", lat: -6.2088, lon: 106.8456 },
  { name: "Bandung", province: "Jawa Barat", lat: -6.9175, lon: 107.6191 },
  { name: "Surabaya", province: "Jawa Timur", lat: -7.2575, lon: 112.7521 },
  { name: "Yogyakarta", province: "DI Yogyakarta", lat: -7.7956, lon: 110.3695 },
  { name: "Semarang", province: "Jawa Tengah", lat: -6.9932, lon: 110.4203 },
  { name: "Medan", province: "Sumatera Utara", lat: 3.5952, lon: 98.6722 },
  { name: "Denpasar", province: "Bali", lat: -8.6705, lon: 115.2126 },
  { name: "Makassar", province: "Sulawesi Selatan", lat: -5.1477, lon: 119.4327 },
  { name: "Palembang", province: "Sumatera Selatan", lat: -2.9761, lon: 104.7754 },
  { name: "Tangerang", province: "Banten", lat: -6.1781, lon: 106.6298 },
  { name: "Tangerang Selatan", province: "Banten", lat: -6.2886, lon: 106.7179 },
  { name: "Bekasi", province: "Jawa Barat", lat: -6.2383, lon: 106.9756 },
  { name: "Depok", province: "Jawa Barat", lat: -6.4025, lon: 106.7942 },
  { name: "Bogor", province: "Jawa Barat", lat: -6.5971, lon: 106.8060 },
  { name: "Serang", province: "Banten", lat: -6.1201, lon: 106.1503 },
  { name: "Cilegon", province: "Banten", lat: -6.0025, lon: 106.0110 },
  { name: "Cirebon", province: "Jawa Barat", lat: -6.7320, lon: 108.5523 },
  { name: "Tasikmalaya", province: "Jawa Barat", lat: -7.3506, lon: 108.2172 },
  { name: "Sukabumi", province: "Jawa Barat", lat: -6.9277, lon: 106.9299 },
  { name: "Garut", province: "Jawa Barat", lat: -7.2157, lon: 107.9019 },
  { name: "Purwokerto", province: "Jawa Tengah", lat: -7.4243, lon: 109.2396 },
  { name: "Surakarta", province: "Jawa Tengah", lat: -7.5755, lon: 110.8243 },
  { name: "Solo", province: "Jawa Tengah", lat: -7.5755, lon: 110.8243 },
  { name: "Tegal", province: "Jawa Tengah", lat: -6.8797, lon: 109.1256 },
  { name: "Pekalongan", province: "Jawa Tengah", lat: -6.8898, lon: 109.6753 },
  { name: "Magelang", province: "Jawa Tengah", lat: -7.4706, lon: 110.2178 },
  { name: "Salatiga", province: "Jawa Tengah", lat: -7.3305, lon: 110.5084 },
  { name: "Malang", province: "Jawa Timur", lat: -7.9797, lon: 112.6304 },
  { name: "Kediri", province: "Jawa Timur", lat: -7.8480, lon: 112.0178 },
  { name: "Madiun", province: "Jawa Timur", lat: -7.6311, lon: 111.5298 },
  { name: "Blitar", province: "Jawa Timur", lat: -8.0955, lon: 112.1609 },
  { name: "Jember", province: "Jawa Timur", lat: -8.1737, lon: 113.7009 },
  { name: "Banyuwangi", province: "Jawa Timur", lat: -8.2192, lon: 114.3691 },
  { name: "Sidoarjo", province: "Jawa Timur", lat: -7.4461, lon: 112.7178 },
  { name: "Gresik", province: "Jawa Timur", lat: -7.1567, lon: 112.6555 },
  { name: "Batu", province: "Jawa Timur", lat: -7.8831, lon: 112.5334 },
  { name: "Banda Aceh", province: "Aceh", lat: 5.5483, lon: 95.3238 },
  { name: "Lhokseumawe", province: "Aceh", lat: 5.1801, lon: 97.1507 },
  { name: "Binjai", province: "Sumatera Utara", lat: 3.6001, lon: 98.4854 },
  { name: "Pematangsiantar", province: "Sumatera Utara", lat: 2.9595, lon: 99.0687 },
  { name: "Padang", province: "Sumatera Barat", lat: -0.9471, lon: 100.4172 },
  { name: "Bukittinggi", province: "Sumatera Barat", lat: -0.3039, lon: 100.3692 },
  { name: "Pekanbaru", province: "Riau", lat: 0.5071, lon: 101.4478 },
  { name: "Dumai", province: "Riau", lat: 1.6666, lon: 101.4002 },
  { name: "Batam", province: "Kepulauan Riau", lat: 1.0456, lon: 104.0305 },
  { name: "Tanjungpinang", province: "Kepulauan Riau", lat: 0.9186, lon: 104.4665 },
  { name: "Jambi", province: "Jambi", lat: -1.6101, lon: 103.6131 },
  { name: "Bengkulu", province: "Bengkulu", lat: -3.7928, lon: 102.2608 },
  { name: "Bandar Lampung", province: "Lampung", lat: -5.3971, lon: 105.2668 },
  { name: "Metro", province: "Lampung", lat: -5.1131, lon: 105.3067 },
  { name: "Pangkalpinang", province: "Kepulauan Bangka Belitung", lat: -2.1291, lon: 106.1138 },
  { name: "Pontianak", province: "Kalimantan Barat", lat: -0.0263, lon: 109.3425 },
  { name: "Singkawang", province: "Kalimantan Barat", lat: 0.9088, lon: 108.9846 },
  { name: "Palangka Raya", province: "Kalimantan Tengah", lat: -2.2096, lon: 113.9213 },
  { name: "Banjarmasin", province: "Kalimantan Selatan", lat: -3.3186, lon: 114.5944 },
  { name: "Banjarbaru", province: "Kalimantan Selatan", lat: -3.4420, lon: 114.8323 },
  { name: "Balikpapan", province: "Kalimantan Timur", lat: -1.2654, lon: 116.8312 },
  { name: "Samarinda", province: "Kalimantan Timur", lat: -0.5022, lon: 117.1536 },
  { name: "Tarakan", province: "Kalimantan Utara", lat: 3.3274, lon: 117.5785 },
  { name: "Mataram", province: "Nusa Tenggara Barat", lat: -8.5833, lon: 116.1167 },
  { name: "Bima", province: "Nusa Tenggara Barat", lat: -8.4606, lon: 118.7274 },
  { name: "Kupang", province: "Nusa Tenggara Timur", lat: -10.1772, lon: 123.6070 },
  { name: "Maumere", province: "Nusa Tenggara Timur", lat: -8.6199, lon: 122.2111 },
  { name: "Manado", province: "Sulawesi Utara", lat: 1.4748, lon: 124.8421 },
  { name: "Bitung", province: "Sulawesi Utara", lat: 1.4404, lon: 125.1217 },
  { name: "Gorontalo", province: "Gorontalo", lat: 0.5435, lon: 123.0568 },
  { name: "Palu", province: "Sulawesi Tengah", lat: -0.9003, lon: 119.8779 },
  { name: "Kendari", province: "Sulawesi Tenggara", lat: -3.9985, lon: 122.5120 },
  { name: "Baubau", province: "Sulawesi Tenggara", lat: -5.4770, lon: 122.6163 },
  { name: "Mamuju", province: "Sulawesi Barat", lat: -2.6748, lon: 118.8885 },
  { name: "Ambon", province: "Maluku", lat: -3.6954, lon: 128.1814 },
  { name: "Ternate", province: "Maluku Utara", lat: 0.7893, lon: 127.3748 },
  { name: "Sofifi", province: "Maluku Utara", lat: 0.7321, lon: 127.5588 },
  { name: "Jayapura", province: "Papua", lat: -2.5337, lon: 140.7181 },
  { name: "Merauke", province: "Papua Selatan", lat: -8.4932, lon: 140.4018 },
  { name: "Nabire", province: "Papua Tengah", lat: -3.3599, lon: 135.5007 },
  { name: "Manokwari", province: "Papua Barat", lat: -0.8615, lon: 134.0620 },
  { name: "Sorong", province: "Papua Barat Daya", lat: -0.8762, lon: 131.2558 },
];

export function getWeatherDescription(code: number): { description: string; icon: string; isRaining: boolean } {
  if (code === 0) return { description: "Cerah", icon: "☀️", isRaining: false };
  if (code <= 3) return { description: "Berawan", icon: "⛅", isRaining: false };
  if (code <= 49) return { description: "Berkabut", icon: "🌫️", isRaining: false };
  if (code <= 59) return { description: "Gerimis", icon: "🌦️", isRaining: true };
  if (code <= 69) return { description: "Hujan", icon: "🌧️", isRaining: true };
  if (code <= 79) return { description: "Hujan Es", icon: "🌨️", isRaining: true };
  if (code <= 84) return { description: "Hujan Lebat", icon: "🌧️", isRaining: true };
  if (code <= 99) return { description: "Badai Petir", icon: "⛈️", isRaining: true };
  return { description: "Tidak Diketahui", icon: "🌡️", isRaining: false };
}

export function getAirQualityLabel(aqi: number, pm25: number): Pick<AirQualityData, "label" | "color" | "recommendation"> {
  const safeAqi = Number.isFinite(aqi) ? aqi : 0;

  if (safeAqi > 100 || pm25 > 35) {
    return {
      label: "Buruk",
      color: "text-red-400",
      recommendation: "Gunakan masker dan kurangi perjalanan luar ruang yang terlalu lama.",
    };
  }

  if (safeAqi > 50 || pm25 > 15) {
    return {
      label: "Sedang",
      color: "text-yellow-400",
      recommendation: "Masih bisa untuk perjalanan harian, tetapi masker disarankan untuk pengendara motor.",
    };
  }

  return {
    label: "Baik",
    color: "text-emerald-400",
    recommendation: "Kualitas udara baik untuk aktivitas dan perjalanan harian.",
  };
}

export function calculateSafetyScore(
  weather: WeatherData,
  mediumBadReports: number,
  badReports: number,
  _airQuality?: AirQualityData | null,
  warningCount = 0,
  earthquakeNearby = false,
  goodReports = 0,
  newsCount = 0
): number {
  let score = 100;

  if (weather.isRaining) score -= 36;
  if (weather.precipitation > 1) score -= 16;
  if (weather.precipitation > 3) score -= 20;
  if (weather.precipitation > 8) score -= 28;
  if (weather.precipitation > 20) score -= 36;
  if (weather.windSpeed > 30) score -= 16;
  if (weather.windSpeed > 50) score -= 28;
  if (weather.weatherCode >= 95) score -= 40;
  if (weather.visibility < 4) score -= 16;

  // Laporan 10 jam terakhir: sedang menurunkan 2 poin, buruk menurunkan 3 poin.
  // badReports sudah termasuk di mediumBadReports, sehingga ditambah 1 poin lagi agar total buruk menjadi 3.
  score -= Math.min(mediumBadReports * 4 + badReports * 2, 72);

  // Berita Road Warrior dianggap sebagai sinyal kehati-hatian kota.
  score -= Math.min(newsCount * 10, 30);
  score -= Math.min(warningCount * 28, 64);
  score += Math.min(goodReports * 2, 8);
  if (earthquakeNearby) score -= 28;

  return Math.max(0, Math.min(100, Math.round(score)));
}

export function getSafetyLabel(score: number): { label: string; color: string; bg: string } {
  if (score >= 80) return { label: "Aman untuk Perjalanan", color: "text-emerald-400", bg: "bg-emerald-500/20" };
  if (score >= 60) return { label: "Cukup Aman, Tetap Waspada", color: "text-yellow-400", bg: "bg-yellow-500/20" };
  if (score >= 40) return { label: "Waspada Kondisi Perjalanan", color: "text-orange-400", bg: "bg-orange-500/20" };
  return { label: "Tunda Perjalanan Jika Bisa", color: "text-red-400", bg: "bg-red-500/20" };
}

export function getTravelRecommendations(
  weather: WeatherData,
  score: number,
  airQuality?: AirQualityData | null,
  bestDeparture?: BestDepartureSlot | null,
  traffic?: TrafficPrediction | null
): string[] {
  const recs: string[] = [];

  if (bestDeparture) {
    if (bestDeparture.hour === "Tunda") {
      recs.push(`Tunda perjalanan. ${bestDeparture.reason}`);
    } else {
      recs.push(`Berangkat sekitar ${bestDeparture.hour}. ${bestDeparture.reason}`);
    }
  }

  if (traffic?.level === "buruk") {
    recs.push(`Kemacetan buruk berbasis laporan komunitas. ${traffic.reason}`);
  } else if (traffic?.level === "sedang") {
    recs.push(`Kemacetan sedang. ${traffic.reason}`);
  }

  if (weather.isRaining && weather.precipitation > 5) {
    recs.push("Potensi hujan tinggi. Siapkan jas hujan dan tambah jarak aman.");
  }

  if (weather.precipitation > 20) {
    recs.push("Waspada genangan pada ruas rendah dan underpass.");
  }

  if (weather.windSpeed > 40) {
    recs.push("Angin kencang. Pengendara motor perlu mengurangi kecepatan.");
  }

  if (airQuality && airQuality.label !== "Baik") {
    recs.push(`Kualitas udara ${airQuality.label.toLowerCase()}. ${airQuality.recommendation}`);
  }

  const hour = new Date().getHours();
  if (hour >= 20 || hour <= 5) {
    recs.push("Hindari perjalanan malam jika tidak mendesak.");
  }

  if (score < 50) {
    recs.push("Kondisi perjalanan kurang ideal. Pertimbangkan transportasi umum atau tunda perjalanan.");
  }

  if (recs.length === 0) {
    recs.push("Kondisi perjalanan relatif aman. Tetap cek laporan komunitas sebelum berangkat.");
    recs.push("Periksa laporan kemacetan terbaru dari komunitas sebelum memilih rute.");
  }

  return recs.slice(0, 5);
}

export function getTrafficPredictionFromReports(
  reports: Array<{ type: string; severity: string; status: string; reported_at: string }>
): TrafficPrediction {
  const now = Date.now();
  const oneHour = 60 * 60 * 1000;
  const recentTrafficReports = reports.filter((report) => {
    const time = new Date(report.reported_at).getTime();
    return (
      report.type === "macet" &&
      report.status !== "rejected" &&
      report.status !== "resolved" &&
      Number.isFinite(time) &&
      now - time <= oneHour
    );
  });

  const mediumBad = recentTrafficReports.filter((report) => report.severity === "sedang" || report.severity === "buruk");
  const bad = recentTrafficReports.filter((report) => report.severity === "buruk");
  const total = mediumBad.length;
  const score = Math.min(100, total * 14 + bad.length * 12);

  if (total >= 5 || bad.length >= 3) {
    return {
      level: "buruk",
      label: "Macet Parah",
      score: Math.max(78, score),
      reason: `ada ${total} laporan kemacetan sedang-buruk dalam 1 jam terakhir.`,
    };
  }

  if (total >= 2 || bad.length >= 1) {
    return {
      level: "sedang",
      label: "Ramai",
      score: Math.max(45, score),
      reason: `ada ${total} laporan kemacetan sedang-buruk dalam 1 jam terakhir.`,
    };
  }

  return {
    level: "baik",
    label: "Lancar",
    score: Math.max(10, score),
    reason: total > 0
      ? `baru ada ${total} laporan kemacetan sedang-buruk dalam 1 jam terakhir.`
      : "belum ada laporan kemacetan sedang-buruk dalam 1 jam terakhir.",
  };
}


function parseForecastTime(time: string): Date {
  return new Date(/Z$|[+-]\d{2}:?\d{2}$/.test(time) ? time : `${time}+07:00`);
}

export function getBestDepartureSlot(points: HourlyForecastPoint[]): BestDepartureSlot | null {
  const earliest = Date.now() + 60 * 60 * 1000;
  const upcoming = points
    .filter((point) => parseForecastTime(point.time).getTime() >= earliest)
    .slice(0, 12);

  if (upcoming.length === 0) return null;

  const isRiskyRain = (point: HourlyForecastPoint) => point.precipitationProbability >= 60 || point.rain > 0.5 || point.isRaining;
  const isReasonableTravelHour = (point: HourlyForecastPoint) => {
    const hour = parseForecastTime(point.time).getHours();
    return hour >= 5 && hour <= 20;
  };
  const scorePoint = (point: HourlyForecastPoint) => {
    const hour = parseForecastTime(point.time).getHours();
    const rushPenalty = (!isWeekend(new Date()) && ((hour >= 6 && hour <= 9) || (hour >= 16 && hour <= 19))) ? 12 : 0;
    const rainPenalty = point.precipitationProbability * 0.55 + point.rain * 10 + (point.isRaining ? 20 : 0);
    return Math.max(0, Math.round(100 - rushPenalty - rainPenalty));
  };
  const pickBest = (items: HourlyForecastPoint[]) => {
    if (items.length === 0) return null;
    return items
      .map((point) => ({ point, score: scorePoint(point) }))
      .sort((a, b) => b.score - a.score)[0];
  };

  const firstRisky = upcoming.find(isRiskyRain);

  if (firstRisky) {
    const beforeRain = upcoming.filter(
      (point) => parseForecastTime(point.time).getTime() < parseForecastTime(firstRisky.time).getTime() && isReasonableTravelHour(point) && !isRiskyRain(point)
    );
    const bestBefore = pickBest(beforeRain);
    if (bestBefore) {
      return {
        hour: bestBefore.point.hour,
        score: bestBefore.score,
        reason: `lebih aman berangkat sebelum potensi hujan meningkat sekitar ${firstRisky.hour}.`,
      };
    }

    let hasPassedRain = false;
    const afterRainCandidates: HourlyForecastPoint[] = [];
    for (const point of upcoming) {
      if (isRiskyRain(point)) {
        hasPassedRain = true;
        continue;
      }
      if (hasPassedRain && isReasonableTravelHour(point) && !isRiskyRain(point)) {
        afterRainCandidates.push(point);
      }
    }

    const bestAfter = pickBest(afterRainCandidates);
    if (bestAfter) {
      return {
        hour: bestAfter.point.hour,
        score: bestAfter.score,
        reason: `lebih aman menunggu setelah potensi hujan menurun sekitar ${bestAfter.point.hour}.`,
      };
    }

    return {
      hour: "Tunda",
      score: 0,
      reason: "tidak ada slot perjalanan yang cukup aman dalam 12 jam ke depan. Hindari memaksakan perjalanan saat hujan malam.",
    };
  }

  const normalCandidates = upcoming.filter(isReasonableTravelHour);
  const bestNormal = pickBest(normalCandidates.length ? normalCandidates : upcoming);
  if (!bestNormal) return null;

  return {
    hour: bestNormal.point.hour,
    score: bestNormal.score,
    reason: "risiko hujan relatif rendah pada jam ini.",
  };
}

function isWeekend(date: Date): boolean {
  const day = date.getDay();
  return day === 0 || day === 6;
}

export function findCity(query: string): CityCoord | undefined {
  const normalized = query.toLowerCase().trim();
  return INDONESIA_CITIES.find(
    (city) =>
      city.name.toLowerCase() === normalized ||
      city.name.toLowerCase().includes(normalized) ||
      city.province.toLowerCase().includes(normalized)
  );
}

export function distanceKm(a: CityCoord, b: { lat: number; lon: number }): number {
  const radius = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);

  return 2 * radius * Math.asin(Math.sqrt(h));
}

function toRad(value: number): number {
  return (value * Math.PI) / 180;
}
