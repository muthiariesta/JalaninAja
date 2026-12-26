"use client";

import StatusIcon from "@/components/ui/StatusIcon";
import { cn } from "@/lib/cn";
import type { Tone } from "@/lib/tone";

/** Pilihan yang aktif memakai warna statusnya. */
const ON: Record<Tone, string> = { blue: "bg-brand-soft text-brand-deep", green: "bg-[#b5efd3] text-ink", yellow: "bg-[#ffe19a] text-ink", red: "bg-[#ffcdc4] text-ink", gray: "bg-[#dbe3ee] text-ink" };

export type ChipOption<T extends string> = { value: T; label: string; tone?: Tone };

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
          className={cn("flex min-h-11 items-center gap-1.5 rounded-full px-4 text-sm font-semibold whitespace-nowrap transition-colors md:min-h-10", value === option.value ? (option.tone ? ON[option.tone] : "bg-sun text-ink") : "bg-[#eaf2fa] text-ink-2 hover:bg-[#dbe8f5] hover:text-ink")}
        >
          <StatusIcon tone={option.tone} />{option.label}
        </button>
      ))}
    </div>
  );
}
