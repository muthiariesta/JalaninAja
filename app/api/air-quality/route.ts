import { NextRequest, NextResponse } from "next/server";
import { findCity, getAirQualityLabel } from "@/lib/weather";
import { fetchHttps } from "@/lib/server-http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type AirQualityApiResponse = {
  hourly?: {
    time: string[];
    us_aqi?: number[];
    pm2_5?: number[];
    pm10?: number[];
  };
};

function nearestIndex(times: string[]) {
  const now = Date.now();
  return times.reduce((best, time, index) => {
    const currentDistance = Math.abs(new Date(time).getTime() - now);
    const bestDistance = Math.abs(new Date(times[best]).getTime() - now);
    return currentDistance < bestDistance ? index : best;
  }, 0);
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const cityName = searchParams.get("city") || "Bandung";
  const city = findCity(cityName);

  if (!city) {
    return NextResponse.json({ error: "Kota tidak ditemukan" }, { status: 404 });
  }

  try {
    const url = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${city.lat}&longitude=${city.lon}&hourly=us_aqi,pm2_5,pm10&timezone=Asia%2FJakarta&forecast_days=1`;
    const data = (await fetchHttps(url)) as AirQualityApiResponse;
    const hourly = data.hourly;

    if (!hourly?.time?.length) {
      return NextResponse.json({ success: true, data: null });
    }

    const index = nearestIndex(hourly.time);
    const aqi = Math.round(hourly.us_aqi?.[index] || 0);
    const pm25 = Number((hourly.pm2_5?.[index] || 0).toFixed(1));
    const pm10 = Number((hourly.pm10?.[index] || 0).toFixed(1));
    const label = getAirQualityLabel(aqi, pm25);

    return NextResponse.json({
      success: true,
      data: {
        city: city.name,
        province: city.province,
        aqi,
        pm25,
        pm10,
        time: hourly.time[index],
        ...label,
      },
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Gagal mengambil kualitas udara" }, { status: 500 });
  }
}
