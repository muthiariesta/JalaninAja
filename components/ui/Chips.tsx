"use client";

import { cn } from "@/lib/cn";

export type ChipOption<T extends string> = { value: T; label: string };

/** Baris filter satu pilihan. Di layar sempit bisa digeser. */
export default function Chips<T extends string>({ options, value, onChange, label, className }: { options: Array<ChipOption<T>>; value: T; onChange: (value: T) => void; label: string; className?: string }) {
  return (
    <div role="group" aria-label={label} className={cn("no-scrollbar -mx-1 flex max-w-full gap-2 overflow-x-auto px-1 py-1", className)}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className={cn("min-h-11 rounded-full px-4 text-sm font-semibold whitespace-nowrap transition-colors md:min-h-10", value === option.value ? "bg-ink text-white" : "bg-[#e6eff8] text-ink-2 hover:bg-[#d7e5f3] hover:text-ink")}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
