import { NextRequest, NextResponse } from "next/server";
import { registerUser } from "@/lib/db";
import { USERNAME_PATTERN } from "@/lib/accounts";
import { findCity } from "@/lib/weather";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    const username = String(body.username || "").trim().toLowerCase();
    const avatar = Number(body.avatar);
    const email = String(body.email || "").trim();
    const password = String(body.password || "");
    const city = String(body.city || "").trim();

    if (name.length < 2) return NextResponse.json({ error: "Nama minimal 2 karakter." }, { status: 400 });
    if (!USERNAME_PATTERN.test(username)) return NextResponse.json({ error: "Username 3 sampai 20 karakter: huruf kecil, angka, titik, atau garis bawah." }, { status: 400 });
    if (!email.includes("@")) return NextResponse.json({ error: "Email tidak valid." }, { status: 400 });
    if (password.length < 6) return NextResponse.json({ error: "Password minimal 6 karakter." }, { status: 400 });
    const matchedCity = findCity(city);
    if (!matchedCity) return NextResponse.json({ error: "Pilih kota domisili dari daftar yang tersedia." }, { status: 400 });

    const user = await registerUser(name, username, email, password, matchedCity.name, avatar >= 1 && avatar <= 6 ? Math.round(avatar) : 6);
    return NextResponse.json({
      success: true,
      data: user,
      message: "Pendaftaran berhasil. Akun perlu disetujui superadmin sebelum bisa login.",
    }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Gagal mendaftar." }, { status: 400 });
  }
}
