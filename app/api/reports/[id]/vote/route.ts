import { NextRequest, NextResponse } from "next/server";
import { voteReport } from "@/lib/db";
import { getCurrentUser } from "@/lib/server-auth";

export const runtime = "nodejs";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser(request);
    if (!user) return NextResponse.json({ error: "Masuk diperlukan untuk memberi suara pada laporan." }, { status: 401 });
    const { id } = await params;
    const body = await request.json();
    const vote = body.vote === "down" ? "down" : "up";
    const voterId = `user-${user.id}`;
    const result = await voteReport(Number(id), vote, voterId, user.id);

    if (!result.report) {
      return NextResponse.json({ error: "Laporan tidak ditemukan" }, { status: 404 });
    }

    if (result.alreadyVoted) {
      return NextResponse.json({ success: true, alreadyVoted: true, message: result.message, data: result.report });
    }

    return NextResponse.json({ success: true, alreadyVoted: false, data: result.report });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Gagal memproses persetujuan laporan" }, { status: 500 });
  }
}
