"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

export type Column = { id: string; label: string; sublabel?: string; full: string; value: number };

function niceMax(value: number) {
  if (value <= 4) return 4;
  const step = 10 ** Math.floor(Math.log10(value));
  return [1, 2, 4, 5, 10].map((n) => n * step).find((n) => n >= value) || value;
}

/** Satu seri. Batang tertinggi diberi aksen dan label; nilai lain muncul saat disentuh atau difokus. */
export default function ColumnChart({ data, unit, caption, height = 200, note }: { data: Column[]; unit: string; caption: string; height?: number; note?: (value: number) => string }) {
  const [active, setActive] = useState<number | null>(null);
  const top = Math.max(0, ...data.map((item) => item.value));
  const max = niceMax(top);
  const peak = top > 0 ? data.findIndex((item) => item.value === top) : -1;
  const shown = active ?? peak;
  const every = data.length > 8 ? 2 : 1;

  return (
    <figure className="relative m-0">
      <div className="relative ml-8" style={{ height }}>
        {[0, 0.5, 1].map((tick) => (
          <div key={tick} className="absolute inset-x-0 border-t border-line" style={{ bottom: `${tick * 100}%` }}>
            <span className="absolute -left-8 w-6 -translate-y-1/2 text-right text-xs text-ink-3 tabular-nums">{Math.round(max * tick)}</span>
          </div>
        ))}
        <div className="absolute inset-0 flex" onMouseLeave={() => setActive(null)}>
          {data.map((item, index) => {
            const isPeak = index === peak;
            return (
              <button
                key={item.id}
                type="button"
                aria-label={`${item.full}: ${item.value} ${unit}`}
                onMouseEnter={() => setActive(index)}
                onFocus={() => setActive(index)}
                onBlur={() => setActive(null)}
                onClick={() => setActive(index)}
                className="relative flex flex-1 cursor-default items-end justify-center rounded-lg px-[3px] focus-visible:outline-offset-[-2px] md:px-1.5"
              >
                <span className={cn("w-full max-w-10 rounded-t-lg transition-colors", isPeak ? "bg-sun" : active === index ? "bg-brand" : "bg-[#8db8f7]")} style={{ height: `${(item.value / max) * 100}%` }} />
                {shown === index ? (
                  <span className={cn("pointer-events-none absolute z-10 rounded-control bg-ink px-3 py-2 text-left text-xs whitespace-nowrap text-white shadow-pop", index < data.length / 3 ? "left-0" : index > (data.length * 2) / 3 ? "right-0" : "left-1/2 -translate-x-1/2")} style={{ bottom: `min(calc(${(item.value / max) * 100}% + 8px), calc(100% - 40px))` }}>
                    <b className="block text-sm tabular-nums">{item.value} {unit}{note ? `, ${note(item.value)}` : ""}</b>{item.full}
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
      <div className="sr-only"><table><caption>{caption}</caption><tbody>{data.map((item) => <tr key={item.id}><th scope="row">{item.full}</th><td>{item.value} {unit}</td></tr>)}</tbody></table></div>
    </figure>
  );
}
