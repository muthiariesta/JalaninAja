import { NextRequest, NextResponse } from "next/server";
import { deleteUserByAdmin, listUsers, reviewUser, type UserStatus } from "@/lib/db";
import { requireRole } from "@/lib/server-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    await requireRole(request, ["superadmin"]);
    const { searchParams } = new URL(request.url);
    const status = (searchParams.get("status") || "all") as UserStatus | "all";
    const users = await listUsers(status);
    return NextResponse.json({ success: true, data: users });
  } catch (error) {
    const message = error instanceof Error && error.message === "FORBIDDEN" ? "Akses hanya untuk superadmin." : "Masuk sebagai superadmin diperlukan.";
    return NextResponse.json({ error: message }, { status: 403 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const admin = await requireRole(request, ["superadmin"]);
    const body = await request.json();
    const id = Number(body.id);
    const action = body.action === "reject" ? "reject" : "approve";
    const user = await reviewUser(id, action, admin.id);
    return NextResponse.json({ success: true, data: user });
  } catch (error) {
    const message = error instanceof Error && error.message === "FORBIDDEN" ? "Akses hanya untuk superadmin." : "Masuk sebagai superadmin diperlukan.";
    return NextResponse.json({ error: message }, { status: 403 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    await requireRole(request, ["superadmin"]);
    const { searchParams } = new URL(request.url);
    const id = Number(searchParams.get("id"));
    if (!id) return NextResponse.json({ error: "ID pengguna tidak valid." }, { status: 400 });
    const user = await deleteUserByAdmin(id);
    return NextResponse.json({ success: true, data: user, message: "Akses pengguna berhasil dinonaktifkan." });
  } catch (error) {
    const message = error instanceof Error && error.message === "FORBIDDEN" ? "Akses hanya untuk superadmin." : "Masuk sebagai superadmin diperlukan.";
    return NextResponse.json({ error: message }, { status: 403 });
  }
}
