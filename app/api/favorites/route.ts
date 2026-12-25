import { NextRequest, NextResponse } from "next/server";
import { getFavorites, addFavorite, removeFavorite } from "@/lib/db";
import { requireUser } from "@/lib/server-auth";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  try {
    const user = await requireUser(request);
    const favorites = await getFavorites(user.id);
    return NextResponse.json({ success: true, data: favorites });
  } catch {
    return NextResponse.json({ error: "Masuk diperlukan untuk melihat favorit akun." }, { status: 401 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireUser(request);
    const body = await request.json();
    const { city, province } = body;

    if (!city || !province) {
      return NextResponse.json({ error: "Data tidak lengkap" }, { status: 400 });
    }

    const result = await addFavorite(city, province, user.id);
    if (!result) {
      return NextResponse.json({ error: "Kota sudah ada di favorit" }, { status: 409 });
    }

    return NextResponse.json({ success: true, data: result }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Masuk diperlukan untuk menyimpan favorit." }, { status: 401 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const user = await requireUser(request);
    const { searchParams } = new URL(request.url);
    const city = searchParams.get("city");
    if (!city) return NextResponse.json({ error: "Kota tidak valid" }, { status: 400 });

    const success = await removeFavorite(city, user.id);
    if (!success) return NextResponse.json({ error: "Kota tidak ditemukan di favorit" }, { status: 404 });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Masuk diperlukan untuk menghapus favorit." }, { status: 401 });
  }
}
