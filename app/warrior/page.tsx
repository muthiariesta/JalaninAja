"use client";

import { useCallback, useState } from "react";
import { Clock3, Plus, ShieldCheck, ShieldX } from "lucide-react";
import { NewsForm } from "@/components/account/NewsManager";
import PageHeader, { Sheet } from "@/components/layout/PageHeader";
import RoleGate from "@/components/layout/RoleGate";
import ModerationQueue from "@/components/reports/ModerationQueue";
import ReportDialog from "@/components/reports/ReportDialog";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Skeleton from "@/components/ui/Skeleton";
import StatRow from "@/components/ui/StatRow";
import { useLoad } from "@/hooks/useLoad";
import { useNotice } from "@/hooks/useNotice";
import { api } from "@/lib/api";
import type { Report, User } from "@/lib/db";

function Posko({ user }: { user: User }) {
  const notice = useNotice();
  const city = user.city || "Bandung";
  const loader = useCallback(() => api<{ data: Report[] }>(`/api/reports?status=all&city=${encodeURIComponent(city)}`).then((result) => result.data), [city]);
  const { data, loading, reload } = useLoad(loader, notice.fail);
  const [reporting, setReporting] = useState(false);
  const reports = data || [];
  const count = (status: Report["status"]) => (loading ? "…" : reports.filter((report) => report.status === status).length);
  const done = (message: string) => { notice.ok(message); void reload(); };

  return (
    <>
      <PageHeader title={`Posko ${city}`} description="Periksa laporan warga dan kabari kondisi terbaru di lapangan." scene="berawan" action={<Button onClick={() => setReporting(true)} icon={<Plus size={18} />}>Buat laporan</Button>} />
      <Sheet>
        <StatRow stats={[
          { label: "Menunggu diperiksa", value: count("pending"), icon: <Clock3 size={20} />, tone: "yellow" },
          { label: "Terverifikasi", value: count("verified"), icon: <ShieldCheck size={20} />, tone: "green" },
          { label: "Ditolak", value: count("rejected"), icon: <ShieldX size={20} />, tone: "red" },
        ]} />
        <div className="grid items-start gap-5 md:gap-6 lg:grid-cols-[minmax(0,1fr)_24rem]">
          {loading ? <Skeleton className="h-96" /> : <ModerationQueue title="Perlu diperiksa" description="Cocokkan foto dan titiknya sebelum memutuskan." reports={reports} onChanged={done} onError={notice.fail} />}
          <Card title="Tulis kabar lapangan" description={`Tampil di Pantau Kota ${city} dan ikut menurunkan skor perjalanan.`}><NewsForm city={city} onSaved={notice.ok} /></Card>
        </div>
      </Sheet>
      <ReportDialog open={reporting} onClose={() => setReporting(false)} city={city} onSent={done} />
      {notice.view}
    </>
  );
}

export default function WarriorPage() {
  return <RoleGate allow={["warrior"]}>{(user) => <Posko key={user.id} user={user} />}</RoleGate>;
}
