import { NextRequest, NextResponse } from "next/server";
import { deleteWarriorNews, updateWarriorNews } from "@/lib/db";
import { requireRole } from "@/lib/server-auth";
import { findCity } from "@/lib/weather";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, context: Context) {
  try {
    const user = await requireRole(request, ["warrior", "superadmin"]);
    const { id } = await context.params;
    const body = await request.json();
    const city = String(body.city || "").trim();
    const title = String(body.title || "").trim();
    const content = String(body.body || "").trim();
    if (!findCity(city)) return NextResponse.json({ error: "Kota tidak tersedia." }, { status: 400 });
    if (title.length < 4) return NextResponse.json({ error: "Judul berita minimal 4 karakter." }, { status: 400 });
    if (content.length < 12) return NextResponse.json({ error: "Isi berita minimal 12 karakter." }, { status: 400 });
    const item = await updateWarriorNews(user, Number(id), city, title, content);
    if (!item) return NextResponse.json({ error: "Berita tidak ditemukan." }, { status: 404 });
    return NextResponse.json({ success: true, data: item, message: "Berita berhasil diperbarui." });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error && error.message === "FORBIDDEN" ? "Berita hanya bisa diedit oleh pembuat atau Superadmin." : "Masuk sebagai Road Warrior diperlukan." }, { status: 403 });
  }
}

export async function DELETE(request: NextRequest, context: Context) {
  try {
    const user = await requireRole(request, ["warrior", "superadmin"]);
    const { id } = await context.params;
    const ok = await deleteWarriorNews(user, Number(id));
    if (!ok) return NextResponse.json({ error: "Berita tidak ditemukan." }, { status: 404 });
    return NextResponse.json({ success: true, message: "Berita berhasil dihapus." });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error && error.message === "FORBIDDEN" ? "Berita hanya bisa dihapus oleh pembuat atau Superadmin." : "Masuk sebagai Road Warrior diperlukan." }, { status: 403 });
  }
}
