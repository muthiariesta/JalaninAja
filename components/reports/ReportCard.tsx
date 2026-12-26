"use client";

import type { ReactNode } from "react";
import { MapPin } from "@/components/ui/icons";
import Badge from "@/components/ui/Badge";
import StatusIcon from "@/components/ui/StatusIcon";
import ReportPhoto from "@/components/reports/ReportPhoto";
import type { Report } from "@/lib/db";
import { formatDateTime } from "@/lib/format";
import { REPORT_TYPES, SEVERITY, STATUS } from "@/lib/report-meta";

/** Tampilan laporan yang netral. Tombol aksinya dititipkan lewat `actions`. */
export default function ReportCard({ report, distance, showStatus, onOpenPhoto, actions }: { report: Report; distance?: number | null; showStatus?: boolean; onOpenPhoto: () => void; actions?: ReactNode }) {
  const place = [report.district, report.city].filter((part) => part && part.toLowerCase() !== report.location.toLowerCase()).join(", ");
  // Catatan bawaan sistem selalu sama, jadi hanya catatan yang ditulis orang yang ditampilkan.
  const hasNote = report.validation_note && !/^Validasi (Road Warrior|otomatis):/.test(report.validation_note);
  return (
    <article className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-x-4 gap-y-3 py-5 first:pt-0 last:pb-0 @xl:grid-cols-[8.5rem_minmax(0,1fr)] @xl:gap-x-5">
      <button type="button" onClick={onOpenPhoto} aria-label={`Perbesar gambar laporan ${report.location}`} className="self-start overflow-hidden rounded-[1.5rem] rounded-br-[2.5rem] @xl:row-span-2">
        <ReportPhoto report={report} className="aspect-square w-full" />
      </button>
      <div className="min-w-0">
        <div className="flex flex-wrap gap-1.5">
          <Badge tone={SEVERITY[report.severity].tone}>{REPORT_TYPES[report.type].short} {SEVERITY[report.severity].label.toLowerCase()}</Badge>
          {showStatus ? <Badge tone={STATUS[report.status].tone} icon={<StatusIcon tone={STATUS[report.status].tone} />} className="pl-1.5">{STATUS[report.status].label}</Badge> : null}
          {report.auto_detected ? <Badge tone="blue">Dari data cuaca</Badge> : null}
        </div>
        <h3 className="mt-2 font-display text-lg leading-snug">{report.location}</h3>
        <p className="flex items-center gap-1 text-sm text-ink-2"><MapPin size={14} className="shrink-0" /><span className="truncate">{place || "Seluruh kota"}{typeof distance === "number" ? `, ${distance.toFixed(1)} km dari kamu` : ""}</span></p>
      </div>
      <div className="col-span-2 min-w-0 @xl:col-span-1 @xl:col-start-2">
        <p className="text-[0.9375rem] leading-relaxed">{report.description}</p>
        {hasNote ? <p className="mt-3 rounded-control bg-canvas px-3.5 py-2.5 text-sm text-ink-2"><b className="text-ink">{report.moderator_name || "Pemeriksa"}:</b> {report.validation_note}</p> : null}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
          <p className="text-xs text-ink-2">{formatDateTime(report.reported_at)}{report.reporter_name ? `, oleh ${report.reporter_name}` : ""}</p>
          {actions}
        </div>
      </div>
    </article>
  );
}
