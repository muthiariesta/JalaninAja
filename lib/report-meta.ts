import type { ReportSeverity, ReportStatus, ReportType } from "@/lib/db";

export type Tone = "blue" | "green" | "yellow" | "red" | "gray";

export const REPORT_TYPES: Record<ReportType, { label: string; short: string; art: string; color: string; back: string }> = {
  macet: { label: "Kemacetan", short: "Macet", art: "/ilustrasi/laporan-macet.webp", color: "#e8871e", back: "#ffe19a" },
  banjir: { label: "Banjir atau genangan", short: "Banjir", art: "/ilustrasi/laporan-banjir.webp", color: "#2a86dd", back: "#b9dcff" },
  tutup: { label: "Jalan ditutup", short: "Ditutup", art: "/ilustrasi/laporan-tutup.webp", color: "#d64538", back: "#ffcdc4" },
  longsor: { label: "Longsor", short: "Longsor", art: "/ilustrasi/laporan-longsor.webp", color: "#96643a", back: "#cdeeb6" },
  kecelakaan: { label: "Kecelakaan", short: "Kecelakaan", art: "/ilustrasi/laporan-kecelakaan.webp", color: "#7c54c9", back: "#ddd1ff" },
};
export const REPORT_TYPE_KEYS = Object.keys(REPORT_TYPES) as ReportType[];

export const SEVERITY: Record<ReportSeverity, { label: string; hint: string; tone: Tone }> = {
  baik: { label: "Ringan", hint: "Masih lancar dilewati", tone: "green" },
  sedang: { label: "Sedang", hint: "Perlu waktu ekstra", tone: "yellow" },
  buruk: { label: "Parah", hint: "Sebaiknya dihindari", tone: "red" },
};
export const SEVERITY_KEYS = Object.keys(SEVERITY) as ReportSeverity[];

export const STATUS: Record<ReportStatus, { label: string; tone: Tone }> = {
  pending: { label: "Menunggu", tone: "yellow" },
  verified: { label: "Terverifikasi", tone: "green" },
  rejected: { label: "Ditolak", tone: "red" },
  resolved: { label: "Selesai", tone: "gray" },
};

export type StatusFilter = "pending" | "verified" | "rejected" | "all";
export const STATUS_FILTERS: Array<{ value: StatusFilter; label: string }> = [
  { value: "pending", label: "Menunggu" },
  { value: "verified", label: "Terverifikasi" },
  { value: "rejected", label: "Ditolak" },
  { value: "all", label: "Semua" },
];

/** Foto demo lama berupa gambar SVG; UI menggantinya dengan ilustrasi jenis laporan. */
export function hasRealPhoto(url: string | null): url is string {
  return Boolean(url) && !url!.startsWith("data:image/svg");
}
