import { NextRequest, NextResponse } from "next/server";
import { getBearerToken, getCurrentUser } from "@/lib/server-auth";
import { logoutToken } from "@/lib/db";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const user = await getCurrentUser(request);
  if (!user) return NextResponse.json({ user: null }, { status: 401 });
  return NextResponse.json({ success: true, user });
}

export async function DELETE(request: NextRequest) {
  const token = getBearerToken(request);
  if (token) await logoutToken(token);
  const response = NextResponse.json({ success: true });
  response.cookies.delete("jalaninaja_token");
  return response;
}
