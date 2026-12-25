"use client";

import { useState } from "react";
import { Pencil, ShieldCheck, ThumbsDown, ThumbsUp, Trash2 } from "lucide-react";
import Button from "@/components/ui/Button";
import Dialog from "@/components/ui/Dialog";
import EmptyState from "@/components/ui/EmptyState";
import Pager, { pageOf } from "@/components/ui/Pager";
import ModerationDialog, { type Moderation } from "@/components/reports/ModerationDialog";
import ReportCard from "@/components/reports/ReportCard";
import ReportForm, { type ReportDraft } from "@/components/reports/ReportForm";
import ReportPhoto from "@/components/reports/ReportPhoto";
import { useConfirm } from "@/hooks/useConfirm";
import { reportDistance, type Point } from "@/lib/geo";
import type { Report } from "@/lib/db";

type Props = {
  reports: Report[];
  emptyTitle: string;
  emptyText?: string;
  showStatus?: boolean;
  from?: Point | null;
  votes?: Record<number, "up" | "down">;
  onVote?: (id: number, vote: "up" | "down") => void;
  onModerate?: (id: number, moderation: Moderation) => Promise<void>;
  onEdit?: (id: number, draft: ReportDraft) => Promise<void>;
  onDelete?: (id: number) => Promise<void>;
};
const SIZE = 5;

/** Daftar laporan untuk semua peran: aksi yang tersedia ditentukan oleh handler yang diberikan. */
export default function ReportFeed({ reports, emptyTitle, emptyText, showStatus, from = null, votes = {}, onVote, onModerate, onEdit, onDelete }: Props) {
  const [wantedPage, setPage] = useState(1);
  const [photo, setPhoto] = useState<Report | null>(null);
  const [reviewing, setReviewing] = useState<Report | null>(null);
  const [editing, setEditing] = useState<Report | null>(null);
  const confirm = useConfirm();
  const page = Math.min(wantedPage, Math.max(1, Math.ceil(reports.length / SIZE)));

  if (!reports.length) return <EmptyState art="peta" title={emptyTitle}>{emptyText}</EmptyState>;

  const actionsFor = (report: Report) => {
    const pending = report.status === "pending";
    if (onModerate && pending) return <Button onClick={() => setReviewing(report)} icon={<ShieldCheck size={18} />}>Periksa</Button>;
    if (pending && (onEdit || onDelete)) {
      return (
        <div className="flex gap-2">
          {onEdit ? <Button variant="soft" onClick={() => setEditing(report)} icon={<Pencil size={16} />}>Edit</Button> : null}
          {onDelete ? <Button variant="danger-soft" size="icon" aria-label={`Hapus laporan ${report.location}`} icon={<Trash2 size={17} />} onClick={() => confirm.ask({ title: "Hapus laporan ini?", message: `Laporan di ${report.location} akan dihapus permanen dari akun kamu.`, action: "Hapus laporan", tone: "danger", run: () => onDelete(report.id) })} /> : null}
        </div>
      );
    }
    if (!onVote) return report.upvotes || report.downvotes ? <span className="text-xs text-ink-2 tabular-nums">{report.upvotes} setuju, {report.downvotes} tidak sesuai</span> : null;
    const voted = votes[report.id];
    return (
      <div className="flex gap-2" role="group" aria-label="Apakah laporan ini sesuai?">
        <Button variant={voted === "up" ? "success" : "outline"} disabled={Boolean(voted)} onClick={() => onVote(report.id, "up")} icon={<ThumbsUp size={16} />} aria-label={`Sesuai, ${report.upvotes} suara`} className="px-4 tabular-nums">{report.upvotes}</Button>
        <Button variant={voted === "down" ? "danger" : "outline"} disabled={Boolean(voted)} onClick={() => onVote(report.id, "down")} icon={<ThumbsDown size={16} />} aria-label={`Tidak sesuai, ${report.downvotes} suara`} className="px-4 tabular-nums">{report.downvotes}</Button>
      </div>
    );
  };

  return (
    <>
      <div className="@container divide-y divide-line">
        {pageOf(reports, page, SIZE).map((report) => <ReportCard key={report.id} report={report} showStatus={showStatus} distance={reportDistance(report, from)} onOpenPhoto={() => setPhoto(report)} actions={actionsFor(report)} />)}
      </div>
      <Pager page={page} total={reports.length} size={SIZE} onChange={setPage} />

      <Dialog open={Boolean(photo)} onClose={() => setPhoto(null)} title={photo?.location || ""}>
        {photo ? <ReportPhoto report={photo} className="aspect-4/3 w-full rounded-tile" /> : null}
      </Dialog>
      <ModerationDialog report={reviewing} onClose={() => setReviewing(null)} onDecide={async (moderation) => { if (reviewing) await onModerate?.(reviewing.id, moderation); setReviewing(null); }} />
      <Dialog open={Boolean(editing)} onClose={() => setEditing(null)} title="Edit laporan">
        {editing && onEdit ? (
          <ReportForm
            submitLabel="Simpan perubahan"
            initial={{ type: editing.type, severity: editing.severity, location: editing.location, district: editing.district || "", description: editing.description, latitude: editing.latitude, longitude: editing.longitude, photoUrl: editing.photo_url }}
            onSubmit={async (draft) => { await onEdit(editing.id, draft); setEditing(null); }}
          />
        ) : null}
      </Dialog>
      {confirm.view}
    </>
  );
}
