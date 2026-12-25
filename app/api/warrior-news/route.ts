import { NextRequest, NextResponse } from "next/server";
import { addWarriorNews, listWarriorNews } from "@/lib/db";
import { requireRole } from "@/lib/server-auth";
import { findCity } from "@/lib/weather";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const city = searchParams.get("city") || undefined;
  try {
    const news = await listWarriorNews(city);
    return NextResponse.json({ success: true, data: news });
  } catch {
    return NextResponse.json({ error: "Gagal mengambil berita Road Warrior." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireRole(request, ["warrior"]);
    const body = await request.json();
    // City must match warrior's domisili
    const city = (user.city || "").trim();
    if (!city) return NextResponse.json({ error: "Kota domisili belum diatur pada akun Anda." }, { status: 400 });
    if (!findCity(city)) return NextResponse.json({ error: "Kota domisili tidak tersedia." }, { status: 400 });
    const title = String(body.title || "").trim();
    const content = String(body.body || "").trim();
    if (title.length < 4) return NextResponse.json({ error: "Judul berita minimal 4 karakter." }, { status: 400 });
    if (content.length < 12) return NextResponse.json({ error: "Isi berita minimal 12 karakter." }, { status: 400 });
    const item = await addWarriorNews(user.id, city, title, content);
    return NextResponse.json({ success: true, data: item, message: "Berita Road Warrior berhasil dipublikasikan." }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Masuk sebagai Road Warrior diperlukan." }, { status: 403 });
  }
}
