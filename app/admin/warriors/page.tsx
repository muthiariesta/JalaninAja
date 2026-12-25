"use client";

import { useMemo, useState } from "react";
import PersonRow from "@/components/admin/PersonRow";
import { useReview } from "@/components/admin/useReview";
import PageHeader, { Sheet } from "@/components/layout/PageHeader";
import RoleGate from "@/components/layout/RoleGate";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import { Field, Select } from "@/components/ui/Field";
import Pager, { pageOf } from "@/components/ui/Pager";
import { PageSkeleton } from "@/components/ui/Skeleton";
import StatRow from "@/components/ui/StatRow";
import { useLoad } from "@/hooks/useLoad";
import { useNotice } from "@/hooks/useNotice";
import { api } from "@/lib/api";
import type { Report, User, WarriorApplication } from "@/lib/db";
import { formatDate } from "@/lib/format";

const SIZE = 6;
type Row = User & { reports: number };
const SORT = {
  reputation: (a: Row, b: Row) => b.reputation - a.reputation,
  reports: (a: Row, b: Row) => b.reports - a.reports || b.reputation - a.reputation,
  name: (a: Row, b: Row) => a.name.localeCompare(b.name),
};
const loadWarriors = async () => {
  const [users, applications, reports] = await Promise.all([
    api<{ data: User[] }>("/api/admin/users?status=all"),
    api<{ data: WarriorApplication[] }>("/api/admin/warrior-applications?status=all"),
    api<{ data: Report[] }>("/api/reports?status=all"),
  ]);
  return { users: users.data, applications: applications.data, reports: reports.data };
};

function Warriors() {
  const notice = useNotice();
  const { data, loading, reload } = useLoad(loadWarriors, notice.fail);
  const review = useReview(notice, reload);
  const [sort, setSort] = useState<keyof typeof SORT>("reputation");
  const [page, setPage] = useState(1);
  const [candidate, setCandidate] = useState("");

  const warriors = useMemo<Row[]>(() => (data?.users || [])
    .filter((user) => user.role === "warrior" && user.status === "active")
    .map((user) => ({ ...user, reports: data!.reports.filter((report) => report.user_id === user.id).length }))
    .sort(SORT[sort]), [data, sort]);

  if (loading) return <PageSkeleton />;
  const waiting = (data?.applications || []).filter((application) => application.status === "pending");
  const travelers = (data?.users || []).filter((user) => user.role === "traveler" && user.status === "active");
  const promote = async () => {
    const user = travelers.find((item) => item.id === Number(candidate));
    if (!user) return;
    await review.act(() => api("/api/admin/assign-warrior", { method: "POST", body: { userId: user.id } }), `${user.name} sekarang Road Warrior.`);
    setCandidate("");
  };

  return (
    <>
      <PageHeader tint="sun" art={["helm", "perisai", "piala"]} title="Road Warrior" description="Relawan yang memeriksa laporan di kotanya masing-masing." />
      <Sheet>
        <StatRow stats={[
          { label: "Road Warrior aktif", value: warriors.length, art: "helm", tint: "sky" },
          { label: "Pengajuan menunggu", value: waiting.length, art: "orang", tint: "coral" },
          { label: "Laporan mereka", value: warriors.reduce((sum, user) => sum + user.reports, 0), art: "papan", tint: "mint" },
        ]} />
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="min-w-0 space-y-8">
            {waiting.length ? (
              <Card tint="coral" art="orang" title="Pengajuan baru">
                <ul className="divide-y divide-line">{waiting.map((item) => <PersonRow key={item.id} name={item.name} meta={item.email} note={item.reason}>{review.review("/api/admin/warrior-applications", item.id, item.name)}</PersonRow>)}</ul>
              </Card>
            ) : null}
            <Card tint="sun" art="helm" title="Daftar Road Warrior" action={<Select aria-label="Urutkan" value={sort} onChange={(event) => { setSort(event.target.value as keyof typeof SORT); setPage(1); }} className="w-52"><option value="reputation">Reputasi tertinggi</option><option value="reports">Laporan terbanyak</option><option value="name">Nama A sampai Z</option></Select>}>
              {warriors.length ? (
                <ul className="divide-y divide-line">
                  {pageOf(warriors, page, SIZE).map((user) => <PersonRow key={user.id} name={user.name} avatar={user.avatar} meta={<>@{user.username}, {user.email}<br />{user.city || "Kota belum diisi"}, {user.reputation} poin, {user.reports} laporan, sejak {formatDate(user.created_at)}</>}><Button variant="danger-soft" onClick={() => review.revoke(user.id, user.name)}>Cabut akses</Button></PersonRow>)}
                </ul>
              ) : <EmptyState art="warrior" title="Belum ada Road Warrior">Setujui pengajuan atau angkat Traveler yang sudah aktif.</EmptyState>}
              <Pager page={page} total={warriors.length} size={SIZE} onChange={setPage} />
            </Card>
          </div>
          <Card tint="lilac" art="piala" title="Angkat Traveler" description="Jadikan Traveler aktif sebagai Road Warrior tanpa menunggu pengajuan.">
            {travelers.length ? (
              <div className="space-y-4">
                <Field label="Traveler"><Select value={candidate} onChange={(event) => setCandidate(event.target.value)}><option value="">Pilih nama</option>{travelers.map((user) => <option key={user.id} value={user.id}>{user.name}, {user.city || "tanpa kota"} ({user.reputation} poin)</option>)}</Select></Field>
                <Button className="w-full" disabled={!candidate} onClick={promote}>Angkat jadi Road Warrior</Button>
              </div>
            ) : <p className="text-sm text-ink-2">Belum ada Traveler aktif.</p>}
          </Card>
        </div>
      </Sheet>
      {review.view}
      {notice.view}
    </>
  );
}

export default function AdminWarriorsPage() {
  return <RoleGate allow={["superadmin"]}>{() => <Warriors />}</RoleGate>;
}
