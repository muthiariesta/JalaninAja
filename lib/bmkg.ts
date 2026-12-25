import { fetchHttps, stripXml } from "@/lib/server-http";
import { distanceKm, type CityCoord } from "@/lib/weather";

export interface EarthquakeInfo {
  dateTime: string;
  magnitude: string;
  depth: string;
  region: string;
  coordinates: string;
  lat: number | null;
  lon: number | null;
  felt?: string;
  shakemap?: string;
  distanceToCityKm?: number | null;
  isNearCity?: boolean;
}

export interface WeatherWarningInfo {
  title: string;
  description: string;
  pubDate: string;
  link?: string;
  isRelevant: boolean;
}

interface BmkgGempaItem {
  Tanggal?: string;
  Jam?: string;
  DateTime?: string;
  Coordinates?: string;
  Lintang?: string;
  Bujur?: string;
  Magnitude?: string;
  Kedalaman?: string;
  Wilayah?: string;
  Dirasakan?: string;
  Shakemap?: string;
}

function parseCoordinateNumber(value?: string): number | null {
  if (!value) return null;
  const raw = value.replace(",", ".").trim();
  const match = raw.match(/-?\d+(\.\d+)?/);
  if (!match) return null;

  let num = Number(match[0]);
  const upper = raw.toUpperCase();
  if (upper.includes("LS") || upper.includes("BB")) num = -Math.abs(num);
  if (upper.includes("LU") || upper.includes("BT")) num = Math.abs(num);
  return Number.isFinite(num) ? num : null;
}

function parseCoordinates(item: BmkgGempaItem): { lat: number | null; lon: number | null } {
  if (item.Coordinates) {
    const parts = item.Coordinates.split(",").map((part) => Number(part.trim()));
    if (parts.length === 2 && parts.every(Number.isFinite)) {
      return { lat: parts[0], lon: parts[1] };
    }
  }

  return {
    lat: parseCoordinateNumber(item.Lintang),
    lon: parseCoordinateNumber(item.Bujur),
  };
}

function mapGempa(item: BmkgGempaItem, city?: CityCoord): EarthquakeInfo {
  const coords = parseCoordinates(item);
  const distance = city && coords.lat !== null && coords.lon !== null
    ? Math.round(distanceKm(city, { lat: coords.lat, lon: coords.lon }))
    : null;

  return {
    dateTime: item.DateTime || `${item.Tanggal || ""} ${item.Jam || ""}`.trim(),
    magnitude: item.Magnitude || "-",
    depth: item.Kedalaman || "-",
    region: item.Wilayah || "Wilayah tidak tersedia",
    coordinates: item.Coordinates || [item.Lintang, item.Bujur].filter(Boolean).join(", "),
    lat: coords.lat,
    lon: coords.lon,
    felt: item.Dirasakan,
    shakemap: item.Shakemap,
    distanceToCityKm: distance,
    isNearCity: distance !== null ? distance <= 300 : false,
  };
}

export async function getLatestEarthquake(city?: CityCoord): Promise<EarthquakeInfo | null> {
  try {
    const data = (await fetchHttps("https://data.bmkg.go.id/DataMKG/TEWS/autogempa.json")) as {
      Infogempa?: { gempa?: BmkgGempaItem };
    };

    const item = data.Infogempa?.gempa;
    return item ? mapGempa(item, city) : null;
  } catch (error) {
    console.warn("BMKG autogempa failed:", error);
    return null;
  }
}

export async function getRecentEarthquakes(city?: CityCoord): Promise<EarthquakeInfo[]> {
  try {
    const data = (await fetchHttps("https://data.bmkg.go.id/DataMKG/TEWS/gempaterkini.json")) as {
      Infogempa?: { gempa?: BmkgGempaItem[] };
    };

    const items = data.Infogempa?.gempa || [];
    return items.map((item) => mapGempa(item, city));
  } catch (error) {
    console.warn("BMKG gempaterkini failed:", error);
    return [];
  }
}

export async function getWeatherWarnings(city?: CityCoord): Promise<WeatherWarningInfo[]> {
  try {
    const xml = (await fetchHttps("https://www.bmkg.go.id/alerts/nowcast/id")) as string;
    const itemMatches = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)];

    return itemMatches.slice(0, 20).map((match) => {
      const block = match[1];
      const title = stripXml(block.match(/<title>([\s\S]*?)<\/title>/)?.[1] || "Peringatan cuaca BMKG");
      const description = stripXml(block.match(/<description>([\s\S]*?)<\/description>/)?.[1] || "");
      const pubDate = stripXml(block.match(/<pubDate>([\s\S]*?)<\/pubDate>/)?.[1] || "");
      const link = stripXml(block.match(/<link>([\s\S]*?)<\/link>/)?.[1] || "");
      const combined = `${title} ${description}`.toLowerCase();
      const isRelevant = city
        ? combined.includes(city.name.toLowerCase()) || combined.includes(city.province.toLowerCase())
        : false;

      return { title, description, pubDate, link, isRelevant };
    });
  } catch (error) {
    console.warn("BMKG nowcast failed:", error);
    return [];
  }
}
