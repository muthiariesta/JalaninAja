"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { Award, CalendarClock, Camera, ChevronRight, FileText, MapPin, Pencil, Plus, Route, ShieldCheck, Star, Trash2, UserCircle, X } from "lucide-react";
import { authHeaders, getStoredAuth } from "@/lib/client-auth";
import CityPicker from "@/components/CityPicker";
import type { FavoriteCity, Report, TravelPlan, User, WarriorApplication } from "@/lib/db";

type ProfilePayload = {
  user: User;
  stats: { reports: number; verifiedReports: number; favorites: number; reputation: number };
  reports: Report[];
  favorites: FavoriteCity[];
  travelPlans: TravelPlan[];
  warriorApplications: WarriorApplication[];
};

type PlanForm = { originCity: string; destinationCity: string; departureDate: string; departureTime: string; note: string };

function toDateInputValue(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function todayIso() {
  return toDateInputValue(new Date());
}

function nowTime() {
  const date = new Date();
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

function countdownText(date: string) {
  const diff = new Date(date).getTime() - Date.now();
  const abs = Math.abs(diff);
  const days = Math.floor(abs / 86400000);
  const hours = Math.floor((abs % 86400000) / 3600000);
  if (diff < 0) return `berangkat ${days ? `${days} hari ` : ""}${hours} jam lalu`;
  if (days > 0) return `${days} hari ${hours} jam lagi`;
  const minutes = Math.floor((abs % 3600000) / 60000);
  return `${hours} jam ${minutes} menit lagi`;
}

export default function HomePage() {
  const [profile, setProfile] = useState<ProfilePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [planForm, setPlanForm] = useState<PlanForm>({ originCity: "Bandung", destinationCity: "Jakarta", departureDate: todayIso(), departureTime: nowTime(), note: "" });
  const [editingPlanId, setEditingPlanId] = useState<number | null>(null);

  const fetchProfile = async () => {
    setLoading(true);
    const auth = getStoredAuth();
    if (!auth) {
      setError("Masuk diperlukan untuk membuka beranda akun.");
      setLoading(false);
      return;
    }
    if (auth.user.role === "superadmin") {
      window.location.href = "/admin";
      return;
    }
    if (auth.user.role === "warrior") {
      window.location.href = "/warrior";
      return;
    }
    const response = await fetch("/api/profile", { cache: "no-store", headers: authHeaders() });
    const payload = await response.json();
    setLoading(false);
    if (!response.ok) {
      setError(payload.error || "Gagal memuat beranda.");
      return;
    }
    setProfile(payload);
  };

  useEffect(() => { fetchProfile(); }, []);

  const createPlan = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage("");
    setError("");
    const departureAt = `${planForm.departureDate}T${planForm.departureTime}`;
    const response = await fetch("/api/travel-plans", {
      method: editingPlanId ? "PATCH" : "POST",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ ...planForm, id: editingPlanId, departureAt }),
    });
    const payload = await response.json();
    if (!response.ok) {
      setError(payload.error || (editingPlanId ? "Gagal memperbarui rencana." : "Gagal membuat rencana."));
      return;
    }
    setPlanForm({ originCity: profile?.user.city || "Bandung", destinationCity: "Jakarta", departureDate: todayIso(), departureTime: nowTime(), note: "" });
    setEditingPlanId(null);
    setMessage(editingPlanId ? "Rencana perjalanan berhasil diperbarui." : "Rencana perjalanan berhasil dibuat.");
    fetchProfile();
  };

  const editPlan = (plan: TravelPlan) => {
    const date = new Date(plan.departure_at);
    setEditingPlanId(plan.id);
    setPlanForm({
      originCity: plan.origin_city,
      destinationCity: plan.destination_city,
      departureDate: toDateInputValue(date),
      departureTime: date.toTimeString().slice(0, 5),
      note: plan.note || "",
    });
    setMessage("Mode edit rencana aktif.");
  };

  const cancelEditPlan = () => {
    setEditingPlanId(null);
    setPlanForm({ originCity: profile?.user.city || "Bandung", destinationCity: "Jakarta", departureDate: todayIso(), departureTime: nowTime(), note: "" });
  };

  const deletePlan = async (id: number) => {
    setMessage("");
    setError("");
    const response = await fetch(`/api/travel-plans?id=${id}`, { method: "DELETE", headers: authHeaders() });
    const payload = await response.json();
    if (!response.ok || !payload.success) {
      setError(payload.error || "Gagal menghapus rencana.");
      return;
    }
    setMessage("Rencana perjalanan berhasil dihapus.");
    fetchProfile();
  };

  if (loading) return <div className="min-h-screen bg-city-grid py-10 text-center text-blue-100">Memuat beranda...</div>;

  if (!profile) {
    return (
      <div className="min-h-screen bg-city-grid py-10">
        <div className="mx-auto max-w-xl rounded-3xl border border-white/10 bg-white/[0.06] p-6 text-center backdrop-blur-sm">
          <UserCircle className="mx-auto mb-3 text-blue-200" />
          <h1 className="mb-2 text-2xl font-bold text-white">Beranda akun hanya untuk pengguna masuk</h1>
          <p className="mb-4 text-sm text-blue-100/65">{error || "Masuk untuk mengatur favorit, rencana perjalanan, dan laporan pribadi."}</p>
          <div className="flex justify-center gap-2">
            <Link href="/login" className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500">Masuk</Link>
            <Link href="/register" className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-blue-100 hover:bg-white/10">Daftar</Link>
          </div>
        </div>
      </div>
    );
  }

  const pendingReports = profile.reports.filter((report) => report.status === "pending").length;
  const canApplyWarrior = profile.stats.reputation >= 30;
  const latestApp = profile.warriorApplications[0];

  return (
    <div className="min-h-screen bg-city-grid py-8">
      <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
        {(message || error) ? (
          <div className={`fixed right-4 top-20 z-[120] w-[min(92vw,380px)] rounded-2xl border p-4 text-sm shadow-2xl backdrop-blur ${error ? "border-red-400/25 bg-red-500/15 text-red-100" : "border-emerald-400/25 bg-emerald-500/15 text-emerald-100"}`}>
            <button onClick={() => { setMessage(""); setError(""); }} className="float-right ml-3 rounded-lg p-1 text-white/70 hover:bg-white/10 hover:text-white">×</button>
            {error || message}
          </div>
        ) : null}

        <section className="rounded-3xl border border-white/10 bg-white/[0.06] p-6 backdrop-blur-sm">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-blue-400/20 bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-100"><Route size={14} /> Beranda Traveler</div>
              <h1 className="text-3xl font-bold text-white">Halo, {profile.user.name}</h1>
              <p className="mt-2 max-w-2xl text-sm text-blue-100/65">Kelola kota favorit, susun rencana perjalanan, dan pantau informasi yang penting untuk perjalanan kamu.</p>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Stat icon={<Star size={16} />} label="Kota favorit" value={profile.stats.favorites} />
          <Stat icon={<CalendarClock size={16} />} label="Rencana aktif" value={profile.travelPlans.length} />
          <Stat icon={<FileText size={16} />} label="Laporan menunggu" value={pendingReports} />
          <Stat icon={<Award size={16} />} label="Reputasi" value={profile.stats.reputation} />
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.25fr_.75fr]">
          <section className="rounded-3xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur-sm">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <h2 className="font-semibold text-white">Rencana Perjalanan</h2>
                <p className="text-xs text-blue-100/55">Pilih tanggal dan jam dari panel yang sudah distyling.</p>
              </div>
            </div>
            <form onSubmit={createPlan} className="mb-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Field label="Dari kota">
                  <CityPicker value={planForm.originCity} onChange={(next) => setPlanForm({ ...planForm, originCity: next })} placeholder="Kota asal" />
                </Field>
                <Field label="Ke kota">
                  <CityPicker value={planForm.destinationCity} onChange={(next) => setPlanForm({ ...planForm, destinationCity: next })} placeholder="Kota tujuan" />
                </Field>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Field label="Tanggal berangkat">
                  <input type="date" value={planForm.departureDate} onChange={(e) => setPlanForm({ ...planForm, departureDate: e.target.value })} className="field-input date-input [color-scheme:light]" />
                </Field>
                <Field label="Jam berangkat">
                  <input type="time" value={planForm.departureTime} onChange={(e) => setPlanForm({ ...planForm, departureTime: e.target.value })} className="field-input date-input [color-scheme:light]" />
                </Field>
              </div>

              <Field label="Catatan">
                <input value={planForm.note} onChange={(e) => setPlanForm({ ...planForm, note: e.target.value })} placeholder="Contoh: lewat tol, bawa jas hujan" className="field-input" />
              </Field>
              <div className="flex flex-col gap-2 sm:flex-row">
                <button className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-500">{editingPlanId ? <Pencil size={14} /> : <Plus size={14} />} {editingPlanId ? "Simpan Perubahan" : "Tambah Rencana"}</button>
                {editingPlanId ? <button type="button" onClick={cancelEditPlan} className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-blue-100 hover:bg-white/10"><X size={14} /> Batal</button> : null}
              </div>
            </form>

            {profile.travelPlans.length === 0 ? <p className="text-sm text-blue-100/55">Belum ada rencana perjalanan.</p> : (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {profile.travelPlans.map((plan) => (
                  <div key={plan.id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <div className="mb-3 flex items-start justify-between gap-3">
                      <div>
                        <div className="mb-2 flex flex-wrap gap-2 text-xs">
                          <span className="rounded-full border border-blue-400/20 bg-blue-500/10 px-2.5 py-1 text-blue-100">Dari {plan.origin_city}</span>
                          <span className="rounded-full border border-emerald-400/20 bg-emerald-500/10 px-2.5 py-1 text-emerald-100">Ke {plan.destination_city}</span>
                        </div>
                        <p className="font-semibold text-white">{new Date(plan.departure_at).toLocaleString("id-ID")}</p>
                        <p className="text-xs text-blue-100/55">{countdownText(plan.departure_at)}</p>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => editPlan(plan)} className="rounded-lg border border-blue-400/20 bg-blue-500/10 p-1.5 text-blue-100 hover:bg-blue-500/20" title="Edit rencana"><Pencil size={14} /></button>
                        <button onClick={() => deletePlan(plan.id)} className="rounded-lg border border-red-400/20 bg-red-500/10 p-1.5 text-red-200 hover:text-red-100" title="Hapus rencana"><Trash2 size={14} /></button>
                      </div>
                    </div>
                    {plan.note ? <p className="mb-3 text-sm text-blue-100/70">{plan.note}</p> : null}
                    <Link href={`/dashboard?city=${encodeURIComponent(plan.destination_city)}`} className="inline-flex items-center gap-1 text-xs text-blue-200 underline"><MapPin size={12} /> Cek cuaca tujuan</Link>
                  </div>
                ))}
              </div>
            )}
          </section>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-1">
            <section className="rounded-3xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur-sm">
              <h2 className="mb-4 flex items-center gap-2 font-semibold text-white"><Star size={16} className="text-yellow-300" /> Kota Favorit</h2>
              {profile.favorites.length === 0 ? <p className="text-sm text-blue-100/55">Belum ada favorit. Tambahkan dari Pantau Kota.</p> : (
                <div className="space-y-2">
                  {profile.favorites.map((fav) => (
                    <Link key={fav.id} href={`/dashboard?city=${encodeURIComponent(fav.city)}`} className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 p-3 hover:bg-white/10">
                      <div><p className="font-semibold text-white">{fav.city}</p><p className="text-xs text-blue-100/55">{fav.province}</p></div>
                      <ChevronRight size={15} className="text-blue-100/50" />
                    </Link>
                  ))}
                </div>
              )}
              <Link href={`/dashboard?city=${encodeURIComponent(profile.user.city || "Bandung")}`} className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 hover:bg-blue-500"><Plus size={14} /> Tambah kota favorit</Link>
            </section>

            <section className="rounded-3xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur-sm">
              <h2 className="mb-3 flex items-center gap-2 font-semibold text-white"><Camera size={16} className="text-cyan-200" /> Laporan Traveler</h2>
              <p className="mb-4 text-sm text-blue-100/65">Kirim laporan awal dengan foto. Statusnya menunggu validasi Road Warrior atau Superadmin.</p>
              <Link href={`/dashboard?city=${encodeURIComponent(profile.user.city || "Bandung")}`} className="inline-flex rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 hover:bg-blue-500">Buat laporan</Link>
            </section>

            <section className="rounded-3xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur-sm md:col-span-2 xl:col-span-1">
              <h2 className="mb-3 flex items-center gap-2 font-semibold text-white"><ShieldCheck size={16} className="text-emerald-200" /> Syarat Road Warrior</h2>
              <p className="text-sm text-blue-100/65">Kamu bisa mengajukan diri menjadi Road Warrior setelah reputasi mencapai 30 poin.</p>
              <div className="mt-3 rounded-2xl border border-white/10 bg-white/5 p-3 text-sm text-blue-100/70">Reputasi saat ini: <span className="font-semibold text-white">{profile.stats.reputation}</span> poin</div>
              <Link href="/profile" className={`mt-3 inline-flex rounded-xl px-4 py-2.5 text-sm font-semibold shadow-lg shadow-blue-500/10 ${canApplyWarrior ? "bg-blue-600 text-white hover:bg-blue-500" : "bg-blue-600/60 text-blue-50 hover:bg-blue-600"}`}>{latestApp ? "Lihat status pengajuan" : "Buka profil untuk pengajuan"}</Link>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block text-xs font-semibold text-blue-100/70">
      <span className="mb-2 block">{label}</span>
      {children}
    </label>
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
