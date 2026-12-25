"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import type { Report, ReportSeverity, ReportStatus, ReportType } from "@/lib/db";
import {
  AlertTriangle,
  Camera,
  Car,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Construction,
  Droplets,
  Edit3,
  MessageSquareText,
  Save,
  Satellite,
  Trash2,
  X,
  XCircle,
  AlertCircle,
} from "lucide-react";

export type ReportEditPayload = {
  type: ReportType;
  location: string;
  district: string;
  description: string;
  severity: ReportSeverity;
  photoUrl?: string | null;
};

interface ReportsListProps {
  reports: Report[];
  city: string;
  onVote?: (id: number, vote: "up" | "down") => void;
  onModerate?: (id: number, status: Extract<ReportStatus, "verified" | "rejected">, note?: string, patch?: { location?: string; district?: string; latitude?: number | null; longitude?: number | null }) => void;
  onEditReport?: (id: number, payload: ReportEditPayload) => void | Promise<void>;
  onDeleteReport?: (id: number) => void | Promise<void>;
  canManageReport?: (report: Report) => boolean;
  votedReports?: Record<number, "up" | "down">;
  canModerate?: boolean;
  pageSize?: number;
}

const TYPE_CONFIG = {
  macet: { label: "Kemacetan", icon: <Car size={14} />, color: "text-orange-300", bg: "bg-orange-500/10", border: "border-orange-400/25" },
  banjir: { label: "Banjir / Genangan", icon: <Droplets size={14} />, color: "text-blue-300", bg: "bg-blue-500/10", border: "border-blue-400/25" },
  tutup: { label: "Jalan Ditutup", icon: <Construction size={14} />, color: "text-rose-300", bg: "bg-rose-500/10", border: "border-rose-400/25" },
  longsor: { label: "Longsor", icon: <AlertTriangle size={14} />, color: "text-yellow-300", bg: "bg-yellow-500/10", border: "border-yellow-400/25" },
  kecelakaan: { label: "Kecelakaan", icon: <AlertCircle size={14} />, color: "text-emerald-300", bg: "bg-emerald-500/10", border: "border-emerald-400/25" },
};

const SEVERITY_CONFIG = {
  baik: { label: "Baik", color: "text-emerald-300", bg: "bg-emerald-500/15" },
  sedang: { label: "Sedang", color: "text-yellow-300", bg: "bg-yellow-500/15" },
  buruk: { label: "Buruk", color: "text-red-300", bg: "bg-red-500/15" },
};

const STATUS_CONFIG = {
  pending: { label: "Menunggu", color: "text-yellow-200", bg: "bg-yellow-500/10", border: "border-yellow-500/20" },
  verified: { label: "Terverifikasi", color: "text-emerald-200", bg: "bg-emerald-500/10", border: "border-emerald-500/20" },
  rejected: { label: "Ditolak", color: "text-red-200", bg: "bg-red-500/10", border: "border-red-500/20" },
  resolved: { label: "Selesai", color: "text-slate-200", bg: "bg-slate-500/15", border: "border-slate-400/20" },
};

function reportTime(dateStr: string): string {
  return new Date(dateStr).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", hour12: false }).replace(":", ".");
}

function shortDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("id-ID", { weekday: "short", day: "2-digit", month: "short" });
}

function fullDateTime(dateStr: string): string {
  return new Date(dateStr).toLocaleString("id-ID", { weekday: "long", day: "2-digit", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false });
}

function descriptionPreview(text: string, expanded: boolean) {
  if (expanded || text.length <= 155) return text;
  return `${text.slice(0, 155).trim()}...`;
}

function MapPinIcon() {
  return <span className="inline-flex h-3 w-3 rounded-full border border-blue-200/60" aria-hidden="true" />;
}

const ReportLocationPicker = dynamic(() => import("@/components/ReportLocationPicker"), { ssr: false });

