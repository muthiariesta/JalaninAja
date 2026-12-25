"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Award, FileText, MonitorCog, Newspaper, Pencil, Save, Send, ShieldCheck, Star, Trash2, UserCircle, X } from "lucide-react";
import { authHeaders, getStoredAuth, setStoredAuth } from "@/lib/client-auth";
import ReportsList, { type ReportEditPayload } from "@/components/ReportsList";
import CityPicker from "@/components/CityPicker";
import AppToast from "@/components/AppToast";
import type { FavoriteCity, Report, TravelPlan, User, WarriorApplication, WarriorNews } from "@/lib/db";

type ProfilePayload = {
  user: User;
  stats: { reports: number; verifiedReports: number; favorites: number; reputation: number };
  reports: Report[];
  favorites: FavoriteCity[];
  travelPlans: TravelPlan[];
  warriorApplications: WarriorApplication[];
  warriorNews?: WarriorNews[];
};

const ROLE_LABEL = {
  superadmin: "Superadmin",
  warrior: "Road Warrior",
  traveler: "Traveler",
} as const;

const MIN_WARRIOR_REPUTATION = 30;

function reputationRows(reports: Report[], reputation: number) {
  const verified = reports.filter((report) => report.status === "verified").length;
  const rejected = reports.filter((report) => report.status === "rejected").length;
  const pending = reports.filter((report) => report.status === "pending").length;
  return [
    { label: "Laporan terkirim", value: reports.length ? `+${reports.length * 3}` : "0", note: `${reports.length} laporan yang pernah dibuat` },
    { label: "Laporan terverifikasi", value: verified ? `+${verified * 3}` : "0", note: `${verified} laporan sudah valid` },
    { label: "Laporan ditolak", value: rejected ? `-${rejected * 3}` : "0", note: `${rejected} laporan ditolak setelah diperiksa` },
    { label: "Total reputasi akun", value: String(reputation), note: "Nilai aktif di akun" },
  ];
}

