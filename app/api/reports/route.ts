import { NextRequest, NextResponse } from "next/server";
import { addReport, getReports, type ReportSeverity, type ReportStatus, type ReportType } from "@/lib/db";
import { getCurrentUser } from "@/lib/server-auth";
import { findCity } from "@/lib/weather";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const REPORT_TYPES: ReportType[] = ["macet", "banjir", "tutup", "longsor", "kecelakaan"];
const SEVERITIES: ReportSeverity[] = ["baik", "sedang", "buruk"];
const STATUSES: Array<ReportStatus | "all"> = ["pending", "verified", "rejected", "resolved", "all"];

function cleanDataUrl(value: unknown, allow: boolean): string | null {
  if (!allow || typeof value !== "string") return null;
  if (!value.startsWith("data:image/")) return null;
  if (value.startsWith("data:image/svg")) return null; // block SVG for XSS safety
  if (value.length > 850_000) return null;
  return value;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const city = searchParams.get("city") || undefined;
  const district = searchParams.get("district") || undefined;
  const status = (searchParams.get("status") || undefined) as ReportStatus | "all" | undefined;
  const type = searchParams.get("type") as ReportType | "all" | null;
  const includeAll = searchParams.get("includeAll") === "true";

  try {
    const user = await getCurrentUser(request);
    if (!user) {
      return NextResponse.json({ error: "Masuk diperlukan untuk melihat laporan." }, { status: 401 });
    }

    const safeStatus = status && STATUSES.includes(status) ? status : undefined;
    const privileged = user.role === "superadmin" || user.role === "warrior";
    const effectiveStatus = safeStatus || (privileged ? undefined : "verified");
    const daysParam = Number(searchParams.get("days") || 14);
    const recentDays = !privileged && effectiveStatus !== "all" && !includeAll
      ? Math.max(1, Math.min(90, Number.isFinite(daysParam) ? daysParam : 14))
      : undefined;
    const reports = await getReports(city, effectiveStatus === "all", type || undefined, effectiveStatus, district, recentDays);
    return NextResponse.json({ success: true, data: reports });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Gagal mengambil laporan" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser(request);
    if (!user) return NextResponse.json({ error: "Masuk diperlukan untuk mengirim laporan." }, { status: 401 });
    if (user.role === "superadmin") return NextResponse.json({ error: "Superadmin fokus pada pemantauan dan moderasi, bukan mengirim laporan." }, { status: 403 });

    const body = await request.json();
    const { city, type, location, district, description, severity, latitude, longitude } = body as {
      city?: string;
      type?: ReportType;
      location?: string;
      district?: string;
      description?: string;
      severity?: ReportSeverity;
      latitude?: number | null;
      longitude?: number | null;
      photoUrl?: string | null;
    };

    if (!city || !type || !severity || !location?.trim() || !district?.trim()) {
      return NextResponse.json({ error: "Titik kejadian, nama daerah, jenis laporan, dan tingkat laporan wajib diisi." }, { status: 400 });
    }
    const cleanedPhoto = cleanDataUrl(body.photoUrl, user.role === "warrior" || user.role === "traveler");
    if (!cleanedPhoto) {
      return NextResponse.json({ error: "Foto kondisi wajib dilampirkan dan harus berupa gambar." }, { status: 400 });
    }
    if (!findCity(city)) return NextResponse.json({ error: "Kota tidak tersedia. Pilih kota dari daftar pencarian." }, { status: 400 });
    // Traveler and Warrior can only report in their own domisili city
    if (user.role !== "superadmin") {
      const userCity = (user.city || "").toLowerCase();
      if (!userCity || userCity !== city.toLowerCase()) {
        return NextResponse.json({ error: "Anda hanya dapat mengirim laporan untuk kota domisili Anda." }, { status: 403 });
      }
    }
    if (!REPORT_TYPES.includes(type)) return NextResponse.json({ error: "Jenis laporan tidak valid" }, { status: 400 });
    if (!SEVERITIES.includes(severity)) return NextResponse.json({ error: "Tingkat laporan tidak valid" }, { status: 400 });

    const report = await addReport({
      city,
      type,
      location: location.trim(),
      district: district.trim(),
      description: description?.trim() || "Tidak ada deskripsi tambahan.",
      severity,
      latitude: typeof latitude === "number" ? latitude : null,
      longitude: typeof longitude === "number" ? longitude : null,
      photoUrl: cleanedPhoto,
      userId: user.id,
      userRole: user.role,
    });

    const trusted = user.role === "warrior";
    return NextResponse.json({
      success: true,
      data: report,
      message: trusted
        ? "Laporan berhasil dikirim dan langsung terverifikasi karena akun Anda berstatus Road Warrior."
        : "Laporan berhasil dikirim. Statusnya menunggu validasi Road Warrior atau Superadmin.",
    }, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Gagal menambah laporan" }, { status: 500 });
  }
}
