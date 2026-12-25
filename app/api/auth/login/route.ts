import { NextRequest, NextResponse } from "next/server";
import { loginUser } from "@/lib/db";
import { checkLoginRateLimit, recordFailedLogin, resetLoginAttempts } from "@/lib/rate-limit";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  let email = "";
  try {
    const body = await request.json();
    email = String(body.email || "").trim();
    const password = String(body.password || "");

    const { allowed, remainingMs } = checkLoginRateLimit(email);
    if (!allowed) {
      const hours = Math.ceil((remainingMs || 0) / 3600000);
      return NextResponse.json(
        { error: `Terlalu banyak percobaan masuk. Coba lagi dalam ${hours} jam.` },
        { status: 429 }
      );
    }

    const result = await loginUser(email, password);
    resetLoginAttempts(email);

    const response = NextResponse.json({ success: true, ...result });
    response.cookies.set("jalaninaja_token", result.token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 14 * 24 * 60 * 60,
      secure: process.env.NODE_ENV === "production",
    });
    return response;
  } catch (error) {
    if (error instanceof Error && error.name.startsWith("Libsql")) {
      console.error("Login gagal karena database:", error);
      return NextResponse.json({ error: "Server sedang bermasalah. Coba lagi sebentar lagi." }, { status: 500 });
    }
    if (email) recordFailedLogin(email);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Gagal masuk." },
      { status: 401 }
    );
  }
}
