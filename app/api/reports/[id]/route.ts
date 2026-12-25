import { NextRequest, NextResponse } from "next/server";
import { deleteOwnReport, updateOwnReport, type ReportSeverity, type ReportType } from "@/lib/db";
import { getCurrentUser } from "@/lib/server-auth";

export const runtime = "nodejs";

const REPORT_TYPES: ReportType[] = ["macet", "banjir", "tutup", "longsor", "kecelakaan"];
const SEVERITIES: ReportSeverity[] = ["baik", "sedang", "buruk"];

function cleanDataUrl(value: unknown): string | null | undefined {
  if (value === null) return null;
  if (value === undefined) return undefined;
  if (typeof value !== "string") return undefined;
  if (!value.startsWith("data:image/")) return undefined;
  if (value.length > 850_000) return undefined;
  return value;
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await getCurrentUser(request);
    if (!user) return NextResponse.json({ error: "Masuk diperlukan untuk mengedit laporan." }, { status: 401 });

    const { id } = await params;
    const body = await request.json();
    const type = body.type as ReportType | undefined;
    const severity = body.severity as ReportSeverity | undefined;

    if (type && !REPORT_TYPES.includes(type)) {
      return NextResponse.json({ error: "Jenis laporan tidak valid." }, { status: 400 });
    }
    if (severity && !SEVERITIES.includes(severity)) {
      return NextResponse.json({ error: "Tingkat laporan tidak valid." }, { status: 400 });
    }
    const report = await updateOwnReport(user, Number(id), {
      type,
      severity,
      location: typeof body.location === "string" ? body.location : undefined,
      district: typeof body.district === "string" ? body.district : undefined,
      description: typeof body.description === "string" ? body.description : undefined,
      latitude: typeof body.latitude === "number" ? body.latitude : undefined,
      longitude: typeof body.longitude === "number" ? body.longitude : undefined,
      photoUrl: cleanDataUrl(body.photoUrl),
    });

    if (!report) return NextResponse.json({ error: "Laporan tidak ditemukan." }, { status: 404 });
    return NextResponse.json({ success: true, data: report, message: "Laporan berhasil diperbarui." });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Gagal mengedit laporan.";
    if (message === "FORBIDDEN") return NextResponse.json({ error: "Kamu hanya bisa mengedit laporan milik sendiri." }, { status: 403 });
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await getCurrentUser(request);
    if (!user) return NextResponse.json({ error: "Masuk diperlukan untuk menghapus laporan." }, { status: 401 });
    const { id } = await params;
    const deleted = await deleteOwnReport(user, Number(id));
    if (!deleted) return NextResponse.json({ error: "Laporan tidak ditemukan." }, { status: 404 });
    return NextResponse.json({ success: true, message: "Laporan berhasil dihapus." });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Gagal menghapus laporan.";
    if (message === "FORBIDDEN") return NextResponse.json({ error: "Kamu hanya bisa menghapus laporan milik sendiri." }, { status: 403 });
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
