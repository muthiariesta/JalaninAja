import { NextRequest, NextResponse } from "next/server";
import https from "https";
import { INDONESIA_CITIES } from "@/lib/weather";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type NominatimResponse = {
  display_name?: string;
  address?: Record<string, string>;
};

function nearestCity(lat: number, lon: number) {
  const distance = (city: { lat: number; lon: number }) => {
    const dLat = city.lat - lat;
    const dLon = city.lon - lon;
    return dLat * dLat + dLon * dLon;
  };
  return [...INDONESIA_CITIES].sort((a, b) => distance(a) - distance(b))[0];
}

function fetchJson(url: string): Promise<NominatimResponse> {
  return new Promise((resolve, reject) => {
    const req = https.get(url, {
      family: 4,
      timeout: 10000,
      headers: {
        Accept: "application/json",
        "User-Agent": "JalaninAja/1.0 local-demo",
      },
    }, (res) => {
      let data = "";
      res.on("data", (chunk) => { data += chunk; });
      res.on("end", () => {
        try { resolve(JSON.parse(data)); } catch (error) { reject(error); }
      });
    });
    req.on("timeout", () => req.destroy(new Error("Request timeout")));
    req.on("error", reject);
  });
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const lat = Number(searchParams.get("lat"));
  const lon = Number(searchParams.get("lon"));
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    return NextResponse.json({ error: "Koordinat tidak valid." }, { status: 400 });
  }

  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}&zoom=18&addressdetails=1`;
    const data = await fetchJson(url);
    const address = data.address || {};
    const road = address.road || address.neighbourhood || address.suburb || data.display_name || "Lokasi GPS";
    const district = address.city_district || address.district || address.suburb || address.village || address.town || "";
    return NextResponse.json({ success: true, data: { road, district, displayName: data.display_name || road, lat, lon } });
  } catch (error) {
    console.error(error);
    const nearest = nearestCity(lat, lon);
    return NextResponse.json({
      success: true,
      data: { road: "Lokasi GPS", district: nearest?.name || "", displayName: nearest ? `Sekitar ${nearest.name}` : "Lokasi GPS", lat, lon, fallback: true },
    });
  }
}
