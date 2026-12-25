import { NextRequest, NextResponse } from "next/server";
import { addTravelPlan, deleteTravelPlan, getTravelPlans, updateTravelPlan } from "@/lib/db";
import { requireUser } from "@/lib/server-auth";
import { findCity } from "@/lib/weather";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const user = await requireUser(request);
    const plans = await getTravelPlans(user.id);
    return NextResponse.json({ success: true, data: plans });
  } catch {
    return NextResponse.json({ error: "Masuk diperlukan." }, { status: 401 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireUser(request);
    const body = await request.json();
    const originCity = String(body.originCity || "").trim();
    const destinationCity = String(body.destinationCity || "").trim();
    const departureAt = String(body.departureAt || "").trim();
    const note = String(body.note || "").trim();
    if (!findCity(originCity) || !findCity(destinationCity)) return NextResponse.json({ error: "Kota asal dan tujuan harus ada di daftar kota." }, { status: 400 });
    if (!departureAt || Number.isNaN(new Date(departureAt).getTime())) return NextResponse.json({ error: "Tanggal dan jam berangkat tidak valid." }, { status: 400 });
    const plan = await addTravelPlan(user.id, originCity, destinationCity, departureAt, note);
    return NextResponse.json({ success: true, data: plan }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error && error.message === "UNAUTHORIZED" ? "Masuk diperlukan." : "Gagal membuat rencana perjalanan." }, { status: 401 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const user = await requireUser(request);
    const { searchParams } = new URL(request.url);
    const id = Number(searchParams.get("id"));
    if (!id) return NextResponse.json({ error: "ID rencana tidak valid." }, { status: 400 });
    const success = await deleteTravelPlan(user.id, id);
    return NextResponse.json({ success });
  } catch {
    return NextResponse.json({ error: "Masuk diperlukan." }, { status: 401 });
  }
}


export async function PATCH(request: NextRequest) {
  try {
    const user = await requireUser(request);
    const body = await request.json();
    const id = Number(body.id);
    const originCity = String(body.originCity || "").trim();
    const destinationCity = String(body.destinationCity || "").trim();
    const departureAt = String(body.departureAt || "").trim();
    const note = String(body.note || "").trim();
    if (!id) return NextResponse.json({ error: "ID rencana tidak valid." }, { status: 400 });
    if (!findCity(originCity) || !findCity(destinationCity)) return NextResponse.json({ error: "Kota asal dan tujuan harus ada di daftar kota." }, { status: 400 });
    if (!departureAt || Number.isNaN(new Date(departureAt).getTime())) return NextResponse.json({ error: "Tanggal dan jam berangkat tidak valid." }, { status: 400 });
    const plan = await updateTravelPlan(user.id, id, originCity, destinationCity, departureAt, note);
    if (!plan) return NextResponse.json({ error: "Rencana tidak ditemukan." }, { status: 404 });
    return NextResponse.json({ success: true, data: plan });
  } catch {
    return NextResponse.json({ error: "Masuk diperlukan." }, { status: 401 });
  }
}
