/** Arti warna yang sama di badge, filter, dan grafik: kuning menunggu, hijau disetujui, merah ditolak, abu selesai atau dicabut. */
export type Tone = "blue" | "green" | "yellow" | "red" | "gray";

export const TONE_COLOR: Record<Tone, string> = { blue: "#2463eb", green: "#1f9a5c", yellow: "#f2a413", red: "#d64538", gray: "#8391ad" };
