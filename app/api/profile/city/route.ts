import { NextRequest, NextResponse } from "next/server";
import { updateUserCity } from "@/lib/db";
import { requireUser } from "@/lib/server-auth";
import { findCity } from "@/lib/weather";

export const runtime = "nodejs";

export async function PATCH(request: NextRequest) {
  try {
    const user = await requireUser(request);
    const body = await request.json();
    const city = String(body.city || "").trim();
    const matched = findCity(city);
    if (!matched) return NextResponse.json({ error: "Kota tidak tersedia. Pilih dari daftar kota." }, { status: 400 });
    const result = await updateUserCity(user.id, matched.name);
    if (!result.success) return NextResponse.json({ error: result.error }, { status: 400 });
    return NextResponse.json({ success: true, message: "Kota domisili berhasil diperbarui." });
  } catch {
    return NextResponse.json({ error: "Masuk diperlukan." }, { status: 401 });
  }
}
