import { NextRequest, NextResponse } from "next/server";
import {
  findCity,
  getAirQualityLabel,
  getBestDepartureSlot,
  getTrafficPredictionFromReports,
  getWeatherDescription,
  AirQualityData,
  HourlyForecastPoint,
  WeatherData,
  type CityCoord,
} from "@/lib/weather";
import { getLatestEarthquake, getRecentEarthquakes, getWeatherWarnings } from "@/lib/bmkg";
import { ensureAutoWeatherReport, getReports } from "@/lib/db";
import https from "https";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function fetchHttpsOnce(url: string): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const req = https.get(
      url,
      {
        family: 4,
        timeout: 12000,
        headers: {
          Accept: "application/json, text/plain;q=0.9, */*;q=0.8",
          "User-Agent": "JalaninAja/1.0 student-project",
        },
      },
      (res) => {
        let data = "";
        res.on("data", (chunk) => { data += chunk; });
        res.on("end", () => {
          if ((res.statusCode || 500) >= 400) {
            reject(new Error(`Request failed with status ${res.statusCode}`));
            return;
          }
          try { resolve(JSON.parse(data)); } catch (error) { reject(error); }
        });
      }
    );
    req.on("timeout", () => req.destroy(new Error("Request timeout")));
    req.on("error", reject);
  });
}

async function fetchHttps(url: string): Promise<unknown> {
  try {
    return await fetchHttpsOnce(url);
  } catch (error) {
    const code = typeof error === "object" && error && "code" in error ? String((error as { code?: unknown }).code) : "";
    if (code === "EAI_AGAIN" || code === "ENOTFOUND" || code === "ETIMEDOUT") {
      await sleep(800);
      return fetchHttpsOnce(url);
    }
    throw error;
  }
}

type ForecastApiResponse = {
  current: {
    time?: string;
    temperature_2m: number;
    apparent_temperature: number;
    relative_humidity_2m: number;
    wind_speed_10m: number;
    weather_code: number;
    precipitation: number;
    uv_index?: number;
    visibility?: number;
  };
  hourly?: {
    time: string[];
    temperature_2m?: number[];
    precipitation_probability?: number[];
    rain?: number[];
    weather_code?: number[];
    uv_index?: number[];
    visibility?: number[];
  };
};

type AirQualityApiResponse = {
  hourly?: {
    time: string[];
    us_aqi?: number[];
    pm2_5?: number[];
    pm10?: number[];
  };
};


function parseJakartaForecastTime(time: string): Date {
  return new Date(/Z$|[+-]\d{2}:?\d{2}$/.test(time) ? time : `${time}+07:00`);
}

function nearestHourlyIndex(times: string[] = []): number {
  if (times.length === 0) return 0;
  const now = Date.now();
  let bestIndex = 0;
  let bestDistance = Number.MAX_SAFE_INTEGER;
  times.forEach((time, index) => {
    const distance = Math.abs(parseJakartaForecastTime(time).getTime() - now);
    if (distance < bestDistance) { bestDistance = distance; bestIndex = index; }
  });
  return bestIndex;
}

function buildHourlyForecast(data: ForecastApiResponse, referenceMs = Date.now()): HourlyForecastPoint[] {
  const hourly = data.hourly;
  if (!hourly?.time?.length) return [];
  return hourly.time
    .map((time, index) => ({ time, index, timestamp: parseJakartaForecastTime(time).getTime() }))
    .filter((item) => Number.isFinite(item.timestamp) && item.timestamp > referenceMs)
    .sort((a, b) => a.timestamp - b.timestamp)
    .slice(0, 48)
    .map(({ time, index }) => {
      const weatherCode = hourly.weather_code?.[index] || 0;
      const desc = getWeatherDescription(weatherCode);
      return {
        time,
        hour: time.slice(11, 16).replace(":", "."),
        temperature: Math.round(hourly.temperature_2m?.[index] || 0),
        precipitationProbability: Math.round(hourly.precipitation_probability?.[index] || 0),
        rain: Number((hourly.rain?.[index] || 0).toFixed(1)),
        weatherCode,
        description: desc.description,
        isRaining: desc.isRaining,
      };
    });
}

