import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type Stat = { label: string; value: ReactNode; icon?: ReactNode; tone?: "blue" | "green" | "yellow" | "red" };
const TONE = { blue: "bg-brand-soft text-brand", green: "bg-leaf-soft text-leaf", yellow: "bg-sun-soft text-sun-ink", red: "bg-coral-soft text-coral" };

/** Angka ringkas dalam satu panel, dipisah garis tipis. */
export default function StatRow({ stats, className }: { stats: Stat[]; className?: string }) {
  return (
    <dl className={cn("grid grid-cols-2 gap-px overflow-hidden rounded-card border border-line bg-line", stats.length === 3 ? "md:grid-cols-3" : stats.length === 5 ? "md:grid-cols-5" : "md:grid-cols-4", className)}>
      {stats.map((stat, index) => (
        <div key={stat.label} className={cn("flex items-center gap-3 bg-surface p-4 md:p-5", stats.length % 2 === 1 && index === stats.length - 1 && "col-span-2 md:col-span-1")}>
          {stat.icon ? <span className={cn("grid size-11 shrink-0 place-items-center rounded-full", TONE[stat.tone || "blue"])}>{stat.icon}</span> : null}
          <div className="flex min-w-0 flex-col-reverse">
            <dt className="text-xs leading-snug text-ink-2 md:text-[0.8125rem]">{stat.label}</dt>
            <dd className="text-xl font-bold tabular-nums md:text-2xl">{stat.value}</dd>
          </div>
        </div>
      ))}
    </dl>
  );
}
