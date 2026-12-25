"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { MapPin, Search } from "lucide-react";
import { INDONESIA_CITIES } from "@/lib/weather";

interface CitySearchProps {
  onSearch?: (city: { name: string; province: string }) => void;
  placeholder?: string;
  buttonText?: string;
  initialValue?: string;
}

type DropdownPosition = { top: number; left: number; width: number };

export default function CitySearch({ onSearch, placeholder, buttonText, initialValue = "" }: CitySearchProps) {
  const [query, setQuery] = useState(initialValue);
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [position, setPosition] = useState<DropdownPosition>({ top: 0, left: 0, width: 0 });
  const searchRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (initialValue) setQuery(initialValue);
  }, [initialValue]);

  const results = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    if (keyword.length < 1) return [];

    return INDONESIA_CITIES.filter((city) => {
      const cityName = city.name.toLowerCase();
      const provinceName = city.province.toLowerCase();
      return cityName.includes(keyword) || provinceName.includes(keyword);
    }).slice(0, 10);
  }, [query]);

  const updatePosition = () => {
    const box = searchRef.current?.getBoundingClientRect();
    if (!box) return;
    setPosition({ top: box.bottom + 8, left: box.left, width: box.width });
  };

  useEffect(() => {
    if (!open) return;
    updatePosition();

    const handleLayoutChange = () => updatePosition();
    window.addEventListener("resize", handleLayoutChange);
    window.addEventListener("scroll", handleLayoutChange, true);

    return () => {
      window.removeEventListener("resize", handleLayoutChange);
      window.removeEventListener("scroll", handleLayoutChange, true);
    };
  }, [open, query]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      const insideSearch = searchRef.current?.contains(target);
      const insideDropdown = dropdownRef.current?.contains(target);
      if (!insideSearch && !insideDropdown) setOpen(false);
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (city: (typeof INDONESIA_CITIES)[number]) => {
    setQuery(city.name);
    setOpen(false);

    if (onSearch) {
      onSearch(city);
    } else {
      const params = new URLSearchParams({
        city: city.name,
        province: city.province,
      });

      router.push(`/dashboard?${params.toString()}`);
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (results.length > 0) {
      handleSelect(results[0]);
    } else if (onSearch && query.trim()) {
      onSearch({ name: query.trim(), province: "" });
      setOpen(false);
    }
  };

  const dropdown = open && query.trim().length > 0 ? (
    <div
      ref={dropdownRef}
      className="fixed z-[2147483647] max-h-80 overflow-y-auto rounded-2xl border border-blue-300/30 bg-slate-950 shadow-[0_28px_90px_rgba(0,0,0,0.98)] ring-1 ring-blue-400/30"
      style={{ top: position.top, left: position.left, width: position.width }}
    >
      {results.length > 0 ? (
        results.map((city) => (
          <button
            key={`${city.name}-${city.province}`}
            type="button"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => handleSelect(city)}
            className="group flex w-full items-start gap-3 border-b border-white/5 bg-slate-950 px-4 py-3 text-left transition-all last:border-b-0 hover:bg-blue-700"
          >
            <MapPin size={15} className="mt-0.5 flex-shrink-0 text-blue-300" />
            <span>
              <span className="block text-sm font-semibold text-white">{city.name}</span>
              <span className="block text-xs text-blue-100/70">{city.province}, Indonesia</span>
            </span>
          </button>
        ))
      ) : (
        <div className="bg-slate-950 px-4 py-3 text-sm text-blue-100/70">Kota belum ada di daftar.</div>
      )}
    </div>
  ) : null;

  return (
    <div ref={searchRef} className="relative z-[60] w-full overflow-visible">
      <div className="rounded-2xl border border-white/10 bg-blue-950 p-1.5 shadow-2xl">
        <form onSubmit={handleSubmit}>
          <div className="relative flex items-center">
            <Search className="pointer-events-none absolute left-4 text-blue-100/60" size={18} />
            <input
              type="text"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setOpen(true);
              }}
              onFocus={() => {
                setOpen(query.trim().length > 0);
                updatePosition();
              }}
              placeholder={placeholder || "Cari nama kota"}
              className="w-full rounded-xl border border-white/5 bg-white/5 py-2.5 pl-11 pr-24 text-sm text-white placeholder:text-blue-100/45 transition-all focus:border-blue-500/40 focus:bg-white/10 focus:outline-none"
            />
            <button
              type="submit"
              className="absolute right-1.5 rounded-xl bg-blue-600 px-4 py-1.5 text-sm font-medium text-white transition-all hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {buttonText || "Cari"}
            </button>
          </div>
        </form>
      </div>

      {mounted && dropdown ? createPortal(dropdown, document.body) : null}
    </div>
  );
}
