import { NextRequest, NextResponse } from "next/server";
import { applyWarrior, getUserProfileBundle, updateUserProfile } from "@/lib/db";
import { requireUser } from "@/lib/server-auth";
import { findCity } from "@/lib/weather";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const user = await requireUser(request);
    const bundle = await getUserProfileBundle(user.id);
    return NextResponse.json({ success: true, ...bundle });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error && error.message === "UNAUTHORIZED" ? "Masuk diperlukan." : "Gagal memuat profil." }, { status: 401 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const user = await requireUser(request);
    const body = await request.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim();
    const city = String(body.city || "").trim();
    const matchedCity = findCity(city);
    const avatar = Number(body.avatar);
    if (name.length < 2) return NextResponse.json({ error: "Nama minimal 2 karakter." }, { status: 400 });
    if (!email.includes("@")) return NextResponse.json({ error: "Email tidak valid." }, { status: 400 });
    if (!matchedCity) return NextResponse.json({ error: "Pilih kota dari daftar yang tersedia." }, { status: 400 });
    const updated = await updateUserProfile(user.id, name, email, matchedCity.name, avatar >= 1 && avatar <= 6 ? Math.round(avatar) : user.avatar);
    return NextResponse.json({ success: true, data: updated, message: "Data profil berhasil diperbarui." });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Gagal memperbarui profil." }, { status: 400 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireUser(request);
    if (user.role !== "traveler") return NextResponse.json({ error: "Hanya Traveler yang perlu mengajukan Road Warrior." }, { status: 400 });
    if (user.reputation < 30) return NextResponse.json({ error: "Reputasi minimal 30 poin diperlukan untuk mengajukan Road Warrior." }, { status: 400 });
    const body = await request.json();
    const reason = String(body.reason || "").trim();
    if (reason.length < 12) return NextResponse.json({ error: "Alasan minimal 12 karakter." }, { status: 400 });
    const application = await applyWarrior(user.id, reason);
    return NextResponse.json({ success: true, data: application, message: "Aplikasi Road Warrior masuk ke antrian superadmin." }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error && error.message === "UNAUTHORIZED" ? "Masuk diperlukan." : "Gagal mengirim aplikasi." }, { status: 401 });
  }
}