export default function ProfilePage() {
  const [profile, setProfile] = useState<ProfilePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [reason, setReason] = useState("");
  const [reportFilter, setReportFilter] = useState<"all" | "pending" | "verified" | "rejected">("all");
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({ name: "", email: "", city: "" });
  const [editingNewsId, setEditingNewsId] = useState<number | null>(null);
  const [newsEditForm, setNewsEditForm] = useState({ city: "", title: "", body: "" });

  const latestWarriorApp = useMemo(() => profile?.warriorApplications?.[0] || null, [profile]);

  const fetchProfile = async () => {
    setLoading(true);
    const auth = getStoredAuth();
    if (!auth) {
      setError("Masuk diperlukan untuk membuka profil.");
      setLoading(false);
      return;
    }
    const response = await fetch("/api/profile", { cache: "no-store", headers: authHeaders() });
    const payload = await response.json();
    setLoading(false);
    if (!response.ok) {
      setError(payload.error || "Gagal memuat profil.");
      return;
    }
    setProfile(payload);
    setProfileForm({ name: payload.user?.name || "", email: payload.user?.email || "", city: payload.user?.city || "" });
  };

  useEffect(() => { fetchProfile(); }, []);

  const applyWarrior = async () => {
    setMessage("");
    setError("");
    if (!profile || profile.stats.reputation < MIN_WARRIOR_REPUTATION) {
      setError(`Reputasi minimal ${MIN_WARRIOR_REPUTATION} poin diperlukan untuk mengajukan Road Warrior.`);
      return;
    }
    const response = await fetch("/api/profile", {
      method: "POST",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ reason }),
    });
    const payload = await response.json();
    if (!response.ok) {
      setError(payload.error || "Gagal mengirim aplikasi.");
      return;
    }
    setReason("");
    setMessage(payload.message || "Aplikasi terkirim.");
    fetchProfile();
  };
  const editOwnReport = async (id: number, payload: ReportEditPayload) => {
    setMessage("");
    setError("");
    const response = await fetch(`/api/reports/${id}`, {
      method: "PATCH",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify(payload),
    });
    const result = await response.json();
    if (!response.ok) {
      setError(result.error || "Gagal mengedit laporan.");
      return;
    }
    setMessage(result.message || "Laporan berhasil diperbarui.");
    fetchProfile();
  };

  const deleteOwnReport = async (id: number) => {
    setMessage("");
    setError("");
    const response = await fetch(`/api/reports/${id}`, { method: "DELETE", headers: authHeaders() });
    const result = await response.json();
    if (!response.ok) {
      setError(result.error || "Gagal menghapus laporan.");
      return;
    }
    setMessage(result.message || "Laporan berhasil dihapus.");
    fetchProfile();
  };

  const saveProfile = async () => {
    setMessage("");
    setError("");
    const response = await fetch("/api/profile", {
      method: "PATCH",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify(profileForm),
    });
    const result = await response.json();
    if (!response.ok) {
      setError(result.error || "Gagal memperbarui profil.");
      return;
    }
    const auth = getStoredAuth();
    if (auth && result.data) setStoredAuth({ token: auth.token, user: result.data });
    setMessage(result.message || "Profil berhasil diperbarui.");
    setEditingProfile(false);
    fetchProfile();
  };

  const startEditNews = (item: WarriorNews) => {
    setEditingNewsId(item.id);
    setNewsEditForm({ city: item.city, title: item.title, body: item.body });
  };

  const updateNews = async () => {
    if (!editingNewsId) return;
    setMessage("");
    setError("");
    const response = await fetch(`/api/warrior-news/${editingNewsId}`, {
      method: "PATCH",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify(newsEditForm),
    });
    const result = await response.json();
    if (!response.ok) {
      setError(result.error || "Gagal mengedit berita.");
      return;
    }
    setEditingNewsId(null);
    setMessage(result.message || "Berita berhasil diperbarui.");
    fetchProfile();
  };

  const deleteNews = async (id: number) => {
    setMessage("");
    setError("");
    const response = await fetch(`/api/warrior-news/${id}`, { method: "DELETE", headers: authHeaders() });
    const result = await response.json();
    if (!response.ok) {
      setError(result.error || "Gagal menghapus berita.");
      return;
    }
    setMessage(result.message || "Berita berhasil dihapus.");
    fetchProfile();
  };


  if (loading) return <div className="min-h-screen bg-city-grid px-4 py-10 text-center text-blue-100">Memuat profil...</div>;
  if (!profile) {
    return (
      <div className="min-h-screen bg-city-grid px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-xl rounded-3xl border border-white/10 bg-white/[0.06] p-6 text-center backdrop-blur-sm">
          <UserCircle className="mx-auto mb-3 text-blue-200" />
          <h1 className="mb-2 text-2xl font-bold text-white">Profil hanya untuk pengguna masuk</h1>
          <p className="mb-4 text-sm text-blue-100/65">{error || "Masuk untuk membuka profil dan riwayat akun."}</p>
          <div className="flex justify-center gap-2">
            <Link href="/login" className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500">Masuk</Link>
            <Link href="/register" className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-blue-100 hover:bg-white/10">Daftar</Link>
          </div>
        </div>
      </div>
    );
  }

  const { user, stats } = profile;
  const isTraveler = user.role === "traveler";
  const isWarrior = user.role === "warrior";
  const isSuperadmin = user.role === "superadmin";
  const rows = reputationRows(profile.reports, stats.reputation);
  const canApplyWarrior = stats.reputation >= MIN_WARRIOR_REPUTATION;
  const filteredProfileReports = profile.reports.filter((report) => reportFilter === "all" || report.status === reportFilter);

  return (
    <div className="min-h-screen bg-city-grid py-8">
      <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
        <section className="rounded-3xl border border-white/10 bg-white/[0.06] p-6 backdrop-blur-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-blue-400/20 bg-blue-500/15">
                <UserCircle size={28} className="text-blue-200" />
              </div>
              <div>
                <div className="mb-1 flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-bold text-white">Profil Akun</h1>
                  <span className="rounded-full border border-emerald-400/20 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-200">{ROLE_LABEL[user.role]}</span>
                </div>
                <p className="text-sm text-blue-100/60">{user.name} · {user.email}</p>
              </div>
            </div>
            {isSuperadmin ? <Link href="/admin" className="self-start rounded-xl bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-500 sm:self-auto">Buka Pusat Admin</Link> : null}
            {isWarrior ? <Link href="/warrior" className="self-start rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500 sm:self-auto">Buka Posko Warrior</Link> : null}
            {isTraveler ? <Link href="/home" className="self-start rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500 sm:self-auto">Buka Beranda Saya</Link> : null}
          </div>
        </section>

        <section className="rounded-3xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur-sm">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-semibold text-white">Data Akun</h2>
              <p className="text-xs text-blue-100/55">Nama, email, dan kota domisili yang tampil di riwayat laporan.</p>
            </div>
            <button onClick={() => setEditingProfile((current) => !current)} className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/25 bg-cyan-500/10 px-3 py-2 text-xs font-semibold text-cyan-100 hover:bg-cyan-500/20">
              {editingProfile ? <X size={13} /> : <Pencil size={13} />} {editingProfile ? "Batal" : "Edit profil"}
            </button>
          </div>
          {editingProfile ? (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <input value={profileForm.name} onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })} className="field-input" placeholder="Nama" />
              <input value={profileForm.email} onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })} className="field-input" placeholder="Email" />
              <CityPicker value={profileForm.city} onChange={(next) => setProfileForm({ ...profileForm, city: next })} placeholder="Kota domisili" />
              <button onClick={saveProfile} className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 md:w-max"><Save size={14} /> Simpan profil</button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <Info label="Nama" value={user.name} />
              <Info label="Email" value={user.email} />
              <Info label="Kota domisili" value={user.city || "Belum diisi"} />
            </div>
          )}
        </section>

        <AppToast message={message} error={error} onClose={() => { setMessage(""); setError(""); }} />


        {!isTraveler ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <Stat icon={<FileText size={16} />} label="Laporan" value={stats.reports} />
            <Stat icon={<Award size={16} />} label="Terverifikasi" value={stats.verifiedReports} />
            <Stat icon={<Star size={16} />} label="Favorit" value={isSuperadmin ? 0 : stats.favorites} />
            <Stat icon={<Award size={16} />} label="Reputasi" value={stats.reputation} />
          </div>
        ) : (
          <section className="rounded-3xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur-sm">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm text-blue-100/60">Reputasi Traveler</p>
                <p className="text-3xl font-bold text-white">{stats.reputation} poin</p>
              </div>
              <p className="max-w-xl text-sm text-blue-100/65">Statistik ringkas seperti favorit, rencana, dan laporan aktif ditampilkan di Beranda Saya. Profil ini fokus pada riwayat akun dan status laporan.</p>
            </div>
          </section>
        )}

        <section className="rounded-3xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur-sm">
          <div className="mb-4 flex items-center gap-2 text-white font-semibold">
            {isSuperadmin ? <MonitorCog size={16} className="text-blue-200" /> : isWarrior ? <ShieldCheck size={16} className="text-emerald-200" /> : <UserCircle size={16} className="text-blue-200" />}
            Ringkasan Peran
          </div>
          <p className="text-sm leading-relaxed text-blue-100/70">
            {isSuperadmin
              ? "Superadmin berfokus pada pemantauan akun, persetujuan pengguna, data Road Warrior, dan keputusan moderasi. Fitur perjalanan pribadi tidak ditampilkan untuk menjaga fokus pengelolaan sistem."
              : isWarrior
                ? "Road Warrior berfokus pada validasi laporan radius sekitar, bukti lapangan, dan laporan yang langsung terverifikasi. Favorit dan rencana perjalanan tidak menjadi menu utama."
                : "Traveler berfokus pada perjalanan pribadi, kota favorit, rencana perjalanan, voting laporan, dan laporan komunitas yang dapat dilengkapi foto."}
          </p>
        </section>

        {isTraveler ? (
          <section className="rounded-3xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur-sm">
            <div className="mb-4 flex items-center gap-2 text-white font-semibold"><Award size={16} className="text-violet-200" /> Riwayat Poin Reputasi</div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {rows.map((row) => (
                <div key={row.label} className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 p-3">
                  <div><p className="font-semibold text-white">{row.label}</p><p className="text-xs text-blue-100/55">{row.note}</p></div>
                  <span className="text-sm font-bold text-blue-100">{row.value}</span>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {isTraveler ? (
          <section className="rounded-3xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur-sm">
            <div className="mb-4 flex items-center gap-2 text-white font-semibold"><Send size={16} className="text-cyan-200" /> Ajukan Jadi Road Warrior</div>
            <p className="mb-3 text-sm text-blue-100/65">Syarat pengajuan: reputasi minimal {MIN_WARRIOR_REPUTATION} poin dan alasan yang jelas tentang area yang sering kamu pantau.</p>
            <div className={`mb-3 rounded-xl border p-3 text-xs ${canApplyWarrior ? "border-emerald-400/20 bg-emerald-500/10 text-emerald-100" : "border-yellow-400/20 bg-yellow-500/10 text-yellow-100"}`}>
              Reputasi kamu saat ini {stats.reputation} poin. {canApplyWarrior ? "Kamu sudah bisa mengajukan Road Warrior." : `Butuh ${MIN_WARRIOR_REPUTATION - stats.reputation} poin lagi untuk mengajukan.`}
            </div>
            {latestWarriorApp ? <p className="mb-3 rounded-xl border border-white/10 bg-white/5 p-3 text-xs text-blue-100/70">Status aplikasi terakhir: {latestWarriorApp.status === "pending" ? "menunggu" : latestWarriorApp.status === "approved" ? "disetujui" : "ditolak"}</p> : null}
            <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={4} placeholder="Alasan menjadi Warrior" className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white outline-none focus:border-blue-400/40" />
            <button disabled={!canApplyWarrior} onClick={applyWarrior} className="mt-3 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-45">Kirim Aplikasi</button>
          </section>
        ) : null}

        {isWarrior ? (
          <section className="rounded-3xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur-sm">
            <div className="mb-4 flex items-center gap-2 text-white font-semibold"><Newspaper size={16} className="text-cyan-200" /> Riwayat Berita Road Warrior</div>
            {profile.warriorNews?.length ? (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {profile.warriorNews.map((item) => (
                  <div key={item.id} className={`rounded-2xl border p-4 ${item.deleted_at ? "border-red-400/20 bg-red-500/10" : "border-white/10 bg-white/5"}`}>
                    {editingNewsId === item.id ? (
                      <div className="space-y-2">
                        <input value={newsEditForm.title} onChange={(e) => setNewsEditForm({ ...newsEditForm, title: e.target.value })} className="field-input" placeholder="Judul berita" />
                        <textarea value={newsEditForm.body} onChange={(e) => setNewsEditForm({ ...newsEditForm, body: e.target.value })} rows={3} className="field-input" placeholder="Isi berita" />
                        <div className="flex gap-2">
                          <button onClick={updateNews} className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500">Simpan</button>
                          <button onClick={() => setEditingNewsId(null)} className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-blue-100 hover:bg-white/10">Batal</button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="mb-2 flex items-start justify-between gap-3">
                          <div>
                            <p className="font-semibold text-white">{item.title}</p>
                            <p className="text-xs text-blue-100/55">{item.city} · {new Date(item.created_at).toLocaleString("id-ID")}</p>
                          </div>
                          {item.deleted_at ? <span className="rounded-full bg-red-500/15 px-2 py-1 text-[11px] text-red-100">Dihapus</span> : <div className="flex gap-1"><button onClick={() => startEditNews(item)} className="rounded-lg border border-blue-400/20 bg-blue-500/10 p-1.5 text-blue-100 hover:bg-blue-500/20" title="Edit berita"><Pencil size={13} /></button><button onClick={() => deleteNews(item.id)} className="rounded-lg border border-red-400/20 bg-red-500/10 p-1.5 text-red-200 hover:bg-red-500/20" title="Hapus berita"><Trash2 size={13} /></button></div>}
                        </div>
                        <p className="text-sm leading-relaxed text-blue-100/70">{item.body}</p>
                      </>
                    )}
                  </div>
                ))}
              </div>
            ) : <p className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-blue-100/60">Belum ada berita yang kamu ajukan.</p>}
          </section>
        ) : null}

        {isTraveler ? (
          <section className="rounded-3xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur-sm">
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <div className="flex items-center gap-2 text-white font-semibold"><FileText size={16} className="text-blue-200" /> Riwayat Lengkap Laporan</div>
                <p className="mt-1 text-xs text-blue-100/55">Traveler bisa mengedit atau menghapus laporan pribadi selama masih menunggu verifikasi.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {[
                  { value: "all", label: "Semua" },
                  { value: "pending", label: "Belum diverifikasi" },
                  { value: "verified", label: "Sudah diverifikasi" },
                  { value: "rejected", label: "Ditolak" },
                ].map((item) => (
                  <button key={item.value} onClick={() => setReportFilter(item.value as typeof reportFilter)} className={`rounded-full border px-3 py-1.5 text-xs ${reportFilter === item.value ? "border-blue-300/30 bg-blue-500/25 text-blue-100" : "border-white/10 bg-white/5 text-blue-100/75 hover:bg-white/10"}`}>{item.label}</button>
                ))}
              </div>
            </div>
            <ReportsList
              reports={filteredProfileReports}
              city="akun ini"
              pageSize={5}
              onEditReport={editOwnReport}
              onDeleteReport={deleteOwnReport}
              canManageReport={(report) => isTraveler && report.user_id === user.id && report.status === "pending"}
            />
          </section>
        ) : null}
      </div>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return <div className="rounded-2xl border border-white/10 bg-white/5 p-3"><p className="text-xs text-blue-100/50">{label}</p><p className="mt-1 truncate text-sm font-semibold text-white">{value}</p></div>;
}

function Stat({ label, value, icon }: { label: string; value: number; icon: ReactNode }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur-sm">
      <div className="mb-2 flex items-center gap-2 text-sm text-blue-100/70">{icon}{label}</div>
      <p className="text-3xl font-bold text-white">{value}</p>
    </div>
  );
}
