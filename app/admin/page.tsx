"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Activity, Award, BarChart3, CalendarDays, LocateFixed, MapPinned, MessagesSquare, MonitorCog, Newspaper, PieChart, Plus, Send, ShieldCheck, UserRoundCheck, UserX, Users } from "lucide-react";
import { authHeaders, getStoredAuth } from "@/lib/client-auth";
import ReportsList from "@/components/ReportsList";
import CityPicker from "@/components/CityPicker";
import AppToast from "@/components/AppToast";
import type { Report, ReportStatus, User, WarriorNews } from "@/lib/db";

type StatusFilter = "pending" | "verified" | "rejected" | "all";
type InsightItem = { label: string; value: number; detail?: string };


function distanceKm(a: { lat: number; lon: number }, b: { lat: number; lon: number }) {
  const r = 6371;
  const dLat = (b.lat - a.lat) * Math.PI / 180;
  const dLon = (b.lon - a.lon) * Math.PI / 180;
  const lat1 = a.lat * Math.PI / 180;
  const lat2 = b.lat * Math.PI / 180;
  const v = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return 2 * r * Math.atan2(Math.sqrt(v), Math.sqrt(1 - v));
}

function reportDistance(report: Report, userLocation: { lat: number; lon: number } | null) {
  if (!userLocation || !report.latitude || !report.longitude) return null;
  return distanceKm(userLocation, { lat: report.latitude, lon: report.longitude });
}

