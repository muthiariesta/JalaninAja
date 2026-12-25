const LOCALE = "id-ID";

export function formatDateTime(value: string) {
  return new Date(value).toLocaleString(LOCALE, { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hour12: false });
}

export function formatDate(value: string | Date) {
  return new Date(value).toLocaleDateString(LOCALE, { day: "numeric", month: "short", year: "numeric" });
}

export function formatDay(value: string | Date) {
  return new Date(value).toLocaleDateString(LOCALE, { day: "numeric", month: "short" });
}

export function formatHour(value: string | Date) {
  return new Date(value).toLocaleTimeString(LOCALE, { hour: "2-digit", minute: "2-digit", hour12: false });
}

/** Tanggal lokal YYYY-MM-DD, bukan UTC. */
export function toDateInput(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function toTimeInput(date: Date) {
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

export function countdown(value: string, now: number) {
  const diff = new Date(value).getTime() - now;
  const abs = Math.abs(diff);
  const days = Math.floor(abs / 86_400_000);
  const hours = Math.floor((abs % 86_400_000) / 3_600_000);
  const minutes = Math.floor((abs % 3_600_000) / 60_000);
  const text = days ? `${days} hari ${hours} jam` : hours ? `${hours} jam ${minutes} menit` : `${minutes} menit`;
  return diff < 0 ? `Berangkat ${text} lalu` : `${text} lagi`;
}

export function countBy<T>(items: T[], key: (item: T) => string) {
  const counts = new Map<string, number>();
  items.forEach((item) => counts.set(key(item), (counts.get(key(item)) || 0) + 1));
  return Array.from(counts, ([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value);
}
