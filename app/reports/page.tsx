"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CheckCircle2, Filter, ShieldCheck } from "lucide-react";
import ReportsList from "@/components/ReportsList";
import AppToast from "@/components/AppToast";
import Reveal from "@/components/Reveal";
import { authHeaders, getStoredAuth } from "@/lib/client-auth";
import type { Report, ReportStatus, ReportType, User } from "@/lib/db";

const CATEGORIES: Array<[ReportType | "all", string]> = [
  ["all", "Semua kategori"],
  ["macet", "Kemacetan"],
  ["banjir", "Banjir / Genangan"],
  ["tutup", "Jalan Ditutup"],
  ["longsor", "Longsor"],
  ["kecelakaan", "Kecelakaan"],
];

export default function ReportsPage() {
  const router = useRouter();
  const [reports, setReports] = useState<Report[]>([]);
  const [city, setCity] = useState("");
  const [district, setDistrict] = useState("");
  const [category, setCategory] = useState<ReportType | "all">("all");
  const [statusFilter, setStatusFilter] = useState<ReportStatus | "all">("pending");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [user, setUser] = useState<User | null>(null);

  const canOpen = user?.role === "warrior";

  const fetchReports = async (searchCity?: string) => {
    setLoading(true);
    const params = new URLSearchParams({ status: statusFilter });
    const activeCity = searchCity !== undefined ? searchCity : (user?.city || city);
    if (activeCity.trim()) params.set("city", activeCity.trim());
    if (district.trim()) params.set("district", district.trim());
    if (category !== "all") params.set("type", category);

    const response = await fetch(`/api/reports?${params.toString()}`, { cache: "no-store", headers: authHeaders() });
    const payload = await response.json();
    setReports(payload.data || []);
    setLoading(false);
  };

  useEffect(() => {
    const auth = getStoredAuth();
    if (!auth) {
      setUser(null);
      setLoading(false);
      router.replace("/login");
      return;
    }
    setUser(auth.user);
    if (auth.user.role === "warrior") {
      setCity(auth.user.city || "Bandung");
      fetchReports(auth.user.city || "Bandung");
    } else setLoading(false);
  }, [router]);

  useEffect(() => {
    if (canOpen) fetchReports();
  }, [category, district, statusFilter]);

  const moderateReport = async (id: number, status: ReportStatus, note?: string, patch?: { location?: string; district?: string; latitude?: number | null; longitude?: number | null }) => {
    const response = await fetch(`/api/reports/${id}/moderate`, {
      method: "PATCH",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ status, note, ...patch }),
    });
    const payload = await response.json();
    if (!response.ok) {
      setError(payload.error || "Gagal memoderasi laporan.");
      return;
    }
    setMessage(status === "verified" ? "Laporan berhasil diverifikasi." : "Laporan berhasil ditolak.");
    await fetchReports();
  };

  const pending = reports.filter((report) => report.status === "pending").length;
  const verified = reports.filter((report) => report.status === "verified").length;
  const rejected = reports.filter((report) => report.status === "rejected").length;

  if (!canOpen && !loading) {
    return (
      <div className="min-h-screen bg-city-grid px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-xl rounded-3xl border border-white/10 bg-white/[0.06] p-6 text-center backdrop-blur-sm">
          <ShieldCheck className="mx-auto mb-3 text-blue-200" />
          <h1 className="mb-2 text-2xl font-bold text-white">Halaman laporan untuk moderator</h1>
          <p className="mb-4 text-sm text-blue-100/65">Traveler memberi suara dan membuat laporan dari Pantau Kota. Halaman ini khusus untuk Road Warrior sesuai kota tugasnya.</p>
          <div className="flex justify-center gap-2">
            <Link href="/dashboard?city=Bandung" className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-blue-100 hover:bg-white/10">Pantau Kota</Link>
            <Link href="/login" className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500">Masuk</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-city-grid px-4 py-8 sm:px-6 lg:px-8">
      <div className="relative mx-auto max-w-6xl">
        <Reveal>
          <div className="mb-8 rounded-3xl border border-white/10 bg-white/[0.06] p-6 backdrop-blur-sm">
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-blue-200"><ShieldCheck size={16} /> Moderasi Laporan</div>
            <h1 className="mb-3 text-3xl font-bold text-white sm:text-4xl">Pusat Laporan JalaninAja</h1>
            <p className="max-w-2xl text-blue-100/70">Gunakan halaman ini untuk memeriksa laporan di kota tugas kamu berdasarkan status, kategori, dan daerah. Setiap Road Warrior hanya dapat memverifikasi laporan di kota tugasnya.</p>
          </div>
        </Reveal>

        <Reveal delay={100}>
          <div className="relative z-0 mb-8 grid grid-cols-1 gap-4 sm:grid-cols-4">
            <Stat label="Total Laporan" value={reports.length} />
            <Stat label="Menunggu" value={pending} />
            <Stat label="Terverifikasi" value={verified} />
            <Stat label="Ditolak" value={rejected} />
          </div>
        </Reveal>

        <Reveal delay={160}>
          <div className="relative z-[80] mb-6 space-y-4 rounded-3xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur-sm">
            <div className="flex items-center gap-2 text-sm font-semibold text-white"><Filter size={15} /> Filter laporan</div>
            <div className="grid grid-cols-1 md:grid-cols-[280px_1fr] gap-3">
              <div className="rounded-xl border border-emerald-400/20 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-100">Kota tugas: <b>{user?.city || city || "Belum diisi"}</b></div>
              <input value={district} onChange={(event) => setDistrict(event.target.value)} placeholder="nama daerah" className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-blue-50 outline-none focus:border-blue-400/40" />
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {[{ value: "pending", label: "Menunggu verifikasi" }, { value: "verified", label: "Sudah diverifikasi" }, { value: "rejected", label: "Ditolak" }, { value: "all", label: "Semua" }].map((item) => (
                <button key={item.value} onClick={() => setStatusFilter(item.value as ReportStatus | "all")} className={`whitespace-nowrap rounded-full border px-3 py-1.5 text-xs transition-all ${statusFilter === item.value ? "border-emerald-300/30 bg-emerald-500/20 text-emerald-100" : "border-white/10 bg-white/5 text-blue-100/80 hover:bg-white/10"}`}>{item.label}</button>
              ))}
            </div>
            <div className="relative z-0 flex gap-2 overflow-x-auto pb-1">
              {CATEGORIES.map(([value, label]) => (
                <button key={value} onClick={() => setCategory(value)} className={`whitespace-nowrap rounded-full border px-3 py-1.5 text-xs transition-all ${category === value ? "border-blue-300/30 bg-blue-500/25 text-blue-100" : "border-white/10 bg-white/5 text-blue-100/80 hover:bg-white/10"}`}>{label}</button>
              ))}
            </div>
          </div>
        </Reveal>

        <AppToast message={message} error={error} onClose={() => { setMessage(""); setError(""); }} />

        <Reveal delay={220}>
          <div className="relative z-0 rounded-3xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur-sm">
            {loading ? <div className="rounded-2xl border border-white/10 bg-white/5 p-8 text-center text-blue-100">Memuat laporan...</div> : <ReportsList reports={reports} city={user?.city || city || "kota tugas"} onModerate={moderateReport} canModerate pageSize={5} />}
          </div>
        </Reveal>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.08] to-white/[0.03] p-5 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1">
      <div className="mb-2 flex items-center justify-between"><p className="text-sm text-blue-100/75">{label}</p><CheckCircle2 size={15} className="text-blue-200" /></div>
      <p className="text-3xl font-bold text-white">{value}</p>
    </div>
  );
}
