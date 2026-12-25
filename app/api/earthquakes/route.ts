import { NextRequest, NextResponse } from "next/server";
import { getLatestEarthquake, getRecentEarthquakes } from "@/lib/bmkg";
import { findCity } from "@/lib/weather";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const cityName = searchParams.get("city") || "Bandung";
  const city = findCity(cityName);

  try {
    const [latest, recent] = await Promise.all([
      getLatestEarthquake(city),
      getRecentEarthquakes(city),
    ]);

    return NextResponse.json({
      success: true,
      latest,
      recent,
      nearby: recent.filter((earthquake) => earthquake.isNearCity),
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Gagal mengambil data gempa BMKG" }, { status: 500 });
  }
}
