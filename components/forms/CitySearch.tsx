"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import CityCombobox from "@/components/forms/CityCombobox";
import type { CityCoord } from "@/lib/weather";

export default function CitySearch({ onPick, className, placeholder = "Mau ke kota mana?" }: { onPick?: (city: CityCoord) => void; className?: string; placeholder?: string }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  return (
    <CityCombobox
      value={query}
      onChange={setQuery}
      label="Cari kota"
      placeholder={placeholder}
      className={className}
      inputClassName="min-h-14 rounded-full border-transparent pl-12 shadow-float"
      onPick={(city) => {
        setQuery("");
        if (onPick) onPick(city);
        else router.push(`/dashboard?city=${encodeURIComponent(city.name)}`);
      }}
    />
  );
}
