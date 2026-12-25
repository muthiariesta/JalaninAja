"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Award, ChevronLeft, ChevronRight, ShieldCheck, Star, Trash2, UserCheck, UserX } from "lucide-react";
import { authHeaders, getStoredAuth } from "@/lib/client-auth";
import type { Report, User, WarriorApplication } from "@/lib/db";

const PAGE_SIZE = 6;

type BarItem = { label: string; value: number; detail?: string };

function slicePage<T>(items: T[], page: number) {
  return items.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
}

export default function AdminWarriorsPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [applications, setApplications] = useState<WarriorApplication[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [appPage, setAppPage] = useState(1);
  const [warriorPage, setWarriorPage] = useState(1);
  const [sortMode, setSortMode] = useState<"reputation" | "reports" | "name">("reputation");
  const [confirmAction, setConfirmAction] = useState<null | { title: string; message: string; confirmLabel: string; tone?: "red" | "green"; run: () => void | Promise<void> }>(null);
  const currentUser = getStoredAuth()?.user || null;

  const fetchData = async () => {
    setLoading(true);
    setError("");
    try {
      const [userRes, appRes, reportRes] = await Promise.all([
        fetch("/api/admin/users?status=all", { cache: "no-store", headers: authHeaders() }),
        fetch("/api/admin/warrior-applications?status=all", { cache: "no-store", headers: authHeaders() }),
        fetch("/api/reports?status=all", { cache: "no-store", headers: authHeaders() }),
      ]);
      const [userPayload, appPayload, reportPayload] = await Promise.all([userRes.json(), appRes.json(), reportRes.json()]);
      if (!userRes.ok) throw new Error(userPayload.error || "Gagal memuat data Road Warrior.");
      setUsers(userPayload.data || []);
      setApplications(appPayload.data || []);
      setReports(reportPayload.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat data Road Warrior.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const warriors = useMemo(() => users.filter((user) => user.role === "warrior" && user.status !== "deleted"), [users]);
  const pendingApplications = useMemo(() => applications.filter((application) => application.status === "pending"), [applications]);
  const warriorReportCount = useMemo(() => reports.filter((report) => warriors.some((warrior) => warrior.id === report.user_id)).length, [reports, warriors]);

  const sortedWarriors = useMemo(() => {
    return [...warriors].sort((a, b) => {
      const aReports = reports.filter((report) => report.user_id === a.id).length;
      const bReports = reports.filter((report) => report.user_id === b.id).length;
      if (sortMode === "reports") return bReports - aReports || b.reputation - a.reputation;
      if (sortMode === "name") return a.name.localeCompare(b.name);
      return b.reputation - a.reputation || bReports - aReports;
    });
  }, [reports, sortMode, warriors]);

  const topWarriors = useMemo<BarItem[]>(() => {
    return warriors
      .map((warrior) => {
        const totalReports = reports.filter((report) => report.user_id === warrior.id).length;
        return { label: warrior.name, value: totalReports, detail: `${warrior.reputation} poin reputasi` };
      })
      .sort((a, b) => b.value - a.value || Number((b.detail || "0").split(" ")[0]) - Number((a.detail || "0").split(" ")[0]))
      .slice(0, 5);
  }, [reports, warriors]);

  const reviewWarrior = async (id: number, action: "approve" | "reject") => {
    setError("");
    setMessage("");
    const response = await fetch("/api/admin/warrior-applications", {
      method: "PATCH",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ id, action }),
    });
    const payload = await response.json();
    if (!response.ok) return setError(payload.error || "Gagal meninjau pengajuan Road Warrior.");
    setMessage(action === "approve" ? "Pengajuan Road Warrior disetujui." : "Pengajuan Road Warrior ditolak.");
    fetchData();
  };

  const deleteWarrior = async (id: number) => {
    setError("");
    setMessage("");
    const response = await fetch(`/api/admin/users?id=${id}`, { method: "DELETE", headers: authHeaders() });
    const payload = await response.json();
    if (!response.ok) return setError(payload.error || "Gagal menghapus Road Warrior.");
    setMessage(payload.message || "Akses Road Warrior dihapus.");
    fetchData();
  };

  if (currentUser?.role !== "superadmin" && !loading) {
    return (
      <div className="min-h-screen bg-city-grid px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-xl rounded-3xl border border-white/10 bg-white/[0.06] p-6 text-center text-blue-100 backdrop-blur-sm">
          <ShieldCheck className="mx-auto mb-3 text-blue-200" />
          <h1 className="mb-2 text-2xl font-bold text-white">Akses dibatasi</h1>
          <p className="mb-4 text-sm text-blue-100/65">Data Road Warrior hanya bisa dibuka oleh Superadmin.</p>
          <Link href="/login" className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500">Masuk</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-city-grid py-8">
      <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
        {(message || error) ? (
          <div className={`fixed right-4 top-20 z-[90] max-w-sm rounded-2xl border p-4 text-sm shadow-2xl backdrop-blur ${error ? "border-red-400/20 bg-red-500/15 text-red-100" : "border-emerald-400/20 bg-emerald-500/15 text-emerald-100"}`}>
            <button onClick={() => { setMessage(""); setError(""); }} className="float-right ml-3 text-white/70 hover:text-white">×</button>
            {error || message}
          </div>
        ) : null}


        {confirmAction ? (
          <div className="fixed inset-0 z-[140] flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
            <div className="w-full max-w-sm rounded-3xl border border-white/10 bg-slate-950 p-5 shadow-2xl">
              <p className="font-semibold text-white">{confirmAction.title}</p>
              <p className="mt-2 text-sm leading-relaxed text-blue-100/65">{confirmAction.message}</p>
              <div className="mt-5 flex justify-end gap-2">
                <button onClick={() => setConfirmAction(null)} className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-blue-100 hover:bg-white/10">Batal</button>
                <button onClick={async () => { const run = confirmAction.run; setConfirmAction(null); await run(); }} className={`rounded-xl px-3 py-2 text-xs font-semibold text-white ${confirmAction.tone === "red" ? "bg-red-600 hover:bg-red-500" : "bg-emerald-600 hover:bg-emerald-500"}`}>{confirmAction.confirmLabel}</button>
              </div>
            </div>
          </div>
        ) : null}

        <section className="rounded-3xl border border-white/10 bg-white/[0.06] p-6 backdrop-blur-sm">
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-blue-200"><Award size={16} /> Data Road Warrior</div>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-white">Pantau Validator Lapangan</h1>
              <p className="mt-2 max-w-2xl text-sm text-blue-100/65">Lihat daftar Road Warrior, pengajuan yang menunggu, reputasi, dan jumlah laporan lapangan yang dibuat.</p>
            </div>
            <Link href="/admin" className="rounded-xl bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-500">Kembali ke Pusat Admin</Link>
          </div>
        </section>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Stat label="Road Warrior aktif" value={warriors.length} />
          <Stat label="Pengajuan menunggu" value={pendingApplications.length} />
          <Stat label="Laporan dari Warrior" value={warriorReportCount} />
        </div>

        <BarCard title="Road Warrior Teraktif" desc="Diurutkan dari jumlah laporan lapangan, lalu reputasi." items={topWarriors} />

        <div className="grid grid-cols-1 gap-6">
          {pendingApplications.length > 0 && (
          <section className="rounded-3xl border border-amber-400/20 bg-amber-500/10 p-5 backdrop-blur-sm">
            <h2 className="mb-1 font-semibold text-white">Pengajuan Road Warrior ({pendingApplications.length})</h2>
            <p className="mb-4 text-xs text-blue-100/55">Traveler yang memenuhi syarat bisa mengajukan diri menjadi Road Warrior.</p>
            {loading ? <p className="text-sm text-blue-100">Memuat data...</p> : null}
            <div className="space-y-3">
              {slicePage(pendingApplications, appPage).map((application) => (
                <div key={application.id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="font-semibold text-white">{application.name}</p>
                  <p className="text-xs text-blue-100/60">{application.email}</p>
                  <p className="my-3 text-sm text-blue-100/75">{application.reason}</p>
                  <div className="flex gap-2">
                    <button onClick={() => setConfirmAction({ title: "Setujui Road Warrior?", message: `${application.name} akan menjadi Road Warrior aktif.`, confirmLabel: "Setujui", tone: "green", run: () => reviewWarrior(application.id, "approve") })} className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/10 px-3 py-1.5 text-xs text-emerald-100 hover:bg-emerald-500/20"><UserCheck size={13} /> Setujui</button>
                    <button onClick={() => setConfirmAction({ title: "Tolak pengajuan?", message: `Pengajuan ${application.name} akan ditolak.`, confirmLabel: "Tolak", tone: "red", run: () => reviewWarrior(application.id, "reject") })} className="inline-flex items-center gap-1 rounded-lg bg-red-500/10 px-3 py-1.5 text-xs text-red-100 hover:bg-red-500/20"><UserX size={13} /> Tolak</button>
                  </div>
                </div>
              ))}
            </div>
            <Pager page={appPage} total={pendingApplications.length} onChange={setAppPage} />
          </section>
          )}

          <section className="rounded-3xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur-sm">
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h2 className="mb-1 font-semibold text-white">Daftar Road Warrior</h2>
                <p className="text-xs text-blue-100/55">Akun yang bertugas membuat dan memvalidasi data kondisi jalan.</p>
              </div>
              <select value={sortMode} onChange={(event) => setSortMode(event.target.value as typeof sortMode)} className="rounded-xl border border-white/10 bg-indigo-950/70 px-3 py-2 text-sm text-blue-50 outline-none focus:border-blue-400/40">
                <option value="reputation">Reputasi tertinggi</option>
                <option value="reports">Laporan terbanyak</option>
                <option value="name">Nama A-Z</option>
              </select>
            </div>
            {loading ? <p className="text-sm text-blue-100">Memuat data...</p> : null}
            {!loading && sortedWarriors.length === 0 ? <p className="text-sm text-blue-100/55">Belum ada Road Warrior aktif.</p> : null}
            <div className="space-y-3">
              {slicePage(sortedWarriors, warriorPage).map((warrior) => {
                const totalReports = reports.filter((report) => report.user_id === warrior.id).length;
                return (
                  <div key={warrior.id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold text-white">{warrior.name}</p>
                        <p className="text-xs text-blue-100/60">{warrior.email}</p>
                      </div>
                      <div className="flex flex-wrap justify-end gap-2"><span className="inline-flex items-center gap-1 rounded-full border border-yellow-400/20 bg-yellow-500/10 px-3 py-1 text-xs text-yellow-100"><Star size={11} /> {warrior.reputation}</span><span className="rounded-full border border-emerald-400/20 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-100">Aktif</span></div>
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-blue-100/65">
                      <span>Reputasi: <b className="text-white">{warrior.reputation}</b></span>
                      <span>Laporan: <b className="text-white">{totalReports}</b></span>
                      <span className="col-span-2">Kota tugas: <b className="text-white">{warrior.city || "Belum diisi"}</b></span>
                      <span className="col-span-2">Bergabung: <b className="text-white">{new Date(warrior.created_at).toLocaleDateString("id-ID")}</b></span>
                    </div>
                    <button onClick={() => setConfirmAction({ title: "Hapus akses Road Warrior?", message: `${warrior.name} tidak akan bisa masuk lagi.`, confirmLabel: "Hapus akses", tone: "red", run: () => deleteWarrior(warrior.id) })} className="mt-3 inline-flex items-center gap-1 rounded-lg border border-red-400/20 bg-red-500/10 px-3 py-1.5 text-xs text-red-100 hover:bg-red-500/20"><Trash2 size={13} /> Hapus akses</button>
                  </div>
                );
              })}
            </div>
            <Pager page={warriorPage} total={sortedWarriors.length} onChange={setWarriorPage} />
          </section>

          <section className="rounded-3xl border border-sky-400/20 bg-sky-500/10 p-5 backdrop-blur-sm">
            <h2 className="mb-1 font-semibold text-white">Assign Road Warrior Langsung</h2>
            <p className="mb-4 text-xs text-blue-100/55">Superadmin dapat mengangkat Traveler aktif menjadi Road Warrior tanpa perlu menunggu pengajuan.</p>
            <AssignWarriorForm users={users} onAssigned={() => { setMessage("Pengguna berhasil diassign sebagai Road Warrior."); fetchData(); }} onError={(msg) => setError(msg)} />
          </section>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur-sm">
      <p className="mb-2 text-sm text-blue-100/70">{label}</p>
      <p className="text-3xl font-bold text-white">{value}</p>
    </div>
  );
}

function BarCard({ title, desc, items }: { title: string; desc: string; items: BarItem[] }) {
  const max = Math.max(1, ...items.map((item) => item.value));
  return (
    <section className="rounded-3xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur-sm">
      <h2 className="font-semibold text-white">{title}</h2>
      <p className="mb-4 mt-1 text-xs text-blue-100/55">{desc}</p>
      {items.length === 0 || items.every((item) => item.value === 0) ? <p className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-blue-100/55">Belum ada aktivitas Road Warrior.</p> : null}
      <div className="space-y-3">
        {items.map((item) => (
          <div key={item.label}>
            <div className="mb-1 flex justify-between gap-3 text-xs"><span className="truncate text-blue-100/70">{item.label}</span><span className="font-semibold text-white">{item.value}</span></div>
            <div className="h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-emerald-400" style={{ width: `${Math.max(8, (item.value / max) * 100)}%` }} /></div>
            {item.detail ? <p className="mt-1 text-[11px] text-blue-100/45">{item.detail}</p> : null}
          </div>
        ))}
      </div>
    </section>
  );
}

function Pager({ page, total, onChange }: { page: number; total: number; onChange: (page: number) => void }) {
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  if (totalPages <= 1) return null;
  return (
    <div className="mt-4 flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-blue-100/70">
      <span>Halaman {page} dari {totalPages}</span>
      <div className="flex gap-2">
        <button disabled={page === 1} onClick={() => onChange(Math.max(1, page - 1))} className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-2.5 py-1.5 disabled:opacity-40 hover:bg-white/10"><ChevronLeft size={13} /> Sebelumnya</button>
        <button disabled={page === totalPages} onClick={() => onChange(Math.min(totalPages, page + 1))} className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-2.5 py-1.5 disabled:opacity-40 hover:bg-white/10">Berikutnya <ChevronRight size={13} /></button>
      </div>
    </div>
  );
}

function AssignWarriorForm({ users, onAssigned, onError }: { users: User[]; onAssigned: () => void; onError: (msg: string) => void }) {
  const [selectedId, setSelectedId] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const eligibleUsers = users.filter((u) => u.role === "traveler" && u.status === "active");

  const handleAssign = async () => {
    if (!selectedId) return;
    setLoading(true);
    try {
      const res = await fetch("/api/admin/assign-warrior", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: Number(selectedId) }),
      });
      const payload = await res.json();
      if (!res.ok) { onError(payload.error || "Gagal assign."); return; }
      setSelectedId("");
      onAssigned();
    } finally {
      setLoading(false);
    }
  };

  if (eligibleUsers.length === 0) return <p className="text-sm text-blue-100/55">Tidak ada Traveler aktif yang tersedia.</p>;

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
      <select value={selectedId} onChange={(e) => setSelectedId(e.target.value)} className="flex-1 rounded-xl border border-white/10 bg-indigo-950/70 px-3 py-2.5 text-sm text-blue-50 outline-none focus:border-sky-400/40">
        <option value="">Pilih Traveler</option>
        {eligibleUsers.map((u) => <option key={u.id} value={u.id}>{u.name} — {u.city || "Kota belum diisi"} ({u.reputation} poin)</option>)}
      </select>
      <button disabled={!selectedId || loading} onClick={handleAssign} className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-500 disabled:opacity-50">
        <UserCheck size={14} /> {loading ? "Mengassign..." : "Assign sebagai Warrior"}
      </button>
    </div>
  );
}
