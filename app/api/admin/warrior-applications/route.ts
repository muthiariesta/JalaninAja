import { NextRequest, NextResponse } from "next/server";
import { listWarriorApplications, reviewWarriorApplication, type WarriorApplicationStatus } from "@/lib/db";
import { requireRole } from "@/lib/server-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    await requireRole(request, ["superadmin"]);
    const { searchParams } = new URL(request.url);
    const status = (searchParams.get("status") || "all") as WarriorApplicationStatus | "all";
    const applications = await listWarriorApplications(status);
    return NextResponse.json({ success: true, data: applications });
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
    const application = await reviewWarriorApplication(id, action, admin.id);
    return NextResponse.json({ success: true, data: application });
  } catch (error) {
    const message = error instanceof Error && error.message === "FORBIDDEN" ? "Akses hanya untuk superadmin." : "Masuk sebagai superadmin diperlukan.";
    return NextResponse.json({ error: message }, { status: 403 });
  }
}
