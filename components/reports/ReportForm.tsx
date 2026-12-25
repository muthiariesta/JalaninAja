"use client";

import { useState, type FormEvent } from "react";
import { Locate } from "@/components/ui/icons";
import Button from "@/components/ui/Button";
import { Field, Input, Textarea } from "@/components/ui/Field";
import PhotoField from "@/components/forms/PhotoField";
import ReportArt from "@/components/reports/ReportArt";
import { api, errorText } from "@/lib/api";
import { locate } from "@/lib/geo";
import type { ReportSeverity, ReportType } from "@/lib/db";
import { REPORT_TYPES, REPORT_TYPE_KEYS, SEVERITY, SEVERITY_KEYS } from "@/lib/report-meta";
import { cn } from "@/lib/cn";

export type ReportDraft = {
  type: ReportType; severity: ReportSeverity; location: string; district: string; description: string;
  latitude: number | null; longitude: number | null; photoUrl: string | null;
};
const EMPTY: ReportDraft = { type: "macet", severity: "sedang", location: "", district: "", description: "", latitude: null, longitude: null, photoUrl: null };

/** Dipakai untuk membuat laporan baru dan mengedit laporan yang masih menunggu. */
export default function ReportForm({ initial = EMPTY, submitLabel, onSubmit }: { initial?: ReportDraft; submitLabel: string; onSubmit: (draft: ReportDraft) => Promise<void> }) {
  const [draft, setDraft] = useState(initial);
  const [busy, setBusy] = useState<"gps" | "send" | null>(null);
  const [error, setError] = useState("");
  const set = (patch: Partial<ReportDraft>) => setDraft((current) => ({ ...current, ...patch }));

  const fillFromGps = async () => {
    setBusy("gps");
    setError("");
    try {
      const { lat, lon } = await locate();
      set({ latitude: lat, longitude: lon });
      const { data } = await api<{ data?: { road?: string; district?: string } }>(`/api/geocode?lat=${lat}&lon=${lon}`);
      setDraft((current) => ({ ...current, location: data?.road || current.location, district: data?.district || current.district }));
    } catch (reason) { setError(errorText(reason)); } finally { setBusy(null); }
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!draft.location.trim() || !draft.district.trim()) return setError("Isi titik kejadian dan nama daerahnya dulu.");
    if (!draft.photoUrl) return setError("Tambahkan foto kondisi jalan dulu.");
    setBusy("send");
    setError("");
    try { await onSubmit(draft); } catch (reason) { setError(errorText(reason)); } finally { setBusy(null); }
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <fieldset>
        <legend className="mb-2 text-sm font-semibold">Apa yang terjadi?</legend>
        <div className="grid grid-cols-3 gap-2 md:grid-cols-5">
          {REPORT_TYPE_KEYS.map((type) => (
            <label key={type} className={cn("relative flex cursor-pointer flex-col items-center rounded-tile border-2 px-1 pt-1.5 pb-2.5 text-center text-xs font-semibold transition-colors has-focus-visible:outline-3 has-focus-visible:outline-brand", draft.type === type ? "border-brand bg-brand-soft" : "border-line hover:border-[#b9cbe0]")}>
              <input type="radio" name="type" className="sr-only" checked={draft.type === type} onChange={() => set({ type })} />
              <ReportArt type={type} className="size-18" />
              {REPORT_TYPES[type].short}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-sm font-semibold">Seberapa parah?</legend>
        <div className="grid grid-cols-3 gap-2">
          {SEVERITY_KEYS.map((severity) => (
            <label key={severity} className={cn("relative cursor-pointer rounded-control border-2 px-3 py-2.5 text-sm transition-colors has-focus-visible:outline-3 has-focus-visible:outline-brand", draft.severity === severity ? "border-brand bg-brand-soft" : "border-line hover:border-[#b9cbe0]")}>
              <input type="radio" name="severity" className="sr-only" checked={draft.severity === severity} onChange={() => set({ severity })} />
              <b className="block">{SEVERITY[severity].label}</b><span className="text-xs text-ink-2">{SEVERITY[severity].hint}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Titik kejadian"><Input value={draft.location} onChange={(event) => set({ location: event.target.value })} placeholder="Contoh: Simpang Dago" /></Field>
        <Field label="Nama daerah"><Input value={draft.district} onChange={(event) => set({ district: event.target.value })} placeholder="Contoh: Coblong" /></Field>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="soft" onClick={fillFromGps} loading={busy === "gps"} icon={<Locate size={18} />}>Pakai lokasi saya</Button>
        {draft.latitude !== null ? <span className="text-sm text-leaf-ink">Titik di peta sudah tersimpan</span> : null}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <PhotoField value={draft.photoUrl} onChange={(photoUrl) => set({ photoUrl })} />
        <Field label="Keterangan (boleh kosong)"><Textarea rows={4} value={draft.description} onChange={(event) => set({ description: event.target.value })} placeholder="Contoh: air setinggi mata kaki, motor masih bisa lewat" /></Field>
      </div>

      {error ? <p role="alert" className="rounded-control bg-coral-soft px-4 py-3 text-sm text-coral-ink">{error}</p> : null}
      <Button type="submit" size="lg" className="w-full" loading={busy === "send"}>{submitLabel}</Button>
    </form>
  );
}
