import { cn } from "@/lib/cn";

export default function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn("animate-pulse rounded-card bg-[#dfeaf5]", className)} />;
}

export function PageSkeleton() {
  return (
    <div className="page space-y-5 py-6" role="status" aria-label="Memuat halaman">
      <Skeleton className="h-48 rounded-sheet" />
      <Skeleton className="h-24" />
      <div className="grid gap-5 md:grid-cols-2"><Skeleton className="h-72" /><Skeleton className="h-72" /></div>
    </div>
  );
}
