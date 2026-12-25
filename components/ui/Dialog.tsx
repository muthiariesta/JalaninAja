"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { X } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

const SIZE = { sm: "md:max-w-md", md: "md:max-w-2xl", lg: "md:max-w-4xl" };

/** Lembar dari bawah di HP, dialog di tengah pada layar lebar. Fokus dan Escape ditangani <dialog>. */
export default function Dialog({ open, onClose, title, size = "md", children }: { open: boolean; onClose: () => void; title: string; size?: keyof typeof SIZE; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onClose={onClose}
      onClick={(event) => { if (event.target === ref.current) onClose(); }}
      className={cn("mx-auto mt-auto mb-0 max-h-[92dvh] w-full max-w-none overflow-y-auto rounded-t-sheet bg-surface text-ink shadow-pop md:my-auto md:rounded-sheet", SIZE[size])}
    >
      {open ? (
        <div className="p-5 pb-8 md:p-7">
          <div className="mb-4 flex items-start justify-between gap-4">
            <h2 className="pt-1.5 text-xl font-bold">{title}</h2>
            <button type="button" onClick={onClose} aria-label="Tutup" className="-mt-1 -mr-1 grid size-11 shrink-0 place-items-center rounded-full bg-canvas text-ink-2 hover:text-ink"><X size={18} /></button>
          </div>
          {children}
        </div>
      ) : null}
    </dialog>
  );
}
