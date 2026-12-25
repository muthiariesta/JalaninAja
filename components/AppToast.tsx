"use client";

import { AlertTriangle, CheckCircle2, X } from "lucide-react";

type AppToastProps = {
  message?: string;
  error?: string;
  onClose: () => void;
};

export default function AppToast({ message, error, onClose }: AppToastProps) {
  const text = error || message;
  if (!text) return null;
  const isError = Boolean(error);

  return (
    <div
      className={`fixed right-4 top-20 z-[140] w-[min(92vw,390px)] rounded-2xl border p-4 text-sm shadow-2xl backdrop-blur ${
        isError
          ? "border-red-400/25 bg-red-500/15 text-red-100 shadow-red-950/30"
          : "border-emerald-400/25 bg-emerald-500/15 text-emerald-100 shadow-emerald-950/20"
      }`}
      role="status"
    >
      <button
        onClick={onClose}
        className="float-right ml-3 rounded-lg p-1 text-white/70 hover:bg-white/10 hover:text-white"
        aria-label="Tutup notifikasi"
      >
        <X size={14} />
      </button>
      <div className="flex items-start gap-2">
        {isError ? <AlertTriangle size={16} className="mt-0.5 shrink-0" /> : <CheckCircle2 size={16} className="mt-0.5 shrink-0" />}
        <p className="leading-relaxed">{text}</p>
      </div>
    </div>
  );
}
