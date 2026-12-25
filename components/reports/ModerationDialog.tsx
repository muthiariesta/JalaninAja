"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { Check, X } from "@/components/ui/icons";
import Button from "@/components/ui/Button";
import Dialog from "@/components/ui/Dialog";
import { Field, Input, Textarea } from "@/components/ui/Field";
import ReportPhoto from "@/components/reports/ReportPhoto";
import Skeleton from "@/components/ui/Skeleton";
import type { Report } from "@/lib/db";
import { REPORT_TYPES } from "@/lib/report-meta";

const LocationPicker = dynamic(() => import("@/components/map/LocationPicker"), { ssr: false, loading: () => <Skeleton className="h-56 rounded-tile" /> });

export type Moderation = { status: "verified" | "rejected"; note: string; location: string; district: string; latitude: number | null; longitude: number | null };

function Body({ report, onDecide }: { report: Report; onDecide: (moderation: Moderation) => Promise<void> }) {
  const [form, setForm] = useState({ note: "", location: report.location, district: report.district || "", latitude: report.latitude, longitude: report.longitude });
  const [busy, setBusy] = useState<Moderation["status"] | null>(null);
  const decide = async (status: Moderation["status"]) => {
    setBusy(status);
    await onDecide({ ...form, status });
    setBusy(null);
  };
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="space-y-4">
        <ReportPhoto report={report} className="aspect-4/3 w-full rounded-tile" />
        <p className="text-[0.9375rem] leading-relaxed">{report.description}</p>
        {report.reporter_name ? <p className="text-sm text-ink-2">Dilaporkan oleh {report.reporter_name}</p> : null}
      </div>
      <div className="space-y-4">
        <div>
          <p className="mb-1.5 text-sm font-semibold">Titik di peta</p>
          <LocationPicker city={report.city} latitude={form.latitude} longitude={form.longitude} onPick={(latitude, longitude) => setForm((current) => ({ ...current, latitude, longitude }))} />
          <p className="mt-1.5 text-xs text-ink-2">Geser pin atau ketuk peta kalau titiknya kurang pas.</p>
        </div>
        <div className="grid gap-3 min-[420px]:grid-cols-2">
          <Field label="Titik kejadian"><Input value={form.location} onChange={(event) => setForm({ ...form, location: event.target.value })} /></Field>
          <Field label="Nama daerah"><Input value={form.district} onChange={(event) => setForm({ ...form, district: event.target.value })} /></Field>
        </div>
        <Field label="Catatan untuk pelapor"><Textarea rows={2} value={form.note} onChange={(event) => setForm({ ...form, note: event.target.value })} placeholder="Contoh: sudah dicek, antrean sampai lampu merah" /></Field>
        <div className="grid grid-cols-2 gap-3 pt-1">
          <Button variant="danger-soft" loading={busy === "rejected"} disabled={busy !== null} onClick={() => decide("rejected")} icon={<X size={18} />}>Tolak</Button>
          <Button variant="success" loading={busy === "verified"} disabled={busy !== null} onClick={() => decide("verified")} icon={<Check size={18} />}>Verifikasi</Button>
        </div>
      </div>
    </div>
  );
}

export default function ModerationDialog({ report, onClose, onDecide }: { report: Report | null; onClose: () => void; onDecide: (moderation: Moderation) => Promise<void> }) {
  return (
    <Dialog open={Boolean(report)} onClose={onClose} size="lg" title={report ? `Periksa ${REPORT_TYPES[report.type].label.toLowerCase()} di ${report.location}` : ""}>
      {report ? <Body key={report.id} report={report} onDecide={onDecide} /> : null}
    </Dialog>
  );
}
