import StatusIcon from "@/components/ui/StatusIcon";
import { cn } from "@/lib/cn";
import { TONE_COLOR, type Tone } from "@/lib/tone";

export type BarItem = { label: string; value: number; detail?: string; tone?: Tone };

/** `tone` memberi warna dan ikon status. `fill` meratakan baris ke seluruh tinggi kartu. */
export default function BarList({ items, empty = "Belum ada data.", fill }: { items: BarItem[]; empty?: string; fill?: boolean }) {
  const max = Math.max(1, ...items.map((item) => item.value));
  if (!items.some((item) => item.value > 0)) return <p className="text-sm text-ink-2">{empty}</p>;
  return (
    <ul className={cn("flex flex-col gap-3.5", fill && items.length > 2 && "flex-1 justify-between")}>
      {items.map((item) => (
        <li key={item.label}>
          <div className="mb-1.5 flex items-center justify-between gap-3 text-sm"><span className="flex min-w-0 items-center gap-1.5"><StatusIcon tone={item.tone} /><span className="truncate">{item.label}{item.detail ? <span className="ml-2 text-xs text-ink-3">{item.detail}</span> : null}</span></span><b className="tabular-nums">{item.value}</b></div>
          <div className="h-2.5 rounded-full bg-[#e6eff8]"><div className="h-full rounded-full" style={{ width: item.value ? `max(0.625rem, ${(item.value / max) * 100}%)` : 0, background: item.tone ? TONE_COLOR[item.tone] : "var(--color-brand)" }} /></div>
        </li>
      ))}
    </ul>
  );
}
