"use client";

import { useCallback, useState } from "react";
import PageHeader, { Sheet } from "@/components/layout/PageHeader";
import RoleGate from "@/components/layout/RoleGate";
import ModerationQueue from "@/components/reports/ModerationQueue";
import { Input } from "@/components/ui/Field";
import Skeleton from "@/components/ui/Skeleton";
import { useLoad } from "@/hooks/useLoad";
import { useNotice } from "@/hooks/useNotice";
import { api } from "@/lib/api";
import type { Report, User } from "@/lib/db";

function Verification({ user }: { user: User }) {
  const notice = useNotice();
  const city = user.city || "Bandung";
  const [area, setArea] = useState("");
  const loader = useCallback(() => api<{ data: Report[] }>(`/api/reports?status=all&city=${encodeURIComponent(city)}`).then((result) => result.data), [city]);
  const { data, loading, reload } = useLoad(loader, notice.fail);
  const reports = (data || []).filter((report) => `${report.location} ${report.district || ""}`.toLowerCase().includes(area.trim().toLowerCase()));
  return (
    <>
      <PageHeader tint="sky" art={["papan", "centang", "silang"]} title={`Verifikasi laporan ${city}`} description="Kamu hanya bisa memutuskan laporan di kota tugasmu." />
      <Sheet>
        <Input aria-label="Cari jalan atau daerah" value={area} onChange={(event) => setArea(event.target.value)} placeholder="Cari jalan atau daerah" className="max-w-md rounded-full px-5" />
        {loading ? <Skeleton className="h-96" /> : <ModerationQueue title={`${reports.length} laporan`} reports={reports} byType onChanged={(message) => { notice.ok(message); void reload(); }} onError={notice.fail} />}
      </Sheet>
      {notice.view}
    </>
  );
}

export default function ReportsPage() {
  return <RoleGate allow={["warrior"]}>{(user) => <Verification key={user.id} user={user} />}</RoleGate>;
}
