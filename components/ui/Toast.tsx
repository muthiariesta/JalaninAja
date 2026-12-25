"use client";

import { useEffect } from "react";
import { CircleAlert, CircleCheck, X } from "lucide-react";
import { cn } from "@/lib/cn";

export type Notice = { text: string; tone: "ok" | "error"; id: number };

export default function Toast({ notice, onClose }: { notice: Notice | null; onClose: () => void }) {
  useEffect(() => {
    if (!notice || notice.tone === "error") return;
    const timer = window.setTimeout(onClose, 5000);
    return () => window.clearTimeout(timer);
  }, [notice, onClose]);
  if (!notice) return null;
  const isError = notice.tone === "error";
  return (
    <div role={isError ? "alert" : "status"} className="fixed inset-x-4 bottom-24 z-[60] mx-auto flex max-w-md items-start gap-3 rounded-tile bg-ink p-4 pr-2 text-sm text-white shadow-pop md:right-8 md:bottom-8 md:left-auto md:mx-0">
      {isError ? <CircleAlert size={20} className="shrink-0 text-[#ff9d92]" /> : <CircleCheck size={20} className="shrink-0 text-[#7fe0ac]" />}
      <p className={cn("flex-1 leading-relaxed")}>{notice.text}</p>
      <button type="button" onClick={onClose} aria-label="Tutup pemberitahuan" className="-my-2.5 grid size-10 shrink-0 place-items-center rounded-full text-white/70 hover:text-white"><X size={16} /></button>
    </div>
  );
}
