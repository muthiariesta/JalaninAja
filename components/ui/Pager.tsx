"use client";

import { ChevronLeft, ChevronRight } from "@/components/ui/icons";
import Button from "@/components/ui/Button";

export function pageOf<T>(items: T[], page: number, size: number) {
  return items.slice((page - 1) * size, page * size);
}

export default function Pager({ page, total, size, onChange }: { page: number; total: number; size: number; onChange: (page: number) => void }) {
  const pages = Math.max(1, Math.ceil(total / size));
  if (pages <= 1) return null;
  return (
    <nav aria-label="Halaman" className="mt-5 flex items-center justify-between gap-3">
      <span className="text-sm text-ink-2 tabular-nums">Halaman {page} dari {pages}</span>
      <div className="flex gap-2">
        <Button variant="outline" size="icon" aria-label="Halaman sebelumnya" disabled={page === 1} onClick={() => onChange(page - 1)} icon={<ChevronLeft size={18} />} />
        <Button variant="outline" size="icon" aria-label="Halaman berikutnya" disabled={page === pages} onClick={() => onChange(page + 1)} icon={<ChevronRight size={18} />} />
      </div>
    </nav>
  );
}
