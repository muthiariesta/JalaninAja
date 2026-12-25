export type SceneName = "cerah" | "berawan" | "hujan" | "badai" | "malam" | "malam-hujan";

/** Warna langit di belakang render 3D yang latarnya transparan. */
export const SCENES: Record<SceneName, { src: string; sky: string; dark: boolean }> = {
  cerah: { src: "/ilustrasi/cuaca-cerah.webp", sky: "linear-gradient(#8cc9fb, #ddf1ff 75%)", dark: false },
  berawan: { src: "/ilustrasi/cuaca-berawan.webp", sky: "linear-gradient(#acd2f1, #eaf3fb 75%)", dark: false },
  hujan: { src: "/ilustrasi/cuaca-hujan.webp", sky: "linear-gradient(#a9bfd9, #dfe8f1 75%)", dark: false },
  badai: { src: "/ilustrasi/cuaca-badai.webp", sky: "linear-gradient(#46567f, #a3b0cc 75%)", dark: true },
  malam: { src: "/ilustrasi/cuaca-malam.webp", sky: "linear-gradient(#1c2a63, #5b6fc0 75%)", dark: true },
  "malam-hujan": { src: "/ilustrasi/cuaca-malam-hujan.webp", sky: "linear-gradient(#232e5a, #5c6aa3 75%)", dark: true },
};

/** Jam setempat dari bujur kota: WIB, WITA, atau WIT. */
export function localHour(lon: number, date = new Date()) {
  const offset = lon < 114.4 ? 7 : lon < 126 ? 8 : 9;
  return (date.getUTCHours() + offset) % 24;
}

export function pickScene(weatherCode: number, hour: number): SceneName {
  if (weatherCode >= 95) return "badai";
  const night = hour < 6 || hour >= 18;
  if (weatherCode >= 51) return night ? "malam-hujan" : "hujan";
  if (night) return "malam";
  return weatherCode >= 2 ? "berawan" : "cerah";
}
