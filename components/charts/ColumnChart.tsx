"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

export type Segment = { label: string; value: number; color: string };
export type Column = { id: string; label: string; sublabel?: string; full: string; value: number; parts?: Segment[] };

function niceMax(value: number) {
  if (value <= 4) return 4;
  const step = 10 ** Math.floor(Math.log10(value));
  return [1, 2, 4, 5, 10].map((n) => n * step).find((n) => n >= value) || value;
}

/** Batang per kategori, bisa ditumpuk lewat `parts`. Keterangan hanya muncul saat batangnya disentuh atau difokus. */
export default function ColumnChart({ data, unit, caption, height = 200, note, fill }: { data: Column[]; unit: string; caption: string; height?: number; note?: (value: number) => string; fill?: boolean }) {
  const [active, setActive] = useState<number | null>(null);
  const top = Math.max(0, ...data.map((item) => item.value));
  const max = niceMax(top);
  const every = data.length > 8 ? 2 : 1;
  const legend = data.find((item) => item.parts)?.parts || [];

  return (
    <figure className={cn("relative m-0 flex flex-col", fill && "flex-1")}>
      {legend.length ? (
        <figcaption className="mb-5 flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-ink-2">
          {legend.map((part) => <span key={part.label} className="flex items-center gap-1.5"><span aria-hidden className="size-3 rounded-[4px]" style={{ background: part.color }} />{part.label}</span>)}
        </figcaption>
      ) : null}
      <div className={cn("relative ml-8", fill && "flex-1")} style={{ [fill ? "minHeight" : "height"]: height }}>
        {[0, 0.5, 1].map((tick) => (
          <div key={tick} className="absolute inset-x-0 border-t border-line" style={{ bottom: `${tick * 100}%` }}>
            <span className="absolute -left-8 w-6 -translate-y-1/2 text-right text-xs text-ink-3 tabular-nums">{Math.round(max * tick)}</span>
          </div>
        ))}
        <div className="absolute inset-0 flex" onMouseLeave={() => setActive(null)}>
          {data.map((item, index) => {
            const parts = (item.parts || [{ label: unit, value: item.value, color: "var(--color-brand)" }]).filter((part) => part.value > 0);
            const on = active === index;
            return (
              <button
                key={item.id}
                type="button"
                aria-label={`${item.full}: ${item.value} ${unit}${item.parts ? `, ${parts.map((part) => `${part.value} ${part.label.toLowerCase()}`).join(", ")}` : ""}`}
                onMouseEnter={() => setActive(index)}
                onFocus={() => setActive(index)}
                onBlur={() => setActive(null)}
                onClick={() => setActive(index)}
                className={cn("relative flex flex-1 cursor-default items-end justify-center rounded-lg px-[3px] outline-none transition-colors md:px-1.5", on && "bg-brand/8")}
              >
                <span className={cn("flex w-full max-w-10 flex-col-reverse gap-0.5 overflow-hidden rounded-t-lg transition-opacity", active !== null && !on && "opacity-55")} style={{ height: `${(item.value / max) * 100}%` }}>
                  {parts.map((part) => <span key={part.label} className="min-h-[3px] w-full" style={{ flex: `${part.value} 1 0`, background: part.color }} />)}
                </span>
                {on ? (
                  <span className={cn("pointer-events-none absolute z-10 rounded-control bg-ink px-3 py-2 text-left text-xs whitespace-nowrap text-white shadow-pop", index < data.length / 3 ? "left-0" : index > (data.length * 2) / 3 ? "right-0" : "left-1/2 -translate-x-1/2")} style={{ bottom: `min(calc(${(item.value / max) * 100}% + 8px), calc(100% - ${item.parts ? 44 + parts.length * 18 : 40}px))` }}>
                    <b className="block text-sm tabular-nums">{item.value} {unit}{note ? `, ${note(item.value)}` : ""}</b>{item.full}
                    {item.parts ? parts.map((part) => <span key={part.label} className="flex items-center gap-1.5 leading-[18px] tabular-nums"><span aria-hidden className="size-2 rounded-[3px]" style={{ background: part.color }} />{part.value} {part.label.toLowerCase()}</span>) : null}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </div>
      <div aria-hidden className="mt-2 ml-8 flex">
        {data.map((item, index) => (
          <span key={item.id} className="flex min-w-0 flex-1 flex-col items-center text-center text-[0.6875rem] whitespace-nowrap md:text-xs text-ink-2 tabular-nums">
            {index % every === 0 ? <>{item.label}{item.sublabel ? <span className="block whitespace-nowrap text-ink-3">{item.sublabel}</span> : null}</> : null}
          </span>
        ))}
      </div>
      <div className="sr-only"><table><caption>{caption}</caption><tbody>{data.map((item) => <tr key={item.id}><th scope="row">{item.full}</th><td>{item.value} {unit}</td>{item.parts?.map((part) => <td key={part.label}>{part.value} {part.label}</td>)}</tr>)}</tbody></table></div>
    </figure>
  );
}
