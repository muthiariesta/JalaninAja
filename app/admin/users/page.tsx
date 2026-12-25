"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Search, ShieldCheck, Star, Trash2, UserCheck, Users, UserX } from "lucide-react";
import { authHeaders, getStoredAuth } from "@/lib/client-auth";
import type { User } from "@/lib/db";

const PAGE_SIZE = 8;

type FilterStatus = "all" | User["status"];
type SortMode = "newest" | "reputation" | "name";
type BarItem = { label: string; value: number };

function statusLabel(status: User["status"]) {
  if (status === "active") return "Aktif";
  if (status === "pending") return "Menunggu";
  if (status === "deleted") return "Dihapus";
  return "Ditolak";
}

function slicePage<T>(items: T[], page: number) {
  return items.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<FilterStatus>("all");
  const [sortMode, setSortMode] = useState<SortMode>("reputation");
  const [page, setPage] = useState(1);
  const [confirmAction, setConfirmAction] = useState<null | { title: string; message: string; confirmLabel: string; tone?: "red" | "green"; run: () => void | Promise<void> }>(null);
  const currentUser = getStoredAuth()?.user || null;

  const fetchUsers = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/users?status=all", { cache: "no-store", headers: authHeaders() });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Gagal memuat data pengguna.");
      setUsers((payload.data || []).filter((user: User) => user.role === "traveler"));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat data pengguna.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);
  useEffect(() => { setPage(1); }, [search, statusFilter, sortMode]);

  const filteredUsers = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return users
      .filter((user) => {
        const matchKeyword = !keyword || user.name.toLowerCase().includes(keyword) || user.email.toLowerCase().includes(keyword) || (user.city || "").toLowerCase().includes(keyword);
        const matchStatus = statusFilter === "all" || user.status === statusFilter;
        return matchKeyword && matchStatus;
      })
      .sort((a, b) => {
        if (sortMode === "reputation") return b.reputation - a.reputation || a.name.localeCompare(b.name);
        if (sortMode === "name") return a.name.localeCompare(b.name);
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      });
  }, [search, sortMode, statusFilter, users]);

  const statusItems = useMemo<BarItem[]>(() => [
    { label: "Aktif", value: users.filter((user) => user.status === "active").length },
    { label: "Menunggu", value: users.filter((user) => user.status === "pending").length },
    { label: "Ditolak", value: users.filter((user) => user.status === "rejected").length },
    { label: "Dihapus", value: users.filter((user) => user.status === "deleted").length },
  ], [users]);

  const pendingUsers = useMemo(() => filteredUsers.filter((u) => u.status === "pending"), [filteredUsers]);

  const cityItems = useMemo<BarItem[]>(() => {
    const counts = new Map<string, number>();
    users.forEach((user) => counts.set(user.city || "Belum diisi", (counts.get(user.city || "Belum diisi") || 0) + 1));
    return Array.from(counts.entries()).map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value).slice(0, 6);
  }, [users]);

  const reviewUser = async (id: number, action: "approve" | "reject") => {
    setError("");
    setMessage("");
    const response = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ id, action }),
    });
    const payload = await response.json();
    if (!response.ok) return setError(payload.error || "Gagal meninjau pengguna.");
    setMessage(action === "approve" ? "Pengguna disetujui." : "Pengguna ditolak.");
    fetchUsers();
  };

  const deleteUser = async (id: number) => {
    setError("");
    setMessage("");
    const response = await fetch(`/api/admin/users?id=${id}`, { method: "DELETE", headers: authHeaders() });
    const payload = await response.json();
    if (!response.ok) return setError(payload.error || "Gagal menghapus pengguna.");
    setMessage(payload.message || "Akses pengguna dihapus.");
    fetchUsers();
  };

  if (currentUser?.role !== "superadmin" && !loading) {
    return (
      <div className="min-h-screen bg-city-grid px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-xl rounded-3xl border border-white/10 bg-white/[0.06] p-6 text-center text-blue-100 backdrop-blur-sm">
          <ShieldCheck className="mx-auto mb-3 text-blue-200" />
          <h1 className="mb-2 text-2xl font-bold text-white">Akses dibatasi</h1>
          <p className="mb-4 text-sm text-blue-100/65">Data pengguna hanya bisa dibuka oleh Superadmin.</p>
          <Link href="/login" className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500">Masuk</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-city-grid py-8">
      <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
        {(message || error) ? (
          <div className={`fixed right-4 top-20 z-[120] w-[min(92vw,380px)] rounded-2xl border p-4 text-sm shadow-2xl backdrop-blur ${error ? "border-red-400/20 bg-red-500/15 text-red-100" : "border-emerald-400/20 bg-emerald-500/15 text-emerald-100"}`}>
            <button onClick={() => { setMessage(""); setError(""); }} className="float-right ml-3 text-white/70 hover:text-white">×</button>
            {error || message}
          </div>
        ) : null}

        <section className="rounded-3xl border border-white/10 bg-white/[0.06] p-6 backdrop-blur-sm">
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-blue-200"><Users size={16} /> Data Traveler</div>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-white">Kelola Akun Traveler</h1>
              <p className="mt-2 max-w-2xl text-sm text-blue-100/65">Halaman ini hanya menampilkan konsumen platform. Data Road Warrior berada di menu Data Warrior.</p>
            </div>
            <Link href="/admin" className="inline-flex w-max items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-500"><ChevronLeft size={15} /> Kembali ke Pusat Admin</Link>
          </div>
        </section>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <BarCard title="Status Traveler" desc="Akun Traveler aktif, menunggu persetujuan, ditolak, dan dihapus." items={statusItems} />
          <BarCard title="Sebaran Kota Traveler" desc="Distribusi Traveler berdasarkan kota domisili." items={cityItems} />
        </div>

        {pendingUsers.length > 0 && (
          <section className="rounded-3xl border border-amber-400/20 bg-amber-500/10 p-5 backdrop-blur-sm">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-amber-100"><UserCheck size={15} /> Menunggu Persetujuan ({pendingUsers.length})</div>
            <div className="space-y-3">
              {pendingUsers.map((user) => (
                <div key={user.id} className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-slate-950/30 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-semibold text-white">{user.name}</p>
                    <p className="text-xs text-blue-100/60">{user.email} · {user.city || "Kota belum diisi"}</p>
                    <p className="mt-1 text-[11px] text-blue-100/45">Daftar {new Date(user.created_at).toLocaleString("id-ID")}</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => setConfirmAction({ title: "Setujui Traveler", message: `Setujui akun ${user.name}?`, confirmLabel: "Setujui", tone: "green", run: () => reviewUser(user.id, "approve") })} className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500"><UserCheck size={13} /> Setujui</button>
                    <button onClick={() => setConfirmAction({ title: "Tolak Traveler", message: `Tolak akun ${user.name}?`, confirmLabel: "Tolak", tone: "red", run: () => reviewUser(user.id, "reject") })} className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-500"><UserX size={13} /> Tolak</button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}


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

        <section className="rounded-3xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur-sm">
          <div className="mb-4 grid grid-cols-1 gap-3 lg:grid-cols-[1fr_180px_190px]">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-blue-100/45" size={16} />
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari pengguna" className="w-full rounded-xl border border-white/10 bg-white/5 py-2.5 pl-10 pr-3 text-sm text-blue-50 placeholder:text-blue-100/40 outline-none focus:border-blue-400/40" />
            </div>
            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as FilterStatus)} className="rounded-xl border border-white/10 bg-indigo-950/70 px-3 py-2.5 text-sm text-blue-50 outline-none focus:border-blue-400/40">
              <option value="all">Semua status</option>
              <option value="active">Aktif</option>
              <option value="pending">Menunggu</option>
              <option value="rejected">Ditolak</option>
              <option value="deleted">Dihapus</option>
            </select>
            <select value={sortMode} onChange={(event) => setSortMode(event.target.value as SortMode)} className="rounded-xl border border-white/10 bg-indigo-950/70 px-3 py-2.5 text-sm text-blue-50 outline-none focus:border-blue-400/40">
              <option value="reputation">Reputasi tertinggi</option>
              <option value="newest">Terbaru daftar</option>
              <option value="name">Nama A-Z</option>
            </select>
          </div>

          {loading ? <p className="rounded-2xl border border-white/10 bg-white/5 p-5 text-sm text-blue-100">Memuat data...</p> : null}
          {!loading && filteredUsers.length === 0 ? <p className="rounded-2xl border border-white/10 bg-white/5 p-5 text-sm text-blue-100/60">Tidak ada Traveler yang sesuai filter.</p> : null}

          <div className="space-y-3">
            {slicePage(filteredUsers, page).map((user) => (
              <div key={user.id} className={`rounded-2xl border p-4 ${user.status === "deleted" ? "border-red-400/20 bg-red-500/10" : "border-white/10 bg-white/5"}`}>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="font-semibold text-white">{user.name}</p>
                    <p className="text-xs text-blue-100/60">{user.email}</p>
                    <p className="mt-2 text-xs text-blue-100/55">Kota {user.city || "Belum diisi"} · Daftar {new Date(user.created_at).toLocaleString("id-ID")} · Reputasi {user.reputation}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full border border-yellow-400/20 bg-yellow-500/10 px-3 py-1 text-xs text-yellow-100"><Star size={11} /> {user.reputation}</span>
                    <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-blue-100">{statusLabel(user.status)}</span>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {user.status === "pending" ? (
                    <>
                      <button onClick={() => setConfirmAction({ title: "Setujui pendaftaran?", message: `${user.name} akan mendapat akses Traveler aktif.`, confirmLabel: "Setujui", tone: "green", run: () => reviewUser(user.id, "approve") })} className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/10 px-3 py-1.5 text-xs text-emerald-100 hover:bg-emerald-500/20"><UserCheck size={13} /> Setujui</button>
                      <button onClick={() => setConfirmAction({ title: "Tolak pendaftaran?", message: `${user.name} tidak akan bisa masuk ke platform.`, confirmLabel: "Tolak", tone: "red", run: () => reviewUser(user.id, "reject") })} className="inline-flex items-center gap-1 rounded-lg bg-red-500/10 px-3 py-1.5 text-xs text-red-100 hover:bg-red-500/20"><UserX size={13} /> Tolak</button>
                    </>
                  ) : null}
                  {user.status !== "deleted" ? <button onClick={() => setConfirmAction({ title: "Hapus akses pengguna?", message: `${user.name} akan kehilangan akses login.`, confirmLabel: "Hapus akses", tone: "red", run: () => deleteUser(user.id) })} className="inline-flex items-center gap-1 rounded-lg border border-red-400/20 bg-red-500/10 px-3 py-1.5 text-xs text-red-100 hover:bg-red-500/20"><Trash2 size={13} /> Hapus akses</button> : null}
                </div>
              </div>
            ))}
          </div>
          <Pager page={page} total={filteredUsers.length} onChange={setPage} />
        </section>
      </div>
    </div>
  );
}

function BarCard({ title, desc, items }: { title: string; desc: string; items: BarItem[] }) {
  const max = Math.max(1, ...items.map((item) => item.value));
  const total = items.reduce((sum, item) => sum + item.value, 0);
  return (
    <div className="rounded-3xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur-sm">
      <h2 className="font-semibold text-white">{title}</h2>
      <p className="mb-4 mt-1 text-xs text-blue-100/55">{desc}</p>
      {total === 0 ? <p className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-blue-100/55">Belum ada data.</p> : null}
      <div className="space-y-3">
        {items.map((item) => (
          <div key={item.label}>
            <div className="mb-1 flex justify-between text-xs"><span className="text-blue-100/70">{item.label}</span><span className="font-semibold text-white">{item.value}</span></div>
            <div className="h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-300" style={{ width: `${Math.max(8, (item.value / max) * 100)}%` }} /></div>
          </div>
        ))}
      </div>
    </div>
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
