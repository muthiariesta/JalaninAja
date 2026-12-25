import { NextRequest, NextResponse } from "next/server";
import { assignWarriorRole } from "@/lib/db";
import { requireRole } from "@/lib/server-auth";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const admin = await requireRole(request, ["superadmin"]);
    const body = await request.json();
    const userId = Number(body.userId);
    if (!userId) return NextResponse.json({ error: "userId diperlukan." }, { status: 400 });
    const result = await assignWarriorRole(userId, admin.id);
    if (!result.success) return NextResponse.json({ error: result.error }, { status: 400 });
    return NextResponse.json({ success: true, data: result.user, message: "Pengguna berhasil diassign sebagai Road Warrior." });
  } catch {
    return NextResponse.json({ error: "Akses Superadmin diperlukan." }, { status: 403 });
  }
}
