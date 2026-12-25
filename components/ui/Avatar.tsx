import { cn } from "@/lib/cn";

const COLORS = ["bg-[#ffd9a3] text-[#7a4a00]", "bg-[#bfe3c9] text-[#17593a]", "bg-[#bfdcfb] text-[#184a9a]", "bg-[#f9c9c0] text-[#8a2d20]", "bg-[#d9d0f5] text-[#4d3796]"];

export default function Avatar({ name, className }: { name: string; className?: string }) {
  const initials = name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
  const color = COLORS[[...name].reduce((sum, char) => sum + char.charCodeAt(0), 0) % COLORS.length];
  return <span aria-hidden className={cn("grid size-11 shrink-0 place-items-center rounded-full text-sm font-bold", color, className)}>{initials}</span>;
}
