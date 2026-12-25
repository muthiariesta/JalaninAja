import { NextRequest, NextResponse } from "next/server";
import { getReportById, updateReportStatus, userCanModerateCity, type ReportStatus } from "@/lib/db";
import { requireRole } from "@/lib/server-auth";

export const runtime = "nodejs";

const ALLOWED_STATUS: ReportStatus[] = ["verified", "rejected"];

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireRole(request, ["warrior", "superadmin"]);
    const { id } = await params;
    const reportId = Number(id);
    const body = await request.json();
    const rawStatus = String(body.status || "verified") as ReportStatus;
    const status = ALLOWED_STATUS.includes(rawStatus) ? rawStatus : "verified";
    const note = typeof body.note === "string" ? body.note : undefined;
    const existing = await getReportById(reportId);
    if (!existing) return NextResponse.json({ error: "Laporan tidak ditemukan." }, { status: 404 });
    if (existing.status !== "pending") {
      return NextResponse.json({ error: "Laporan ini sudah diproses dan tidak perlu diverifikasi ulang." }, { status: 400 });
    }
    const canModerate = await userCanModerateCity(user.id, existing.city || "");
    if (!canModerate) {
      return NextResponse.json({ error: "Road Warrior hanya bisa memproses laporan pada kota tugasnya." }, { status: 403 });
    }
    const report = await updateReportStatus(reportId, status, user.id, note, {
      location: typeof body.location === "string" ? body.location : undefined,
      district: typeof body.district === "string" ? body.district : undefined,
      latitude: typeof body.latitude === "number" ? body.latitude : undefined,
      longitude: typeof body.longitude === "number" ? body.longitude : undefined,
    });
    if (!report) return NextResponse.json({ error: "Laporan tidak ditemukan." }, { status: 404 });
    return NextResponse.json({ success: true, data: report });
  } catch (error) {
    const message = error instanceof Error && error.message === "FORBIDDEN" ? "Akses verifikasi hanya untuk Road Warrior atau Superadmin." : "Masuk sebagai Road Warrior atau Superadmin diperlukan.";
    return NextResponse.json({ error: message }, { status: 403 });
  }
}
