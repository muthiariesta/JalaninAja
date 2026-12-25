"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { MapPin, Search } from "lucide-react";
import { INDONESIA_CITIES } from "@/lib/weather";

export type PickedCity = { name: string; province: string };

interface CityPickerProps {
  value: string;
  onChange: (city: string, province?: string) => void;
  placeholder?: string;
  className?: string;
}

type DropdownPosition = { top: number; left: number; width: number };

export default function CityPicker({ value, onChange, placeholder = "Nama kota", className = "" }: CityPickerProps) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [position, setPosition] = useState<DropdownPosition>({ top: 0, left: 0, width: 0 });
  const wrapperRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => setMounted(true), []);

  const results = useMemo(() => {
    const keyword = value.trim().toLowerCase();
    if (!keyword) return INDONESIA_CITIES.slice(0, 6);
    return INDONESIA_CITIES.filter((city) =>
      city.name.toLowerCase().includes(keyword) || city.province.toLowerCase().includes(keyword)
    ).slice(0, 8);
  }, [value]);

  const updatePosition = () => {
    const box = wrapperRef.current?.getBoundingClientRect();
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
  }, [open, value]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      const insideInput = wrapperRef.current?.contains(target);
      const insideDropdown = dropdownRef.current?.contains(target);
      if (!insideInput && !insideDropdown) setOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const pick = (city: PickedCity) => {
    onChange(city.name, city.province);
    setOpen(false);
  };

  const dropdown = open ? (
    <div
      ref={dropdownRef}
      className="fixed z-[2147483647] max-h-72 overflow-y-auto rounded-2xl border border-blue-300/30 bg-slate-950 shadow-[0_28px_90px_rgba(0,0,0,0.98)] ring-1 ring-blue-400/30"
      style={{ top: position.top, left: position.left, width: position.width }}
    >
      {results.length ? results.map((city) => (
        <button
          key={`${city.name}-${city.province}`}
          type="button"
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => pick(city)}
          className="flex w-full items-start gap-3 border-b border-white/5 bg-slate-950 px-4 py-3 text-left last:border-b-0 hover:bg-blue-700"
        >
          <MapPin size={15} className="mt-0.5 shrink-0 text-blue-300" />
          <span>
            <span className="block text-sm font-semibold text-white">{city.name}</span>
            <span className="block text-xs text-blue-100/65">{city.province}</span>
          </span>
        </button>
      )) : <div className="bg-slate-950 px-4 py-3 text-sm text-blue-100/65">Kota belum tersedia.</div>}
    </div>
  ) : null;

  return (
    <div ref={wrapperRef} className={`relative z-[70] ${className}`}>
      <Search className="pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 text-blue-100/45" size={15} />
      <input
        value={value}
        onChange={(event) => {
          onChange(event.target.value);
          setOpen(true);
        }}
        onFocus={() => {
          setOpen(true);
          updatePosition();
        }}
        placeholder={placeholder}
        className="w-full rounded-xl border border-white/10 bg-white/5 py-2.5 pl-10 pr-3 text-sm text-blue-50 outline-none transition placeholder:text-blue-100/40 focus:border-blue-400/40 focus:bg-white/10"
      />
      {mounted && dropdown ? createPortal(dropdown, document.body) : null}
    </div>
  );
}
