"use client";

import { useId, useMemo, useRef, useState } from "react";
import { MapPin, Search } from "@/components/ui/icons";
import { INDONESIA_CITIES, type CityCoord } from "@/lib/weather";
import { cn } from "@/lib/cn";

type Props = {
  value: string;
  onChange: (value: string) => void;
  onPick?: (city: CityCoord) => void;
  label?: string;
  placeholder?: string;
  id?: string;
  className?: string;
  inputClassName?: string;
};

/** Satu-satunya input kota di aplikasi: dipakai di pencarian, daftar akun, profil, dan rencana. */
export default function CityCombobox({ value, onChange, onPick, label, placeholder = "Ketik nama kota", id, className, inputClassName }: Props) {
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const box = useRef<HTMLDivElement>(null);

  const results = useMemo(() => {
    const keyword = value.trim().toLowerCase();
    if (!keyword) return INDONESIA_CITIES.slice(0, 6);
    const starts = INDONESIA_CITIES.filter((city) => city.name.toLowerCase().startsWith(keyword));
    const contains = INDONESIA_CITIES.filter((city) => !starts.includes(city) && `${city.name} ${city.province}`.toLowerCase().includes(keyword));
    return [...starts, ...contains].slice(0, 7);
  }, [value]);

  const pick = (city: CityCoord) => {
    onChange(city.name);
    setOpen(false);
    onPick?.(city);
  };

  return (
    <div ref={box} className={cn("relative", className)} onBlur={(event) => { if (!box.current?.contains(event.relatedTarget)) setOpen(false); }}>
      <Search size={18} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-ink-3" />
      <input
        id={id}
        role="combobox"
        aria-label={label}
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={open && results[active] ? `${listId}-${active}` : undefined}
        autoComplete="off"
        value={value}
        placeholder={placeholder}
        className={cn("control pl-11", inputClassName)}
        onFocus={(event) => { event.target.select(); setActive(0); setOpen(true); }}
        onChange={(event) => { onChange(event.target.value); setActive(0); setOpen(true); }}
        onKeyDown={(event) => {
          if (event.key === "Escape" && open) { event.preventDefault(); setOpen(false); }
          if (event.key === "ArrowDown") { event.preventDefault(); setOpen(true); setActive((index) => Math.min(index + 1, results.length - 1)); }
          if (event.key === "ArrowUp") { event.preventDefault(); setActive((index) => Math.max(index - 1, 0)); }
          if (event.key === "Enter" && results[active] && (open || onPick)) { event.preventDefault(); pick(results[active]); }
        }}
      />
      {open ? (
        <ul id={listId} role="listbox" className="absolute inset-x-0 top-[calc(100%+0.5rem)] z-40 max-h-72 overflow-y-auto rounded-tile border border-line bg-surface p-1.5 text-left shadow-pop">
          {results.map((city, index) => (
            <li
              key={`${city.name}-${city.province}`}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={index === active}
              onMouseEnter={() => setActive(index)}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => pick(city)}
              className={cn("flex min-h-12 cursor-pointer items-center gap-3 rounded-control px-3 py-2", index === active && "bg-brand-soft")}
            >
              <MapPin size={18} className="shrink-0 text-brand" />
              <span className="min-w-0"><b className="block truncate text-sm">{city.name}</b><span className="block truncate text-xs text-ink-2">{city.province}</span></span>
            </li>
          ))}
          {results.length === 0 ? <li className="px-3 py-3 text-sm text-ink-2">Kota ini belum ada di daftar. Coba kota terdekat.</li> : null}
        </ul>
      ) : null}
    </div>
  );
}
