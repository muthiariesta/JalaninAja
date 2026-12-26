"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import PersonRow from "@/components/admin/PersonRow";
import { useReview } from "@/components/admin/useReview";
import BarList from "@/components/charts/BarList";
import ColumnChart from "@/components/charts/ColumnChart";
import Heatmap from "@/components/charts/Heatmap";
import PageHeader, { Sheet } from "@/components/layout/PageHeader";
import RoleGate from "@/components/layout/RoleGate";
import { ButtonLink } from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { Input } from "@/components/ui/Field";
import { PageSkeleton } from "@/components/ui/Skeleton";
import StatRow from "@/components/ui/StatRow";
import { useLoad } from "@/hooks/useLoad";
import { useNotice } from "@/hooks/useNotice";
import { api } from "@/lib/api";
import type { Report, User } from "@/lib/db";
import { countBy, formatDate, formatDay, toDateInput } from "@/lib/format";
import { statusParts } from "@/lib/report-meta";

const loadAdmin = async () => {
  const [users, reports] = await Promise.all([api<{ data: User[] }>("/api/admin/users?status=all"), api<{ data: Report[] }>("/api/reports?status=all")]);
  return { users: users.data, reports: reports.data };
};

function weekEnding(end: Date) {
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(end);
    date.setDate(end.getDate() - 6 + index);
    return { key: toDateInput(date), label: formatDay(date) };
  });
}

function Admin() {
  const notice = useNotice();
  const { data, loading, reload } = useLoad(loadAdmin, notice.fail);
  const review = useReview(notice, reload);
  const [heatmapEnd, setHeatmapEnd] = useState(() => toDateInput(new Date()));
  const users = useMemo(() => data?.users || [], [data]);
  const reports = useMemo(() => data?.reports || [], [data]);

  const insight = useMemo(() => {
    const byDayStatus = new Map<string, number>();
    const byCityDay = new Map<string, number>();
    reports.forEach((report) => {
      const day = toDateInput(new Date(report.reported_at));
      byDayStatus.set(`${day}|${report.status}`, (byDayStatus.get(`${day}|${report.status}`) || 0) + 1);
      byCityDay.set(`${report.city}|${day}`, (byCityDay.get(`${report.city}|${day}`) || 0) + 1);
    });
    const topCities = countBy(reports, (report) => report.city).slice(0, 6);
    const days = weekEnding(new Date(`${heatmapEnd}T12:00:00`));
    return {
      week: weekEnding(new Date()).map(({ key, label }) => {
        const parts = statusParts((status) => byDayStatus.get(`${key}|${status}`) || 0);
        return { id: key, label, full: label, value: parts.reduce((sum, part) => sum + part.value, 0), parts };
      }),
      topCities,
      heatmap: { days, rows: topCities.map(({ label }) => ({ label, values: days.map(({ key }) => byCityDay.get(`${label}|${key}`) || 0) })) },
    };
  }, [reports, heatmapEnd]);

  if (loading) return <PageSkeleton />;
  const active = users.filter((user) => user.status === "active");
  const waiting = users.filter((user) => user.status === "pending" && user.role === "traveler");
  const warriors = active.filter((user) => user.role === "warrior");
  const count = (status: Report["status"]) => reports.filter((report) => report.status === status).length;

  return (
    <>
      <PageHeader tint="sky" art={["papan", "orang", "peta"]} title="Ringkasan JalaninAja" description="Akun, relawan, dan laporan dari semua kota." action={<ButtonLink href="/map">Buka peta</ButtonLink>} />
      <Sheet>
        <StatRow stats={[
          { label: "Akun aktif", value: active.length, art: "orang", tint: "sky" },
          { label: "Road Warrior", value: warriors.length, art: "helm", tint: "lilac" },
          { label: "Laporan menunggu", value: count("pending"), art: "jam", tint: "sun" },
          { label: "Terverifikasi", value: count("verified"), art: "centang", tint: "mint" },
          { label: "Ditolak", value: count("rejected"), art: "silang", tint: "coral" },
        ]} />
        {waiting.length ? (
          <Card tint="sun" art="orang" title={`${waiting.length} pendaftar baru`} description="Mereka baru bisa masuk setelah disetujui." action={<Link href="/admin/users" className="flex min-h-11 items-center text-sm font-semibold text-brand-deep hover:underline">Semua Traveler</Link>}>
            <ul className="divide-y divide-line">
              {waiting.slice(0, 5).map((user) => <PersonRow key={user.id} name={user.name} avatar={user.avatar} meta={`@${user.username}, ${user.city || "kota belum diisi"}, daftar ${formatDate(user.created_at)}`}>{review.review("/api/admin/users", user.id, user.name)}</PersonRow>)}
            </ul>
          </Card>
        ) : null}
        <div className="grid gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <Card fill tint="coral" art="kalender" title="Laporan 7 hari terakhir"><ColumnChart fill data={insight.week} unit="laporan" caption="Laporan per hari" /></Card>
          <Card fill tint="mint" art="pin" title="Kota teramai"><BarList fill items={insight.topCities} empty="Belum ada laporan." /></Card>
        </div>
        <Card tint="sky" art="peta" title="Laporan per kota" description="Tujuh hari sampai tanggal yang dipilih." action={<Input type="date" aria-label="Sampai tanggal" value={heatmapEnd} max={toDateInput(new Date())} onChange={(event) => event.target.value && setHeatmapEnd(event.target.value)} className="w-44" />}>
          <Heatmap {...insight.heatmap} />
        </Card>
        <div className="grid gap-8 md:grid-cols-3">
          <Card fill tint="lilac" title="Peran"><BarList items={[{ label: "Traveler", value: active.filter((user) => user.role === "traveler").length }, { label: "Road Warrior", value: warriors.length }, { label: "Superadmin", value: active.filter((user) => user.role === "superadmin").length }]} /></Card>
          <Card fill tint="sun" title="Domisili"><BarList items={countBy(active, (user) => user.city || "Belum diisi").slice(0, 5)} /></Card>
          <Card fill tint="mint" title="Teraktif"><BarList empty="Belum ada laporan dari Road Warrior." items={warriors.map((user) => ({ label: user.name, value: reports.filter((report) => report.user_id === user.id).length, detail: `${user.reputation} poin` })).sort((a, b) => b.value - a.value).slice(0, 5)} /></Card>
        </div>
      </Sheet>
      {review.view}
      {notice.view}
    </>
  );
}

export default function AdminPage() {
  return <RoleGate allow={["superadmin"]}>{() => <Admin />}</RoleGate>;
}
