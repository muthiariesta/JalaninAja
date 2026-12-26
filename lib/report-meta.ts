import type { ReportSeverity, ReportStatus, ReportType } from "@/lib/db";
import { TONE_COLOR, type Tone } from "@/lib/tone";

export type { Tone };

export const REPORT_TYPES: Record<ReportType, { label: string; short: string; art: string; color: string; back: string }> = {
  macet: { label: "Kemacetan", short: "Macet", art: "/ilustrasi/lapor-macet.webp", color: "#e8871e", back: "#ffe19a" },
  banjir: { label: "Banjir atau genangan", short: "Banjir", art: "/ilustrasi/lapor-banjir.webp", color: "#2a86dd", back: "#b9dcff" },
  tutup: { label: "Jalan ditutup", short: "Ditutup", art: "/ilustrasi/lapor-tutup.webp", color: "#d64538", back: "#ffcdc4" },
  longsor: { label: "Longsor", short: "Longsor", art: "/ilustrasi/lapor-longsor.webp", color: "#96643a", back: "#cdeeb6" },
  kecelakaan: { label: "Kecelakaan", short: "Kecelakaan", art: "/ilustrasi/lapor-kecelakaan.webp", color: "#7c54c9", back: "#ddd1ff" },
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
export const STATUS_FILTERS: Array<{ value: StatusFilter; label: string; tone?: Tone }> = [
  ...(["pending", "verified", "rejected"] as const).map((value) => ({ value, ...STATUS[value] })),
  { value: "all", label: "Semua" },
];

/** Rincian status untuk grafik bertumpuk. Urutannya sama dengan alur laporan. */
export const statusParts = (count: (status: ReportStatus) => number) =>
  (["verified", "pending", "rejected", "resolved"] as const).map((status) => ({ label: STATUS[status].label, value: count(status), color: TONE_COLOR[STATUS[status].tone] }));

/** Foto demo lama berupa gambar SVG; UI menggantinya dengan ilustrasi jenis laporan. */
export function hasRealPhoto(url: string | null): url is string {
  return Boolean(url) && !url!.startsWith("data:image/svg");
}
