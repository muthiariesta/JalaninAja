import type { ReactNode } from "react";
import Art, { type ArtName } from "@/components/ui/Art";
import { TINT, type Tint } from "@/lib/tint";
import { cn } from "@/lib/cn";

export type Stat = { label: string; value: ReactNode; art: ArtName; tint: Tint };

/** Ubin angka berwarna, ikon 3D-nya keluar dari sudut kartu. */
export default function StatRow({ stats, className }: { stats: Stat[]; className?: string }) {
  return (
    <dl className={cn("grid grid-cols-2 gap-x-3 gap-y-6 pt-3 md:gap-4", stats.length === 3 ? "md:grid-cols-3" : stats.length === 5 ? "md:grid-cols-5" : "md:grid-cols-4", className)}>
      {stats.map((stat, index) => (
        <div key={stat.label} className={cn("tinted relative flex min-h-28 flex-col justify-end rounded-[1.6rem] rounded-tr-[3.2rem] p-4", TINT[stat.tint], stats.length % 2 === 1 && index === stats.length - 1 && "col-span-2 md:col-span-1")}>
          <Art name={stat.art} className="absolute -top-4 -right-1 size-20 md:size-22" />
          <div className="flex flex-col-reverse">
            <dt className="text-[0.8125rem] leading-snug font-semibold text-[var(--tint-ink)]">{stat.label}</dt>
            <dd className="font-display text-3xl leading-tight md:text-[2.1rem]">{stat.value}</dd>
          </div>
        </div>
      ))}
    </dl>
  );
}
