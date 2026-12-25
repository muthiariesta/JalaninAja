"use client";

import { useState, type ReactNode } from "react";
import { Locate } from "@/components/ui/icons";
import ReportFeed from "@/components/reports/ReportFeed";
import type { Moderation } from "@/components/reports/ModerationDialog";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Chips from "@/components/ui/Chips";
import { api } from "@/lib/api";
import type { Report, ReportType } from "@/lib/db";
import { locate, NEARBY_KM, sortByNearby, type Point } from "@/lib/geo";
import { REPORT_TYPES, REPORT_TYPE_KEYS, STATUS_FILTERS, type StatusFilter } from "@/lib/report-meta";

const TYPES = [{ value: "all" as const, label: "Semua jenis" }, ...REPORT_TYPE_KEYS.map((value) => ({ value, label: REPORT_TYPES[value].short }))];

type Props = { title: ReactNode; description?: string; reports: Report[]; byType?: boolean; onChanged: (message: string) => void; onError: (error: unknown) => void };

/** Antrean pemeriksaan laporan, dipakai di Posko dan halaman Verifikasi. */
export default function ModerationQueue({ title, description, reports, byType, onChanged, onError }: Props) {
  const [status, setStatus] = useState<StatusFilter>("pending");
  const [type, setType] = useState<ReportType | "all">("all");
  const [here, setHere] = useState<Point | null>(null);
  const [locating, setLocating] = useState(false);
  const list = sortByNearby(reports.filter((report) => (status === "all" || report.status === status) && (type === "all" || report.type === type)), here);

  const decide = async (id: number, moderation: Moderation) => {
    try {
      await api(`/api/reports/${id}/moderate`, { method: "PATCH", body: moderation });
      onChanged(moderation.status === "verified" ? "Laporan diverifikasi dan tampil di peta." : "Laporan ditolak.");
    } catch (error) { onError(error); }
  };
  const findMe = async () => {
    setLocating(true);
    try { setHere(await locate()); } catch (error) { onError(error); } finally { setLocating(false); }
  };

  return (
    <Card tint="sun" art="papan" title={title} description={here ? `Laporan dalam ${NEARBY_KM} km dari kamu ditampilkan lebih dulu.` : description} action={<Button variant={here ? "primary" : "soft"} aria-pressed={Boolean(here)} loading={locating} onClick={here ? () => setHere(null) : findMe} icon={<Locate size={18} />}>Terdekat dulu</Button>}>
      <Chips label="Status laporan" value={status} onChange={setStatus} options={STATUS_FILTERS} className={byType ? "mb-1" : "mb-5"} />
      {byType ? <Chips label="Jenis laporan" value={type} onChange={setType} options={TYPES} className="mb-5" /> : null}
      <ReportFeed reports={list} from={here} showStatus={status === "all"} onModerate={decide} emptyTitle={status === "pending" ? "Semua laporan sudah diperiksa" : "Tidak ada laporan"} emptyText={status === "pending" ? "Laporan baru dari warga akan masuk ke sini." : "Coba ganti status atau jenis laporannya."} />
    </Card>
  );
}