export default function AdminPage() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [reportStatusFilter, setReportStatusFilter] = useState<StatusFilter>("pending");
  const [userLocation, setUserLocation] = useState<{ lat: number; lon: number } | null>(null);
  const [detecting, setDetecting] = useState(false);
  const [warriorNews, setWarriorNews] = useState<WarriorNews[]>([]);
  const [newsForm, setNewsForm] = useState({ city: "Bandung", title: "", body: "" });
  const [editingNewsId, setEditingNewsId] = useState<number | null>(null);
  const [heatmapDate, setHeatmapDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [reviewingUserId, setReviewingUserId] = useState<number | null>(null);

  const canOpen = currentUser?.role === "superadmin";
  const isSuperadmin = currentUser?.role === "superadmin";
  const isWarrior = false;

  const fetchData = async () => {
    setLoading(true);
    setError("");
    try {
      const auth = getStoredAuth();
      const user = auth?.user;
      const reportParams = new URLSearchParams({ status: "all" });
      if (user?.role === "warrior" && user.city) reportParams.set("city", user.city);
      const reportRes = await fetch(`/api/reports?${reportParams.toString()}`, { cache: "no-store", headers: authHeaders() });
      const reportPayload = await reportRes.json();
      setReports(reportPayload.data || []);

      if (user?.role === "warrior") {
        const city = user.city || "Bandung";
        setNewsForm((current) => ({ ...current, city }));
        const newsRes = await fetch(`/api/warrior-news?city=${encodeURIComponent(city)}`, { cache: "no-store" });
        const newsPayload = await newsRes.json();
        setWarriorNews(newsPayload.data || []);
      }

      if (user?.role === "superadmin") {
        const userRes = await fetch("/api/admin/users?status=all", { cache: "no-store", headers: authHeaders() });
        const userPayload = await userRes.json();
        if (!userRes.ok) throw new Error(userPayload.error || "Akses pemantauan ditolak.");
        setUsers(userPayload.data || []);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat ruang pemantauan.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const auth = getStoredAuth();
    setCurrentUser(auth?.user || null);
    if (auth?.user?.role === "superadmin") fetchData();
    else setLoading(false);
  }, []);

  const reviewUser = async (id: number, action: "approve" | "reject") => {
    setMessage("");
    setError("");
    setReviewingUserId(id);
    try {
      const response = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: authHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({ id, action }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Gagal meninjau pengguna.");
      setMessage(action === "approve" ? "Traveler baru disetujui." : "Pengajuan Traveler ditolak.");
      fetchData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal meninjau pengguna.");
    } finally {
      setReviewingUserId(null);
    }
  };

  const moderateReport = async (id: number, status: ReportStatus, note?: string, patch?: { location?: string; district?: string; latitude?: number | null; longitude?: number | null }) => {
    const response = await fetch(`/api/reports/${id}/moderate`, {
      method: "PATCH",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ status, note, ...patch }),
    });
    const payload = await response.json();
    if (!response.ok) return setError(payload.error || "Gagal memoderasi laporan.");
    setMessage(status === "verified" ? "Laporan diverifikasi." : "Laporan ditolak.");
    fetchData();
  };

  const submitNews = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage("");
    setError("");
    const response = await fetch(editingNewsId ? `/api/warrior-news/${editingNewsId}` : "/api/warrior-news", {
      method: editingNewsId ? "PATCH" : "POST",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify(newsForm),
    });
    const payload = await response.json();
    if (!response.ok) return setError(payload.error || "Gagal mempublikasikan berita.");
    setMessage(payload.message || (editingNewsId ? "Berita Road Warrior diperbarui." : "Berita Road Warrior dipublikasikan."));
    setNewsForm((current) => ({ ...current, title: "", body: "" }));
    setEditingNewsId(null);
    fetchData();
  };

  const editNews = (item: WarriorNews) => {
    setEditingNewsId(item.id);
    setNewsForm({ city: item.city, title: item.title, body: item.body });
    setMessage("Mode edit berita aktif.");
  };

  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);

  const deleteNews = async (id: number) => {
    setMessage("");
    setError("");
    const response = await fetch(`/api/warrior-news/${id}`, { method: "DELETE", headers: authHeaders() });
    const payload = await response.json();
    if (!response.ok) return setError(payload.error || "Gagal menghapus berita.");
    setMessage(payload.message || "Berita berhasil dihapus.");
    fetchData();
  };

  const detectLocation = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setError("Browser tidak mendukung deteksi lokasi.");
      return;
    }
    setDetecting(true);
    navigator.geolocation.getCurrentPosition(async (position) => {
      setUserLocation({ lat: position.coords.latitude, lon: position.coords.longitude });
      try {
        const response = await fetch("/api/reports?status=all", { cache: "no-store", headers: authHeaders() });
        const payload = await response.json();
        if (response.ok) setReports(payload.data || []);
      } catch {}
      setDetecting(false);
      setMessage("Lokasi aktif. Laporan dalam radius 5 km muncul lebih dulu dari semua kota.");
    }, () => {
      setDetecting(false);
      setError("Izin lokasi ditolak atau GPS tidak tersedia.");
    }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
  };

  const activeUsers = useMemo(() => users.filter((user) => user.status === "active"), [users]);
  const warriorUsers = useMemo(() => users.filter((user) => user.role === "warrior"), [users]);
  const pendingReports = reports.filter((report) => report.status === "pending").length;
  const verifiedReports = reports.filter((report) => report.status === "verified").length;
  const rejectedReports = reports.filter((report) => report.status === "rejected").length;

  const roleBreakdown = useMemo<InsightItem[]>(() => [
    { label: "Traveler", value: users.filter((user) => user.role === "traveler").length },
    { label: "Road Warrior", value: users.filter((user) => user.role === "warrior").length },
    { label: "Superadmin", value: users.filter((user) => user.role === "superadmin").length },
  ], [users]);

  const accountStatusBreakdown = useMemo<InsightItem[]>(() => [
    { label: "Aktif", value: users.filter((user) => user.status === "active").length },
    { label: "Menunggu", value: users.filter((user) => user.status === "pending").length },
    { label: "Ditolak", value: users.filter((user) => user.status === "rejected").length },
  ], [users]);

  const pendingTravelers = useMemo(() => users
    .filter((user) => user.status === "pending")
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 6), [users]);

  const topCities = useMemo<InsightItem[]>(() => {
    const counts = new Map<string, number>();
    reports.forEach((report) => counts.set(report.city, (counts.get(report.city) || 0) + 1));
    return Array.from(counts.entries())
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);
  }, [reports]);

  const warriorActivity = useMemo<InsightItem[]>(() => {
    return warriorUsers
      .map((warrior) => {
        const ownReports = reports.filter((report) => report.user_id === warrior.id).length;
        return { label: warrior.name, value: ownReports, detail: `${warrior.reputation} poin reputasi` };
      })
      .sort((a, b) => b.value - a.value || Number((b.detail || "0").split(" ")[0]) - Number((a.detail || "0").split(" ")[0]))
      .slice(0, 5);
  }, [reports, warriorUsers]);


  const userCityBreakdown = useMemo<InsightItem[]>(() => {
    const counts = new Map<string, number>();
    users.forEach((user) => counts.set(user.city || "Belum diisi", (counts.get(user.city || "Belum diisi") || 0) + 1));
    return Array.from(counts.entries()).map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value).slice(0, 6);
  }, [users]);

  const warriorCityBreakdown = useMemo<InsightItem[]>(() => {
    const counts = new Map<string, number>();
    warriorUsers.forEach((user) => counts.set(user.city || "Belum diisi", (counts.get(user.city || "Belum diisi") || 0) + 1));
    return Array.from(counts.entries()).map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value).slice(0, 6);
  }, [warriorUsers]);

  const reportDailyLine = useMemo<InsightItem[]>(() => {
    return Array.from({ length: 7 }, (_, offset) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - offset));
      const key = date.toISOString().slice(0, 10);
      const value = reports.filter((report) => report.reported_at.slice(0, 10) === key).length;
      return { label: date.toLocaleDateString("id-ID", { day: "2-digit", month: "short" }), value };
    });
  }, [reports]);

  const reportHeatmap = useMemo(() => {
    const base = new Date(`${heatmapDate}T12:00:00`);
    const days = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(base);
      date.setDate(base.getDate() - (6 - index));
      return { key: date.toISOString().slice(0, 10), label: date.toLocaleDateString("id-ID", { day: "2-digit", month: "short" }) };
    });
    const cityNames = Array.from(new Set(reports.map((report) => report.city))).slice(0, 6);
    const rows = cityNames.map((cityName) => ({
      city: cityName,
      values: days.map((day) => reports.filter((report) => report.city === cityName && report.reported_at.slice(0, 10) === day.key).length),
    }));
    return { days, rows };
  }, [heatmapDate, reports]);

  const filteredReports = useMemo(() => {
    const byStatus = reports.filter((report) => reportStatusFilter === "all" ? true : report.status === reportStatusFilter);
    return byStatus.sort((a, b) => {
      const da = reportDistance(a, userLocation);
      const db = reportDistance(b, userLocation);
      const aNear = da !== null && da <= 5;
      const bNear = db !== null && db <= 5;
      if (aNear !== bNear) return aNear ? -1 : 1;
      if (da !== null && db !== null && da !== db) return da - db;
      return new Date(b.reported_at).getTime() - new Date(a.reported_at).getTime();
    });
  }, [reports, reportStatusFilter, userLocation]);

  if (!canOpen && !loading) {
    return (
      <div className="min-h-screen bg-city-grid px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-xl rounded-3xl border border-white/10 bg-white/[0.06] p-6 text-center text-blue-100 backdrop-blur-sm">
          <ShieldCheck className="mx-auto mb-3 text-blue-200" />
          <h1 className="mb-2 text-2xl font-bold text-white">Akses dibatasi</h1>
          <p className="mb-4 text-sm text-blue-100/65">Ruang ini hanya untuk Superadmin.</p>
          <Link href="/login" className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500">Masuk</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-city-grid py-8">
      <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
        <AppToast message={message} error={error} onClose={() => { setMessage(""); setError(""); }} />

        {deleteConfirm !== null && (
          <div className="fixed inset-0 z-[140] flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
            <div className="w-full max-w-sm rounded-3xl border border-white/10 bg-slate-950 p-5 shadow-2xl">
              <p className="font-semibold text-white">Hapus berita ini?</p>
              <p className="mt-2 text-sm leading-relaxed text-blue-100/65">Berita yang dihapus tidak akan tampil lagi di halaman Pantau Kota.</p>
              <div className="mt-5 flex justify-end gap-2">
                <button onClick={() => setDeleteConfirm(null)} className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-blue-100 hover:bg-white/10">Batal</button>
                <button onClick={() => { const id = deleteConfirm; setDeleteConfirm(null); deleteNews(id); }} className="rounded-xl bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-500">Hapus</button>
              </div>
            </div>
          </div>
        )}

        <section className="rounded-3xl border border-white/10 bg-white/[0.06] p-6 backdrop-blur-sm">
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-blue-200"><MonitorCog size={16} /> {isSuperadmin ? "Pusat Admin" : "Posko Road Warrior"}</div>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-white">{isSuperadmin ? "Pusat Pemantauan JalaninAja" : "Posko Validasi Laporan"}</h1>
              <p className="mt-2 max-w-2xl text-sm text-blue-100/65">
                {isSuperadmin
                  ? "Superadmin memantau data akun, daftar Road Warrior, antrean pendaftaran, dan kualitas laporan lintas kota."
                  : "Road Warrior memprioritaskan laporan terbaru di sekitar lokasi, memeriksa bukti, lalu memutuskan valid atau tidak valid."}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {isWarrior ? <Link href={`/dashboard?city=${encodeURIComponent(currentUser?.city || "Bandung")}`} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500"><Plus size={14} /> Buat laporan lapangan</Link> : null}
              {isWarrior ? <button onClick={detectLocation} disabled={detecting} className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/20 bg-cyan-500/10 px-4 py-2 text-sm font-medium text-cyan-100 hover:bg-cyan-500/20 disabled:opacity-50"><LocateFixed size={14} />{detecting ? "Mendeteksi" : "Prioritaskan radius 5 km"}</button> : null}
              <Link href="/map" className="rounded-xl bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-500">Buka Peta</Link>
            </div>
          </div>
        </section>

        {loading ? <div className="rounded-2xl border border-white/10 bg-white/5 p-8 text-center text-blue-100">Memuat...</div> : null}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {isSuperadmin ? <Stat icon={<Users size={16} />} label="Pengguna aktif" value={activeUsers.length} /> : null}
          {isSuperadmin ? <Stat icon={<Award size={16} />} label="Road Warrior" value={warriorUsers.length} /> : null}
          <Stat icon={<MessagesSquare size={16} />} label="Laporan menunggu" value={pendingReports} />
          <Stat icon={<ShieldCheck size={16} />} label="Laporan terverifikasi" value={verifiedReports} />
          {isSuperadmin ? <Stat icon={<UserX size={16} />} label="Laporan ditolak" value={rejectedReports} /> : null}
        </div>


        {isSuperadmin && pendingTravelers.length ? (
          <section className="rounded-3xl border border-amber-400/20 bg-amber-500/10 p-5 backdrop-blur-sm">
            <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="font-semibold text-white">Pengajuan Traveler Baru</h2>
                <p className="text-xs text-amber-100/70">Akun pending terbaru dapat langsung disetujui atau ditolak dari Pusat Admin.</p>
              </div>
              <Link href="/admin/users" className="text-xs font-semibold text-amber-100 hover:text-white">Lihat semua pengguna</Link>
            </div>
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
              {pendingTravelers.map((user) => (
                <div key={user.id} className="rounded-2xl border border-white/10 bg-slate-950/30 p-4">
                  <p className="font-semibold text-white">{user.name}</p>
                  <p className="text-xs text-blue-100/60">{user.email}</p>
                  <p className="mt-1 text-xs text-blue-100/50">{user.city || "Kota belum diisi"} · daftar {new Date(user.created_at).toLocaleString("id-ID")}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button disabled={reviewingUserId === user.id} onClick={() => reviewUser(user.id, "approve")} className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"><UserRoundCheck size={13} /> Setujui</button>
                    <button disabled={reviewingUserId === user.id} onClick={() => reviewUser(user.id, "reject")} className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-500 disabled:opacity-50"><UserX size={13} /> Tolak</button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {isSuperadmin ? (
          <section className="rounded-3xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur-sm">
            <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="flex items-center gap-2 font-semibold text-white"><BarChart3 size={16} className="text-blue-200" /> Ringkasan Visual Admin</h2>
                <p className="mt-1 text-xs text-blue-100/55">Gambaran cepat tentang akun, laporan, kota paling aktif, dan aktivitas Road Warrior.</p>
              </div>
              <Link href="/admin/users" className="text-xs font-semibold text-blue-200 hover:text-white">Lihat data pengguna lengkap</Link>
            </div>
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
              <DonutCard title="Komposisi Akun" desc="Proporsi Traveler, Road Warrior, dan Superadmin." icon={<PieChart size={15} />} items={roleBreakdown} />
              <LineCard title="Laporan 7 Hari" desc="Pergerakan jumlah laporan harian." icon={<BarChart3 size={15} />} items={reportDailyLine} />
              <InsightCard title="Kota dengan Laporan Terbanyak" desc="Kota yang paling banyak memiliki laporan komunitas." icon={<MapPinned size={15} />} items={topCities} empty="Belum ada laporan." />
              <InsightCard title="Status Akun" desc="Akun aktif, menunggu persetujuan, dan ditolak." icon={<UserRoundCheck size={15} />} items={accountStatusBreakdown} />
              <InsightCard title="Distribusi Pengguna per Kota" desc="Jumlah akun berdasarkan kota domisili." icon={<Users size={15} />} items={userCityBreakdown} />
              <InsightCard title="Distribusi Warrior per Kota" desc="Sebaran Road Warrior aktif." icon={<Award size={15} />} items={warriorCityBreakdown} empty="Belum ada Road Warrior." />
              <div className="xl:col-span-3">
                <HeatmapCard data={reportHeatmap} date={heatmapDate} onDateChange={setHeatmapDate} />
              </div>
              <div className="xl:col-span-3">
                <InsightCard title="Road Warrior Teraktif" desc="Urutan berdasarkan jumlah laporan lapangan dan reputasi." icon={<Activity size={15} />} items={warriorActivity} empty="Belum ada aktivitas Road Warrior." />
              </div>
            </div>
          </section>
        ) : null}

        {isSuperadmin ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <Link href="/admin/users" className="rounded-3xl border border-blue-400/20 bg-blue-500/15 p-5 text-blue-100 backdrop-blur-sm hover:bg-blue-500/25">
              <h2 className="mb-1 flex items-center gap-2 font-semibold text-white"><Users size={16} className="text-blue-200" /> Data Traveler</h2>
              <p className="text-sm text-blue-100/60">Lihat akun Traveler, kota domisili, reputasi, status pendaftaran, dan hapus akses.</p>
            </Link>
            <Link href="/admin/warriors" className="rounded-3xl border border-emerald-400/20 bg-emerald-500/15 p-5 text-blue-100 backdrop-blur-sm hover:bg-emerald-500/25">
              <h2 className="mb-1 flex items-center gap-2 font-semibold text-white"><Award size={16} className="text-emerald-200" /> Data Road Warrior</h2>
              <p className="text-sm text-blue-100/60">Lihat validator aktif, pengajuan Warrior, reputasi, dan kota tugas.</p>
            </Link>
            <Link href="/map" className="rounded-3xl border border-violet-400/20 bg-violet-500/15 p-5 text-blue-100 backdrop-blur-sm hover:bg-violet-500/25">
              <h2 className="mb-1 flex items-center gap-2 font-semibold text-white"><MapPinned size={16} className="text-violet-200" /> Peta Laporan</h2>
              <p className="text-sm text-blue-100/60">Pantau titik laporan terverifikasi lintas kota tanpa mengambil alih tugas validasi Warrior.</p>
            </Link>
          </div>
        ) : null}

        {isWarrior ? (
          <section className="rounded-3xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur-sm">
            <div className="mb-4 flex items-start gap-3">
              <div className="rounded-xl border border-cyan-300/20 bg-cyan-500/10 p-2 text-cyan-100"><Newspaper size={16} /></div>
              <div>
                <h2 className="font-semibold text-white">Berita Road Warrior</h2>
                <p className="text-xs text-blue-100/55">Tambahkan kabar singkat kota. Berita tampil di Pantau Kota, tepat di bawah peringatan BMKG.</p>
              </div>
            </div>
            <form onSubmit={submitNews} className="grid grid-cols-1 gap-3 lg:grid-cols-[180px_1fr]">
              <CityPicker value={newsForm.city} onChange={(next) => setNewsForm({ ...newsForm, city: next })} placeholder="Nama kota" />
              <input value={newsForm.title} onChange={(e) => setNewsForm({ ...newsForm, title: e.target.value })} placeholder="Judul berita" className="field-input" />
              <textarea value={newsForm.body} onChange={(e) => setNewsForm({ ...newsForm, body: e.target.value })} placeholder="Isi berita singkat" rows={3} className="field-input lg:col-span-2" />
              <button className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 lg:w-max"><Send size={14} /> {editingNewsId ? "Simpan berita" : "Publikasikan"}</button>
            </form>
            {warriorNews.length ? (
              <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
                {warriorNews.slice(0, 4).map((item) => (
                  <div key={item.id} className="rounded-2xl border border-white/10 bg-white/5 p-3">
                    <div className="mb-2 flex items-start justify-between gap-3"><p className="font-semibold text-white">{item.title}</p><div className="flex gap-1"><button onClick={() => editNews(item)} className="rounded-lg border border-blue-400/20 bg-blue-500/10 px-2 py-1 text-[11px] text-blue-100 hover:bg-blue-500/20">Edit</button><button onClick={() => setDeleteConfirm(item.id)} className="rounded-lg border border-red-400/20 bg-red-500/10 px-2 py-1 text-[11px] text-red-100 hover:bg-red-500/20">Hapus</button></div></div>
                    <p className="mt-1 text-sm text-blue-100/65">{item.body}</p>
                    <p className="mt-2 text-[11px] text-blue-100/45">{item.city} · {new Date(item.created_at).toLocaleString("id-ID")}</p>
                  </div>
                ))}
              </div>
            ) : null}
          </section>
        ) : null}

        {isWarrior ? (
          <section className="rounded-3xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur-sm">
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="font-semibold text-white">Daftar Validasi Warrior</h2>
                <p className="text-xs text-blue-100/55">Laporan menunggu di kota tugas muncul otomatis dan diurutkan dari yang terbaru.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {[{ value: "pending", label: "Menunggu" }, { value: "verified", label: "Sudah diverifikasi" }, { value: "rejected", label: "Ditolak" }, { value: "all", label: "Semua" }].map((item) => (
                  <button key={item.value} onClick={() => setReportStatusFilter(item.value as StatusFilter)} className={`rounded-full border px-3 py-1.5 text-xs ${reportStatusFilter === item.value ? "border-blue-300/30 bg-blue-500/25 text-blue-100" : "border-white/10 bg-white/5 text-blue-100/75 hover:bg-white/10"}`}>{item.label}</button>
                ))}
              </div>
            </div>
            {userLocation ? <div className="mb-4 rounded-2xl border border-cyan-400/20 bg-cyan-500/10 p-3 text-xs text-cyan-100">Mode radius aktif. Laporan dalam 5 km muncul lebih dulu.</div> : null}
            <ReportsList reports={filteredReports} city="semua kota" onModerate={moderateReport} canModerate pageSize={5} />
          </section>
        ) : null}
      </div>
    </div>
  );
}



function DonutCard({ title, desc, icon, items }: { title: string; desc: string; icon: ReactNode; items: InsightItem[] }) {
  const total = Math.max(1, items.reduce((sum, item) => sum + item.value, 0));
  const main = [...items].sort((a, b) => b.value - a.value)[0];
  const pct = main ? Math.round((main.value / total) * 100) : 0;
  return (
    <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-slate-950/40 to-blue-950/15 p-4">
      <div className="mb-4 flex items-start gap-3">
        <div className="rounded-xl border border-blue-300/20 bg-blue-500/10 p-2 text-blue-100">{icon}</div>
        <div><h3 className="font-semibold text-white">{title}</h3><p className="text-xs text-blue-100/55">{desc}</p></div>
      </div>
      <div className="flex items-center gap-4">
        <div className="relative flex h-28 w-28 shrink-0 items-center justify-center rounded-full bg-[conic-gradient(from_180deg,#60a5fa_0deg,#22d3ee_140deg,#a78bfa_250deg,#334155_250deg)]">
          <div className="flex h-20 w-20 flex-col items-center justify-center rounded-full bg-slate-950 text-center">
            <span className="text-2xl font-bold text-white">{pct}%</span>
            <span className="text-[10px] text-blue-100/50">terbesar</span>
          </div>
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          {items.map((item) => <div key={item.label} className="flex items-center justify-between gap-3 rounded-xl bg-white/5 px-3 py-2 text-xs"><span className="truncate text-blue-100/70">{item.label}</span><b className="text-white">{item.value}</b></div>)}
        </div>
      </div>
    </div>
  );
}

function LineCard({ title, desc, icon, items }: { title: string; desc: string; icon: ReactNode; items: InsightItem[] }) {
  const max = Math.max(1, ...items.map((item) => item.value));
  const points = items.map((item, index) => {
    const x = 8 + index * (184 / Math.max(1, items.length - 1));
    const y = 86 - (item.value / max) * 66;
    return `${x},${y}`;
  }).join(" ");
  return (
    <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-slate-950/40 to-cyan-950/15 p-4">
      <div className="mb-4 flex items-start gap-3">
        <div className="rounded-xl border border-cyan-300/20 bg-cyan-500/10 p-2 text-cyan-100">{icon}</div>
        <div><h3 className="font-semibold text-white">{title}</h3><p className="text-xs text-blue-100/55">{desc}</p></div>
      </div>
      <svg viewBox="0 0 200 100" className="h-32 w-full overflow-visible">
        <defs>
          <linearGradient id="admin-line" x1="0" x2="1"><stop offset="0%" stopColor="#60a5fa" /><stop offset="100%" stopColor="#22d3ee" /></linearGradient>
        </defs>
        <polyline points={points} fill="none" stroke="url(#admin-line)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        {items.map((item, index) => {
          const x = 8 + index * (184 / Math.max(1, items.length - 1));
          const y = 86 - (item.value / max) * 66;
          return (
            <g key={item.label}>
              <circle cx={x} cy={y} r="3.5" fill="#e0f2fe" />
              <text x={x} y={Math.max(10, y - 8)} textAnchor="middle" className="fill-blue-50 text-[9px] font-semibold">{item.value}</text>
            </g>
          );
        })}
      </svg>
      <div className="grid grid-cols-7 gap-1 text-center text-[10px] text-blue-100/45">{items.map((item) => <span key={item.label}>{item.label}</span>)}</div>
    </div>
  );
}

function HeatmapCard({ data, date, onDateChange }: { data: { days: { key: string; label: string }[]; rows: { city: string; values: number[] }[] }; date: string; onDateChange: (value: string) => void }) {
  const max = Math.max(1, ...data.rows.flatMap((row) => row.values));
  return (
    <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-slate-950/40 to-indigo-950/20 p-4">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h3 className="flex items-center gap-2 font-semibold text-white"><CalendarDays size={15} className="text-blue-200" /> Heatmap Laporan Kota</h3>
          <p className="text-xs text-blue-100/55">Jumlah laporan per kota dalam tujuh hari sekitar tanggal pilihan.</p>
        </div>
        <input type="date" value={date} onChange={(e) => onDateChange(e.target.value)} className="date-input w-full rounded-2xl px-3 py-2 text-sm sm:w-44 [color-scheme:dark]" />
      </div>
      {data.rows.length === 0 ? <p className="rounded-xl border border-white/10 bg-white/5 p-3 text-sm text-blue-100/55">Belum ada laporan.</p> : (
        <div className="overflow-x-auto rounded-2xl border border-white/10 bg-slate-950/35 p-3">
          <div className="min-w-[720px] space-y-2">
            <div className="grid grid-cols-[150px_repeat(7,minmax(64px,1fr))] gap-2 text-[10px] text-blue-100/55"><span className="sticky left-0 z-10 rounded-lg bg-slate-950/95 px-2 py-1 font-semibold text-blue-100/70">Kota</span>{data.days.map((day) => <span key={day.key} className="text-center">{day.label}</span>)}</div>
            {data.rows.map((row) => (
              <div key={row.city} className="grid grid-cols-[150px_repeat(7,minmax(64px,1fr))] items-center gap-2">
                <span className="sticky left-0 z-10 truncate rounded-lg border border-white/10 bg-slate-950/95 px-2 py-2 text-xs font-semibold text-blue-100/80 shadow-lg shadow-slate-950/40">{row.city}</span>
                {row.values.map((value, index) => {
                  const level = value / max;
                  const tone = value === 0 ? "bg-slate-800 text-slate-300" : level >= 0.75 ? "bg-red-500 text-white" : level >= 0.5 ? "bg-orange-500 text-white" : level >= 0.25 ? "bg-yellow-500 text-slate-950" : "bg-cyan-500 text-slate-950";
                  return <div key={`${row.city}-${index}`} title={`${row.city}: ${value} laporan`} className={`rounded-xl border border-white/15 py-2 text-center text-xs font-bold shadow-sm ${tone}`}>{value}</div>;
                })}
              </div>
            ))}
            <div className="flex flex-wrap items-center gap-3 pt-2 text-[11px] text-blue-100/55">
              <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-slate-800" /> 0</span>
              <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-cyan-500" /> rendah</span>
              <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-yellow-500" /> sedang</span>
              <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-orange-500" /> tinggi</span>
              <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-red-500" /> sangat tinggi</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function InsightCard({ title, desc, icon, items, empty = "Belum ada data." }: { title: string; desc: string; icon: ReactNode; items: InsightItem[]; empty?: string }) {
  const max = Math.max(1, ...items.map((item) => item.value));
  const total = items.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-slate-950/40 to-blue-950/15 p-4">
      <div className="mb-4 flex items-start gap-3">
        <div className="rounded-xl border border-blue-300/20 bg-blue-500/10 p-2 text-blue-100">{icon}</div>
        <div>
          <h3 className="font-semibold text-white">{title}</h3>
          <p className="text-xs text-blue-100/55">{desc}</p>
        </div>
      </div>
      {items.length === 0 || total === 0 ? (
        <p className="rounded-xl border border-white/10 bg-white/5 p-3 text-sm text-blue-100/55">{empty}</p>
      ) : (
        <div className="space-y-3">
          {items.map((item) => {
            const width = Math.max(8, Math.round((item.value / max) * 100));
            return (
              <div key={item.label}>
                <div className="mb-1 flex items-center justify-between gap-3 text-xs">
                  <span className="truncate text-blue-100/75">{item.label}</span>
                  <span className="font-semibold text-white">{item.value}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-300" style={{ width: `${width}%` }} />
                </div>
                {item.detail ? <p className="mt-1 text-[11px] text-blue-100/45">{item.detail}</p> : null}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Stat({ label, value, icon }: { label: string; value: number; icon: ReactNode }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur-sm">
      <div className="mb-2 flex items-center gap-2 text-sm text-blue-100/70">{icon}{label}</div>
      <p className="text-3xl font-bold text-white">{value}</p>
    </div>
  );
}