function readImage(file: File, callback: (dataUrl: string) => void) {
  const reader = new FileReader();
  reader.onload = () => callback(String(reader.result || ""));
  reader.readAsDataURL(file);
}

export default function ReportsList({
  reports,
  city,
  onVote,
  onModerate,
  onEditReport,
  onDeleteReport,
  canManageReport,
  votedReports = {},
  canModerate = false,
  pageSize = 5,
}: ReportsListProps) {
  const [page, setPage] = useState(1);
  const [expanded, setExpanded] = useState<Record<number, boolean>>({});
  const [moderationNotes, setModerationNotes] = useState<Record<number, string>>({});
  const [moderationDetails, setModerationDetails] = useState<Record<number, { location: string; district: string; latitude: number | null; longitude: number | null }>>({});
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<ReportEditPayload | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<null | { title: string; message: string; confirmLabel: string; tone?: "red" | "green"; run: () => void | Promise<void> }>(null);

  useEffect(() => {
    setPage(1);
    setExpanded({});
    setEditingId(null);
    setEditForm(null);
    setConfirmDeleteId(null);
    setPhotoPreview(null);
    setConfirmAction(null);
    setModerationDetails({});
  }, [reports]);

  const totalPages = Math.max(1, Math.ceil(reports.length / pageSize));
  const visibleReports = useMemo(() => reports.slice((page - 1) * pageSize, page * pageSize), [reports, page, pageSize]);

  const startEdit = (report: Report) => {
    setEditingId(report.id);
    setEditForm({
      type: report.type,
      location: report.location,
      district: report.district || "",
      description: report.description,
      severity: report.severity,
      photoUrl: report.photo_url,
    });
  };

  const saveEdit = async (id: number) => {
    if (!editForm || !onEditReport) return;
    await onEditReport(id, editForm);
    setEditingId(null);
    setEditForm(null);
  };

  const deleteReport = async (id: number) => {
    if (!onDeleteReport) return;
    await onDeleteReport(id);
    setConfirmDeleteId(null);
  };

  const askConfirm = (action: NonNullable<typeof confirmAction>) => setConfirmAction(action);

  if (reports.length === 0) {
    return (
      <div className="rounded-2xl bg-white/5 border border-white/10 p-8 text-center backdrop-blur-sm">
        <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto mb-3">
          <AlertCircle size={20} className="text-emerald-300" />
        </div>
        <p className="text-white font-medium mb-1">Belum ada laporan</p>
        <p className="text-slate-300 text-sm">Belum ada laporan komunitas di {city}.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {visibleReports.map((report) => {
        const typeConf = TYPE_CONFIG[report.type];
        const sevConf = SEVERITY_CONFIG[report.severity];
        const statusConf = STATUS_CONFIG[report.status];
        const alreadyVoted = votedReports[report.id];
        const isExpanded = Boolean(expanded[report.id]);
        const isLong = report.description.length > 155;
        const canManageThisReport = Boolean(canManageReport?.(report));
        const isEditing = editingId === report.id && editForm;
        const noteValue = moderationNotes[report.id] || "";
        const detailValue = moderationDetails[report.id] || { location: report.location || "", district: report.district || "", latitude: report.latitude ?? null, longitude: report.longitude ?? null };

        return (
          <div
            key={report.id}
            className={`rounded-2xl bg-gradient-to-br from-white/[0.08] to-white/[0.03] border ${typeConf.border} p-4 hover:from-white/[0.12] hover:to-white/[0.05] hover:-translate-y-0.5 transition-all duration-300 backdrop-blur-sm`}
          >
            <div className="flex items-start justify-between gap-3 mb-2">
              <div className="flex flex-wrap items-center gap-2">
                <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full ${typeConf.bg} ${typeConf.color} text-xs font-medium`}>
                  {typeConf.icon}
                  {typeConf.label}
                </div>
                <div className={`px-2 py-0.5 rounded-full ${sevConf.bg} ${sevConf.color} text-xs font-medium`}>
                  {sevConf.label}
                </div>
                {report.auto_detected ? (
                  <div className="flex items-center gap-1 rounded-full bg-cyan-500/10 border border-cyan-400/20 px-2.5 py-1 text-xs font-medium text-cyan-200">
                    <Satellite size={12} /> 📡 Terdeteksi Otomatis
                  </div>
                ) : null}
              </div>
              <span className="text-slate-400 text-xs whitespace-nowrap" title={fullDateTime(report.reported_at)}>
                {shortDate(report.reported_at)} · {reportTime(report.reported_at)}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 mb-3">
              <div className={`inline-flex px-2.5 py-1 rounded-full border ${statusConf.bg} ${statusConf.border} ${statusConf.color} text-xs font-medium`}>
                {statusConf.label}
              </div>
              {report.reporter_name ? (
                <span className="text-xs text-blue-100/60">
                  oleh {report.reporter_name}{report.reporter_role === "warrior" ? " · Road Warrior" : report.reporter_role === "superadmin" ? " · Superadmin" : ""}
                </span>
              ) : null}
            </div>

            {isEditing ? (
              <div className="mb-4 space-y-3 rounded-2xl border border-blue-300/20 bg-blue-500/10 p-3">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <select value={editForm.type} onChange={(event) => setEditForm({ ...editForm, type: event.target.value as ReportType })} className="rounded-xl border border-white/10 bg-indigo-950/80 px-3 py-2 text-sm text-blue-50 outline-none">
                    <option value="macet">Kemacetan</option>
                    <option value="banjir">Banjir / Genangan</option>
                    <option value="tutup">Jalan Ditutup</option>
                    <option value="longsor">Longsor</option>
                    <option value="kecelakaan">Kecelakaan</option>
                  </select>
                  <select value={editForm.severity} onChange={(event) => setEditForm({ ...editForm, severity: event.target.value as ReportSeverity })} className="rounded-xl border border-white/10 bg-indigo-950/80 px-3 py-2 text-sm text-blue-50 outline-none">
                    <option value="baik">Tingkat: Baik</option>
                    <option value="sedang">Tingkat: Sedang</option>
                    <option value="buruk">Tingkat: Buruk</option>
                  </select>
                  <input value={editForm.location} onChange={(event) => setEditForm({ ...editForm, location: event.target.value })} placeholder="titik kejadian" className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-blue-50 outline-none" />
                  <input value={editForm.district} onChange={(event) => setEditForm({ ...editForm, district: event.target.value })} placeholder="nama daerah" className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-blue-50 outline-none" />
                </div>
                <textarea value={editForm.description} onChange={(event) => setEditForm({ ...editForm, description: event.target.value })} rows={3} placeholder="Deskripsi kondisi jalan" className="w-full resize-none rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-blue-50 outline-none" />
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-blue-100 hover:bg-white/10">
                  <Camera size={13} /> Ganti foto
                  <input type="file" accept="image/*" className="hidden" onChange={(event) => event.target.files?.[0] && readImage(event.target.files[0], (dataUrl) => setEditForm({ ...editForm, photoUrl: dataUrl }))} />
                </label>
                {editForm.photoUrl ? <img src={editForm.photoUrl} alt="Preview laporan" className="h-28 w-full rounded-2xl border border-white/10 object-cover" /> : null}
                <div className="flex flex-wrap gap-2">
                  <button onClick={() => saveEdit(report.id)} disabled={!editForm.location.trim() || !editForm.district.trim() || !editForm.photoUrl} className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50"><Save size={13} /> Simpan</button>
                  <button onClick={() => { setEditingId(null); setEditForm(null); }} className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-blue-100 hover:bg-white/10"><X size={13} /> Batal</button>
                </div>
              </div>
            ) : (
              <>
                {report.photo_url ? (
                  <button type="button" onClick={() => setPhotoPreview(report.photo_url || null)} className="mb-3 block w-full overflow-hidden rounded-2xl border border-white/10 bg-slate-950/40 text-left md:hidden">
                    <img src={report.photo_url} alt="Foto laporan" className="h-24 w-full object-cover transition duration-300 hover:scale-[1.02]" />
                  </button>
                ) : null}

                <div className={`grid gap-3 ${report.photo_url ? "md:grid-cols-[140px_1fr]" : ""} md:items-center`}>
                  {report.photo_url ? (
                    <button type="button" onClick={() => setPhotoPreview(report.photo_url || null)} className="hidden overflow-hidden rounded-2xl border border-white/10 bg-slate-950/40 text-left md:block">
                      <img src={report.photo_url} alt="Foto laporan" className="h-24 w-full object-cover transition duration-300 hover:scale-[1.03]" />
                    </button>
                  ) : null}
                  <div className="rounded-2xl border border-white/10 bg-slate-950/35 p-3 md:flex md:min-h-24 md:flex-col md:justify-center">
                    <p className="mb-1 text-xs font-medium text-slate-300">
                      {report.location}{report.district && report.district.toLowerCase() !== report.location.toLowerCase() ? ` · ${report.district}` : ""} · {report.city}
                    </p>
                    <p className="text-sm leading-relaxed text-slate-200">{descriptionPreview(report.description, isExpanded)}</p>
                    {isLong ? (
                      <button
                        onClick={() => setExpanded((current) => ({ ...current, [report.id]: !isExpanded }))}
                        className="mt-2 self-start text-xs font-medium text-blue-200 underline-offset-4 hover:text-white hover:underline"
                      >
                        {isExpanded ? "Tutup" : "Lihat selengkapnya"}
                      </button>
                    ) : null}
                  </div>
                </div>
              </>
            )}

            {report.validation_note ? (
              <div className="mt-3 rounded-2xl border border-cyan-400/20 bg-cyan-500/10 p-3 text-xs text-cyan-100">
                <div className="mb-1 flex items-center gap-1.5 font-semibold"><MessageSquareText size={13} /> Catatan validasi</div>
                <p className="leading-relaxed">{report.validation_note}</p>
                {report.moderator_name ? <p className="mt-1 text-cyan-100/60">oleh {report.moderator_name}{report.moderated_at ? ` · ${fullDateTime(report.moderated_at)}` : ""}</p> : null}
              </div>
            ) : null}

            {canModerate && onModerate && report.status === "pending" ? (
              <div className="mt-3 space-y-3 rounded-2xl border border-white/10 bg-white/5 p-3">
                <div>
                  <label className="mb-2 flex items-center gap-2 text-xs font-semibold text-blue-100"><MapPinIcon /> Lengkapi lokasi sebelum validasi</label>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <input
                      value={detailValue.location}
                      onChange={(event) => setModerationDetails((current) => ({ ...current, [report.id]: { ...detailValue, location: event.target.value } }))}
                      placeholder="titik kejadian yang benar"
                      className="rounded-xl border border-white/10 bg-slate-950/35 px-3 py-2 text-xs text-blue-50 outline-none placeholder:text-blue-100/35 focus:border-blue-400/40"
                    />
                    <input
                      value={detailValue.district}
                      onChange={(event) => setModerationDetails((current) => ({ ...current, [report.id]: { ...detailValue, district: event.target.value } }))}
                      placeholder="nama daerah yang benar"
                      className="rounded-xl border border-white/10 bg-slate-950/35 px-3 py-2 text-xs text-blue-50 outline-none placeholder:text-blue-100/35 focus:border-blue-400/40"
                    />
                  </div>
                  <p className="mt-1 text-[11px] text-blue-100/45">Jika laporan dibuat dengan GPS, titiknya sudah dianggap lengkap. Jika laporan dibuat manual, Road Warrior dapat memilih titik kejadian pada peta sebelum validasi.</p>
                  <div className="mt-3">
                    <ReportLocationPicker
                      city={report.city || city}
                      latitude={detailValue.latitude}
                      longitude={detailValue.longitude}
                      onPick={(lat, lon) => setModerationDetails((current) => ({ ...current, [report.id]: { ...detailValue, latitude: lat, longitude: lon } }))}
                    />
                    {detailValue.latitude !== null && detailValue.longitude !== null ? <p className="mt-1 text-[11px] text-cyan-100/60">Titik dipilih: {detailValue.latitude.toFixed(5)}, {detailValue.longitude.toFixed(5)}</p> : null}
                  </div>
                </div>
                <div>
                  <label className="mb-2 flex items-center gap-2 text-xs font-semibold text-blue-100"><MessageSquareText size={13} /> Catatan validasi</label>
                  <textarea
                    value={noteValue}
                    onChange={(event) => setModerationNotes((current) => ({ ...current, [report.id]: event.target.value }))}
                    rows={2}
                    placeholder="Contoh alasan validasi"
                    className="w-full resize-none rounded-xl border border-white/10 bg-slate-950/35 px-3 py-2 text-xs text-blue-50 outline-none placeholder:text-blue-100/35 focus:border-blue-400/40"
                  />
                </div>
              </div>
            ) : null}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-4">
              <div className="flex items-center gap-3 text-slate-400 text-xs">
                <span>Setuju: {report.upvotes}</span>
                <span>Tidak valid: {report.downvotes}</span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {canManageThisReport && !isEditing ? (
                  <>
                    <button onClick={() => startEdit(report)} className="inline-flex items-center gap-1.5 rounded-lg bg-blue-500/10 px-3 py-1.5 text-xs text-blue-100 hover:bg-blue-500/20"><Edit3 size={13} /> Edit</button>
                    <button onClick={() => setConfirmDeleteId(report.id)} className="inline-flex items-center gap-1.5 rounded-lg bg-red-500/10 px-3 py-1.5 text-xs text-red-100 hover:bg-red-500/20"><Trash2 size={13} /> Hapus</button>
                  </>
                ) : null}

                {canModerate && onModerate && report.status === "pending" ? (
                  <>
                    <button
                      onClick={() => askConfirm({ title: "Verifikasi laporan?", message: "Laporan ini akan menjadi data terverifikasi dan tampil di peta publik.", confirmLabel: "Verifikasi", tone: "green", run: () => onModerate(report.id, "verified", noteValue, detailValue) })}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-200 text-xs hover:bg-emerald-500/20 transition-all"
                    >
                      <CheckCircle2 size={13} /> Verifikasi
                    </button>
                    <button
                      onClick={() => askConfirm({ title: "Tolak laporan?", message: "Laporan ini akan ditandai tidak valid dan tidak tampil di peta publik.", confirmLabel: "Tolak", tone: "red", run: () => onModerate(report.id, "rejected", noteValue, detailValue) })}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-200 text-xs hover:bg-red-500/20 transition-all"
                    >
                      <XCircle size={13} /> Tolak
                    </button>
                  </>
                ) : null}

                {onVote && report.status !== "rejected" && (
                  alreadyVoted ? (
                    <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-200 text-xs">
                      <Check size={13} />
                      {alreadyVoted === "up" ? "Sudah menyetujui" : "Sudah menandai tidak valid"}
                    </div>
                  ) : (
                    <>
                      <button
                        onClick={() => askConfirm({ title: "Setujui laporan?", message: "Suara kamu akan dicatat pada laporan ini.", confirmLabel: "Setujui", tone: "green", run: () => onVote(report.id, "up") })}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-200 text-xs hover:bg-emerald-500/20 transition-all"
                      >
                        <CheckCircle2 size={13} />
                        Setujui
                      </button>
                      <button
                        onClick={() => askConfirm({ title: "Tandai tidak valid?", message: "Laporan ini akan mendapat tanda tidak valid dari akun kamu.", confirmLabel: "Tidak valid", tone: "red", run: () => onVote(report.id, "down") })}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-200 text-xs hover:bg-red-500/20 transition-all"
                      >
                        <XCircle size={13} />
                        Tidak valid
                      </button>
                    </>
                  )
                )}
              </div>
            </div>
          </div>
        );
      })}

      {photoPreview ? (
        <div className="fixed inset-0 z-[130] flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm" onClick={() => setPhotoPreview(null)}>
          <div className="relative w-full max-w-3xl rounded-3xl border border-white/10 bg-slate-950 p-3 shadow-2xl" onClick={(event) => event.stopPropagation()}>
            <button onClick={() => setPhotoPreview(null)} className="absolute right-5 top-5 rounded-full bg-slate-950/80 p-2 text-white hover:bg-red-500/80"><X size={16} /></button>
            <img src={photoPreview} alt="Foto laporan" className="max-h-[78vh] w-full rounded-2xl object-contain" />
          </div>
        </div>
      ) : null}

      {confirmDeleteId !== null ? (
        <div className="fixed right-4 top-20 z-[100] w-[min(92vw,360px)] rounded-2xl border border-red-400/25 bg-slate-950 p-4 text-sm text-red-50 shadow-2xl shadow-red-950/40">
          <div className="mb-2 flex items-center justify-between gap-3">
            <p className="font-semibold text-white">Hapus laporan?</p>
            <button onClick={() => setConfirmDeleteId(null)} className="rounded-lg p-1 text-blue-100/60 hover:bg-white/10 hover:text-white"><X size={14} /></button>
          </div>
          <p className="mb-3 text-xs leading-relaxed text-red-100/70">Laporan yang masih menunggu akan dihapus dari riwayat akun kamu.</p>
          <div className="flex justify-end gap-2">
            <button onClick={() => setConfirmDeleteId(null)} className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-blue-100 hover:bg-white/10">Batal</button>
            <button onClick={() => deleteReport(confirmDeleteId)} className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-500">Hapus</button>
          </div>
        </div>
      ) : null}


      {confirmAction ? (
        <div className="fixed inset-0 z-[140] flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-3xl border border-white/10 bg-slate-950 p-5 shadow-2xl">
            <div className="mb-3 flex items-start justify-between gap-3">
              <div>
                <p className="font-semibold text-white">{confirmAction.title}</p>
                <p className="mt-1 text-sm leading-relaxed text-blue-100/65">{confirmAction.message}</p>
              </div>
              <button onClick={() => setConfirmAction(null)} className="rounded-lg p-1 text-blue-100/60 hover:bg-white/10 hover:text-white"><X size={14} /></button>
            </div>
            <div className="flex justify-end gap-2">
              <button onClick={() => setConfirmAction(null)} className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-blue-100 hover:bg-white/10">Batal</button>
              <button onClick={async () => { const run = confirmAction.run; setConfirmAction(null); await run(); }} className={`rounded-xl px-3 py-2 text-xs font-semibold text-white ${confirmAction.tone === "red" ? "bg-red-600 hover:bg-red-500" : "bg-emerald-600 hover:bg-emerald-500"}`}>{confirmAction.confirmLabel}</button>
            </div>
          </div>
        </div>
      ) : null}

      {totalPages > 1 ? (
        <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-blue-100/70">
          <span>Halaman {page} dari {totalPages} · {reports.length} laporan</span>
          <div className="flex items-center gap-2">
            <button
              disabled={page === 1}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-2.5 py-1.5 disabled:cursor-not-allowed disabled:opacity-40 hover:bg-white/10"
            >
              <ChevronLeft size={13} /> Sebelumnya
            </button>
            <button
              disabled={page === totalPages}
              onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-2.5 py-1.5 disabled:cursor-not-allowed disabled:opacity-40 hover:bg-white/10"
            >
              Berikutnya <ChevronRight size={13} />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
