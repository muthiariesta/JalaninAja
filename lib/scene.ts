import sprites from "@/lib/scene-sprites.json";

export type SceneName = "cerah" | "berawan" | "hujan" | "badai" | "malam" | "malam-hujan";

type Scene = { src: string; front: string; sky: string; dark: boolean; light: "cerah" | "hujan" | "malam"; cloud: "cerah" | "hujan" | "badai" | "malam"; rain?: boolean; storm?: boolean };

/** Warna langit di belakang render 3D yang latarnya transparan, dan varian cahaya untuk lapisan yang bergerak. */
export const SCENES: Record<SceneName, Scene> = {
  cerah: { src: "/ilustrasi/kota-cerah.webp", front: "/ilustrasi/lapis/depan-cerah.webp", sky: "linear-gradient(#8cc9fb, #ddf1ff 75%)", dark: false, light: "cerah", cloud: "cerah" },
  berawan: { src: "/ilustrasi/kota-berawan.webp", front: "/ilustrasi/lapis/depan-berawan.webp", sky: "linear-gradient(#acd2f1, #eaf3fb 75%)", dark: false, light: "cerah", cloud: "cerah" },
  hujan: { src: "/ilustrasi/kota-hujan.webp", front: "/ilustrasi/lapis/depan-hujan.webp", sky: "linear-gradient(#a9bfd9, #dfe8f1 75%)", dark: false, light: "hujan", cloud: "hujan", rain: true },
  badai: { src: "/ilustrasi/kota-badai.webp", front: "/ilustrasi/lapis/depan-badai.webp", sky: "linear-gradient(#46567f, #a3b0cc 75%)", dark: true, light: "hujan", cloud: "badai", rain: true, storm: true },
  malam: { src: "/ilustrasi/kota-malam.webp", front: "/ilustrasi/lapis/depan-malam.webp", sky: "linear-gradient(#1c2a63, #5b6fc0 75%)", dark: true, light: "malam", cloud: "malam" },
  "malam-hujan": { src: "/ilustrasi/kota-malam-hujan.webp", front: "/ilustrasi/lapis/depan-malam.webp", sky: "linear-gradient(#232e5a, #5c6aa3 75%)", dark: true, light: "malam", cloud: "malam", rain: true },
};

/** Posisi dan ukuran tiap potongan, dalam persen dari panggung. Dihitung art/export.py. */
type Box = { left: number; top: number; width: number; height: number; w: number; h: number };
export type SpriteName = "motor" | "angkot" | "mobil" | "bus" | "sedan" | "awan";
export const SPRITES: Record<string, Box> = sprites;
export const spriteBox = (name: SpriteName, light: string) => SPRITES[`${name}-${light}`];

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
