"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { ArrowRight, CalendarClock, ChevronRight, FileClock, Pencil, Plus, Star, Trash2, Trophy } from "lucide-react";
import PlanForm from "@/components/account/PlanForm";
import ReputationCard from "@/components/account/ReputationCard";
import PageHeader, { Sheet } from "@/components/layout/PageHeader";
import RoleGate from "@/components/layout/RoleGate";
import ReportDialog from "@/components/reports/ReportDialog";
import Button, { ButtonLink } from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Dialog from "@/components/ui/Dialog";
import EmptyState from "@/components/ui/EmptyState";
import { PageSkeleton } from "@/components/ui/Skeleton";
import StatRow from "@/components/ui/StatRow";
import { useConfirm } from "@/hooks/useConfirm";
import { useLoad } from "@/hooks/useLoad";
import { useNotice } from "@/hooks/useNotice";
import { api } from "@/lib/api";
import type { FavoriteCity, Report, TravelPlan, User, WarriorApplication } from "@/lib/db";
import { countdown, formatDateTime } from "@/lib/format";
import { MIN_WARRIOR_REPUTATION } from "@/lib/roles";

type Profile = { user: User; stats: { favorites: number; reputation: number }; reports: Report[]; favorites: FavoriteCity[]; travelPlans: TravelPlan[]; warriorApplications: WarriorApplication[] };

function Home({ user }: { user: User }) {
  const notice = useNotice();
  const confirm = useConfirm();
  const loader = useCallback(async () => ({ ...(await api<Profile>("/api/profile")), now: Date.now() }), []);
  const { data, loading, reload } = useLoad(loader, notice.fail);
  const [planOpen, setPlanOpen] = useState(false);
  const [editing, setEditing] = useState<TravelPlan | null>(null);
  const [reporting, setReporting] = useState(false);
  const city = user.city || "Bandung";

  if (loading) return <PageSkeleton />;
  if (!data) return <><EmptyState art="peta" title="Beranda belum bisa dimuat" action={<Button onClick={reload}>Muat ulang</Button>} className="py-16" />{notice.view}</>;

  const pending = data.reports.filter((report) => report.status === "pending").length;
  const openPlan = (plan: TravelPlan | null) => { setEditing(plan); setPlanOpen(true); };
  const removePlan = (plan: TravelPlan) => confirm.ask({
    title: "Hapus rencana ini?", message: `Rencana ${plan.origin_city} ke ${plan.destination_city} akan dihapus.`, action: "Hapus rencana", tone: "danger",
    run: async () => { try { await api(`/api/travel-plans?id=${plan.id}`, { method: "DELETE" }); notice.ok("Rencana dihapus."); await reload(); } catch (error) { notice.fail(error); } },
  });

  return (
    <>
      <PageHeader title={`Halo, ${data.user.name.split(" ")[0]}`} description="Mau jalan ke mana hari ini?" action={<><ButtonLink href={`/dashboard?city=${encodeURIComponent(city)}`}>Cek {city}</ButtonLink><Button variant="outline" onClick={() => setReporting(true)}>Lapor jalan</Button></>} />
      <Sheet>
        <StatRow stats={[
          { label: "Kota favorit", value: data.stats.favorites, icon: <Star size={20} />, tone: "yellow" },
          { label: "Rencana perjalanan", value: data.travelPlans.length, icon: <CalendarClock size={20} /> },
          { label: "Laporan menunggu", value: pending, icon: <FileClock size={20} />, tone: "red" },
          { label: "Poin reputasi", value: data.stats.reputation, icon: <Trophy size={20} />, tone: "green" },
        ]} />
        <div className="grid items-start gap-5 md:gap-6 lg:grid-cols-[minmax(0,1fr)_24rem]">
          <Card title="Rencana perjalanan" action={<Button variant="soft" onClick={() => openPlan(null)} icon={<Plus size={18} />}>Tambah</Button>}>
            {data.travelPlans.length ? (
              <ul className="divide-y divide-line">
                {data.travelPlans.map((plan) => (
                  <li key={plan.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 py-4 first:pt-0 last:pb-0">
                    <div className="min-w-0 flex-1 basis-60">
                      <p className="flex flex-wrap items-center gap-x-2 text-lg font-bold">{plan.origin_city}<ArrowRight size={17} className="text-ink-3" aria-label="ke" />{plan.destination_city}</p>
                      <p className="text-sm text-ink-2">{formatDateTime(plan.departure_at)}. {countdown(plan.departure_at, data.now)}</p>
                      {plan.note ? <p className="mt-1 text-sm">{plan.note}</p> : null}
                    </div>
                    <div className="flex gap-1">
                      <ButtonLink href={`/dashboard?city=${encodeURIComponent(plan.destination_city)}`} variant="outline">Cek tujuan</ButtonLink>
                      <Button variant="ghost" size="icon" aria-label={`Edit rencana ke ${plan.destination_city}`} onClick={() => openPlan(plan)} icon={<Pencil size={17} />} />
                      <Button variant="ghost" size="icon" aria-label={`Hapus rencana ke ${plan.destination_city}`} onClick={() => removePlan(plan)} icon={<Trash2 size={17} />} />
                    </div>
                  </li>
                ))}
              </ul>
            ) : <EmptyState art="rencana" title="Belum ada rencana" action={<Button onClick={() => openPlan(null)}>Buat rencana</Button>}>Simpan tujuan dan jam berangkat, lalu cek kondisinya menjelang jalan.</EmptyState>}
          </Card>

          <div className="space-y-5 md:space-y-6">
            <Card title="Kota favorit" action={data.favorites.length ? <Link href="/favorites" className="flex min-h-11 items-center text-sm font-semibold text-brand-deep hover:underline">Kelola</Link> : null}>
              {data.favorites.length ? (
                <ul className="-mx-2">
                  {data.favorites.map((item) => (
                    <li key={item.id}><Link href={`/dashboard?city=${encodeURIComponent(item.city)}`} className="flex min-h-14 items-center justify-between rounded-control px-2 hover:bg-canvas"><span><b className="block">{item.city}</b><span className="text-sm text-ink-2">{item.province}</span></span><ChevronRight size={18} className="text-ink-3" /></Link></li>
                  ))}
                </ul>
              ) : <EmptyState art="favorit" title="Belum ada kota favorit" className="py-0">Tekan tombol bintang di Pantau Kota supaya cepat dibuka lagi.</EmptyState>}
            </Card>
            <ReputationCard reputation={data.stats.reputation}>
              {data.warriorApplications[0] || data.stats.reputation >= MIN_WARRIOR_REPUTATION ? <ButtonLink href="/profile#ajukan" variant="soft" className="mt-4 w-full">{data.warriorApplications[0] ? "Lihat status pengajuan" : "Ajukan diri"}</ButtonLink> : null}
            </ReputationCard>
          </div>
        </div>
      </Sheet>
      <Dialog open={planOpen} onClose={() => setPlanOpen(false)} title={editing ? "Edit rencana" : "Rencana baru"}>
        <PlanForm plan={editing} homeCity={city} onSaved={(message) => { setPlanOpen(false); notice.ok(message); void reload(); }} />
      </Dialog>
      <ReportDialog open={reporting} onClose={() => setReporting(false)} city={city} onSent={(message) => { notice.ok(message); void reload(); }} />
      {confirm.view}
      {notice.view}
    </>
  );
}

export default function HomePage() {
  return <RoleGate allow={["traveler"]}>{(user) => <Home key={user.id} user={user} />}</RoleGate>;
}
