import type { ReactNode } from "react";
import type { Tone } from "@/lib/report-meta";
import { cn } from "@/lib/cn";

const TONE: Record<Tone, string> = {
  blue: "bg-brand-soft text-brand-deep",
  green: "bg-leaf-soft text-leaf-ink",
  yellow: "bg-sun-soft text-sun-ink",
  red: "bg-coral-soft text-coral-ink",
  gray: "bg-[#eaeff5] text-ink-2",
};

export default function Badge({ tone = "gray", icon, children, className }: { tone?: Tone; icon?: ReactNode; children: ReactNode; className?: string }) {
  return <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap", TONE[tone], className)}>{icon}{children}</span>;
}
