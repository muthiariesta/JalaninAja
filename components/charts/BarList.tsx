export type BarItem = { label: string; value: number; detail?: string };

export default function BarList({ items, empty = "Belum ada data." }: { items: BarItem[]; empty?: string }) {
  const max = Math.max(1, ...items.map((item) => item.value));
  if (!items.some((item) => item.value > 0)) return <p className="text-sm text-ink-2">{empty}</p>;
  return (
    <ul className="space-y-3.5">
      {items.map((item) => (
        <li key={item.label}>
          <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm"><span className="min-w-0 truncate">{item.label}{item.detail ? <span className="ml-2 text-xs text-ink-3">{item.detail}</span> : null}</span><b className="tabular-nums">{item.value}</b></div>
          <div className="h-2.5 rounded-full bg-[#e6eff8]"><div className="h-full rounded-full bg-brand" style={{ width: item.value ? `max(0.625rem, ${(item.value / max) * 100}%)` : 0 }} /></div>
        </li>
      ))}
    </ul>
  );
}
