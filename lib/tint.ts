export type Tint = "sky" | "sun" | "mint" | "coral" | "lilac";

/** Satu warna per kartu: gradasi searah dalam hue yang sama. */
export const TINT: Record<Tint, string> = {
  sky: "[--tint:#b9dcff] [--tint-2:#8fc4ff] [--tint-ink:#154a99]",
  sun: "[--tint:#ffe19a] [--tint-2:#ffc94f] [--tint-ink:#7a4a00]",
  mint: "[--tint:#b5efd3] [--tint-2:#83ddb3] [--tint-ink:#0f5c3c]",
  coral: "[--tint:#ffcdc4] [--tint-2:#ffa99b] [--tint-ink:#8f2618]",
  lilac: "[--tint:#ddd1ff] [--tint-2:#bfaaff] [--tint-ink:#4a2f9e]",
};