function buildAirQuality(data: AirQualityApiResponse): AirQualityData | null {
  const hourly = data.hourly;
  if (!hourly?.time?.length) return null;
  const index = nearestHourlyIndex(hourly.time);
  const aqi = Math.round(hourly.us_aqi?.[index] || 0);
  const pm25 = Number((hourly.pm2_5?.[index] || 0).toFixed(1));
  const pm10 = Number((hourly.pm10?.[index] || 0).toFixed(1));
  const label = getAirQualityLabel(aqi, pm25);
  return { aqi, pm25, pm10, label: label.label, color: label.color, recommendation: label.recommendation, time: hourly.time[index] };
}

function resolveCity(request: NextRequest): CityCoord | null {
  const { searchParams } = new URL(request.url);
  const cityName = searchParams.get("city") || "Bandung";
  return findCity(cityName) || null;
}

export async function GET(request: NextRequest) {
  const city = resolveCity(request);
  if (!city) return NextResponse.json({ error: "Kota tidak ditemukan. Pilih kota dari daftar pencarian." }, { status: 404 });

  try {
    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,uv_index,visibility&hourly=temperature_2m,precipitation_probability,rain,weather_code,uv_index,visibility&wind_speed_unit=kmh&timezone=Asia%2FJakarta&forecast_days=3`;
    const airQualityUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${city.lat}&longitude=${city.lon}&hourly=us_aqi,pm2_5,pm10&timezone=Asia%2FJakarta&forecast_days=1`;

    const [weatherPayload, airPayload, latestEarthquake, recentEarthquakes, weatherWarnings] = await Promise.all([
      fetchHttps(weatherUrl) as Promise<ForecastApiResponse>,
      fetchHttps(airQualityUrl) as Promise<AirQualityApiResponse>,
      getLatestEarthquake(city),
      getRecentEarthquakes(city),
      getWeatherWarnings(city),
    ]);

    const current = weatherPayload.current;
    const { description, icon, isRaining } = getWeatherDescription(current.weather_code);
    const hourlyIndex = nearestHourlyIndex(weatherPayload.hourly?.time);
    const hourlyUv = weatherPayload.hourly?.uv_index?.[hourlyIndex] || 0;
    const hourlyVisibility = weatherPayload.hourly?.visibility?.[hourlyIndex] || 10000;

    const weather: WeatherData = {
      city: city.name,
      temperature: Math.round(current.temperature_2m),
      feelsLike: Math.round(current.apparent_temperature),
      humidity: current.relative_humidity_2m,
      windSpeed: Math.round(current.wind_speed_10m),
      weatherCode: current.weather_code,
      description,
      icon,
      isRaining,
      precipitation: current.precipitation || 0,
      uvIndex: current.uv_index || hourlyUv || 0,
      visibility: Math.round((current.visibility || hourlyVisibility || 10000) / 1000),
    };

    const referenceMs = current.time ? parseJakartaForecastTime(current.time).getTime() : Date.now();
    const hourlyForecast = buildHourlyForecast(weatherPayload, Number.isFinite(referenceMs) ? referenceMs : Date.now());
    const airQuality = buildAirQuality(airPayload);
    const highestRainProbability = Math.max(...hourlyForecast.slice(0, 8).map((point) => point.precipitationProbability), 0);
    await ensureAutoWeatherReport(city.name, current.precipitation || 0, highestRainProbability);
    const refreshedReports = await getReports(city.name, false, "all", "verified");
    const bestDeparture = getBestDepartureSlot(hourlyForecast);
    const trafficPrediction = getTrafficPredictionFromReports(refreshedReports);
    const relevantWarnings = weatherWarnings.filter((warning) => warning.isRelevant);
    const nearbyEarthquakes = recentEarthquakes.filter((earthquake) => earthquake.isNearCity).slice(0, 5);

    return NextResponse.json({
      success: true,
      data: weather,
      province: city.province,
      coordinates: { lat: city.lat, lon: city.lon },
      airQuality,
      hourlyForecast,
      bestDeparture,
      trafficPrediction,
      warnings: relevantWarnings,
      latestEarthquake,
      nearbyEarthquakes,
    });
  } catch (err) {
    console.error("Weather fetch error:", err);
    return NextResponse.json({ error: "Data cuaca sedang tidak bisa dimuat. Coba lagi sebentar lagi." }, { status: 502 });
  }
}
