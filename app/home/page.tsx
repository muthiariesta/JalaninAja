"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { ChevronRight, Plus } from "@/components/ui/icons";
import PlanForm from "@/components/account/PlanForm";
import PlanTicket from "@/components/account/PlanTicket";
import ReputationCard from "@/components/account/ReputationCard";
import { SceneHeader, Sheet } from "@/components/layout/PageHeader";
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

  const hour = new Date(data.now).getHours();
  const pending = data.reports.filter((report) => report.status === "pending").length;
  const openPlan = (plan: TravelPlan | null) => { setEditing(plan); setPlanOpen(true); };
  const removePlan = (plan: TravelPlan) => confirm.ask({
    title: "Hapus rencana ini?", message: `Rencana ${plan.origin_city} ke ${plan.destination_city} akan dihapus.`, action: "Hapus rencana", tone: "danger",
    run: async () => { try { await api(`/api/travel-plans?id=${plan.id}`, { method: "DELETE" }); notice.ok("Rencana dihapus."); await reload(); } catch (error) { notice.fail(error); } },
  });

  return (
    <>
      <SceneHeader scene={hour < 6 || hour >= 18 ? "malam" : "cerah"} title={`Halo, ${data.user.name.split(" ")[0]}`} description="Mau jalan ke mana hari ini?" action={<><ButtonLink href={`/dashboard?city=${encodeURIComponent(city)}`}>Cek {city}</ButtonLink><Button variant="outline" onClick={() => setReporting(true)}>Lapor jalan</Button></>} />
      <Sheet raised>
        <StatRow stats={[
          { label: "Kota favorit", value: data.stats.favorites, art: "bintang", tint: "sun" },
          { label: "Rencana perjalanan", value: data.travelPlans.length, art: "koper", tint: "coral" },
          { label: "Laporan menunggu", value: pending, art: "papan", tint: "sky" },
          { label: "Poin reputasi", value: data.stats.reputation, art: "piala", tint: "mint" },
        ]} />
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_24rem]">
          <Card fill tint="coral" art="koper" title="Rencana perjalanan" action={<Button variant="soft" onClick={() => openPlan(null)} icon={<Plus size={18} />}>Tambah</Button>}>
            {data.travelPlans.length ? (
              <ul className="grid gap-4 xl:grid-cols-2">
                {data.travelPlans.map((plan) => <li key={plan.id}><PlanTicket plan={plan} now={data.now} onEdit={() => openPlan(plan)} onDelete={() => removePlan(plan)} /></li>)}
              </ul>
            ) : <EmptyState art="rencana" title="Belum ada rencana" action={<Button onClick={() => openPlan(null)}>Buat rencana</Button>}>Simpan tujuan dan jam berangkat, lalu cek kondisinya menjelang jalan.</EmptyState>}
          </Card>

          <div className="flex flex-col gap-8">
            <Card fill tint="sun" art="bintang" title="Kota favorit" action={data.favorites.length ? <Link href="/favorites" className="flex min-h-11 items-center text-sm font-semibold text-brand-deep hover:underline">Kelola</Link> : null}>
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
