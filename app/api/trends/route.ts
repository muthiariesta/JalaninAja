import { NextRequest, NextResponse } from "next/server";
import { getRecentReportStats } from "@/lib/db";
import { findCity } from "@/lib/weather";
import { fetchHttps } from "@/lib/server-http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type AirQualityTrendResponse = {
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

function hourKeyFromDate(date: Date): string {
  return date.toISOString().slice(0, 13);
}

function numberOrZero(value: unknown): number {
  const numeric = typeof value === "number" ? value : Number(value);
  return Number.isFinite(numeric) ? numeric : 0;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const cityName = searchParams.get("city") || "Bandung";
  const city = findCity(cityName);
  if (!city) return NextResponse.json({ error: "Kota tidak ditemukan." }, { status: 404 });

  try {
    const reportBuckets = await getRecentReportStats(city.name);
    let aqi = reportBuckets.map((item) => ({ hour: item.hour, value: 0, rush_hour: item.rush_hour }));
    let pm25 = reportBuckets.map((item) => ({ hour: item.hour, value: 0, rush_hour: item.rush_hour }));
    let pm10 = reportBuckets.map((item) => ({ hour: item.hour, value: 0, rush_hour: item.rush_hour }));

    try {
      const url = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${city.lat}&longitude=${city.lon}&hourly=us_aqi,pm2_5,pm10&timezone=Asia%2FJakarta&past_hours=48&forecast_hours=0`;
      const payload = await fetchHttps(url) as AirQualityTrendResponse;
      const hourly = payload.hourly;
      if (hourly?.time?.length) {
        const byHour = new Map<string, number>();
        hourly.time.forEach((time, index) => {
          const parsed = parseJakartaForecastTime(time);
          if (Number.isFinite(parsed.getTime())) byHour.set(hourKeyFromDate(parsed), index);
        });

        aqi = reportBuckets.map((bucket) => {
          const index = byHour.get(new Date(bucket.hour).toISOString().slice(0, 13));
          return { hour: bucket.hour, value: Math.round(index !== undefined ? numberOrZero(hourly.us_aqi?.[index]) : 0), rush_hour: bucket.rush_hour };
        });
        pm25 = reportBuckets.map((bucket) => {
          const index = byHour.get(new Date(bucket.hour).toISOString().slice(0, 13));
          return { hour: bucket.hour, value: Number((index !== undefined ? numberOrZero(hourly.pm2_5?.[index]) : 0).toFixed(1)), rush_hour: bucket.rush_hour };
        });
        pm10 = reportBuckets.map((bucket) => {
          const index = byHour.get(new Date(bucket.hour).toISOString().slice(0, 13));
          return { hour: bucket.hour, value: Number((index !== undefined ? numberOrZero(hourly.pm10?.[index]) : 0).toFixed(1)), rush_hour: bucket.rush_hour };
        });
      }
    } catch (error) {
      console.warn("Air quality trend fallback:", error);
    }

    return NextResponse.json({
      success: true,
      city: city.name,
      reports: reportBuckets.map((item) => ({ hour: item.hour, value: item.count, rush_hour: item.rush_hour })),
      aqi,
      pm25,
      pm10,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Gagal mengambil tren 48 jam." }, { status: 500 });
  }
}
