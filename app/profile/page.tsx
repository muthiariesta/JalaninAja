"use client";

import { useCallback, useState } from "react";
import { LogOut } from "@/components/ui/icons";
import { useRouter } from "next/navigation";
import AccountCard from "@/components/account/AccountCard";
import NewsManager from "@/components/account/NewsManager";
import ReputationCard from "@/components/account/ReputationCard";
import PageHeader, { Sheet } from "@/components/layout/PageHeader";
import RoleGate from "@/components/layout/RoleGate";
import ReportFeed from "@/components/reports/ReportFeed";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Chips from "@/components/ui/Chips";
import EmptyState from "@/components/ui/EmptyState";
import { Field, Textarea } from "@/components/ui/Field";
import { PageSkeleton } from "@/components/ui/Skeleton";
import StatRow from "@/components/ui/StatRow";
import { useLoad } from "@/hooks/useLoad";
import { useNotice } from "@/hooks/useNotice";
import { api } from "@/lib/api";
import { clearStoredAuth } from "@/lib/client-auth";
import type { Report, User, WarriorApplication, WarriorNews } from "@/lib/db";
import { STATUS_FILTERS, type StatusFilter } from "@/lib/report-meta";
import { MIN_WARRIOR_REPUTATION, ROLE_LABEL } from "@/lib/roles";

type Profile = { user: User; stats: { reports: number; verifiedReports: number; reputation: number }; reports: Report[]; warriorApplications: WarriorApplication[]; warriorNews?: WarriorNews[] };
const APPLICATION = { pending: { label: "Sedang ditinjau Superadmin", tone: "yellow" }, approved: { label: "Disetujui", tone: "green" }, rejected: { label: "Belum disetujui", tone: "red" } } as const;

function ProfileView() {
  const router = useRouter();
  const notice = useNotice();
  const loader = useCallback(() => api<Profile>("/api/profile"), []);
  const { data, loading, reload } = useLoad(loader, notice.fail);
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [reason, setReason] = useState("");
  const [sending, setSending] = useState(false);

  if (loading) return <PageSkeleton />;
  if (!data) return <><EmptyState art="peta" title="Profil belum bisa dimuat" action={<Button onClick={reload}>Muat ulang</Button>} className="py-16" />{notice.view}</>;

  const { user, stats } = data;
  const application = data.warriorApplications[0];
  const canApply = stats.reputation >= MIN_WARRIOR_REPUTATION && application?.status !== "pending";
  const done = (message: string) => { notice.ok(message); void reload(); };

  const apply = async () => {
    setSending(true);
    try { const { message } = await api("/api/profile", { method: "POST", body: { reason } }); setReason(""); done(message || "Pengajuan terkirim."); } catch (error) { notice.fail(error); } finally { setSending(false); }
  };
  const logout = async () => {
    await api("/api/auth/me", { method: "DELETE" }).catch(() => null);
    clearStoredAuth();
    router.push("/");
  };

  return (
    <>
      <PageHeader tint="lilac" art={["helm", "piala", "bintang"]} title={user.name} description={`@${user.username}, ${ROLE_LABEL[user.role]}${user.city ? ` di ${user.city}` : ""}`} action={<Button variant="outline" onClick={logout} icon={<LogOut size={17} />}>Keluar</Button>} />
      <Sheet>
        <StatRow stats={[
          { label: "Laporan dikirim", value: stats.reports, art: "papan", tint: "sky" },
          { label: "Lolos verifikasi", value: stats.verifiedReports, art: "centang", tint: "mint" },
          { label: "Poin reputasi", value: stats.reputation, art: "piala", tint: "sun" },
        ]} />
        <div className="grid items-start gap-8 lg:grid-cols-[22rem_minmax(0,1fr)]">
          <div className="space-y-8">
            <AccountCard key={user.name + user.city} user={user} onSaved={() => done("Profil diperbarui.")} />
            {user.role === "traveler" ? (
              <div id="ajukan" className="scroll-mt-20">
                <ReputationCard reputation={stats.reputation}>
                  {application ? <p className="mt-4"><Badge tone={APPLICATION[application.status].tone}>{APPLICATION[application.status].label}</Badge></p> : null}
                  {canApply ? (
                    <div className="mt-4 space-y-3">
                      <Field label="Kenapa kamu cocok?"><Textarea value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Ceritakan jalan yang sering kamu lewati" /></Field>
                      <Button className="w-full" loading={sending} disabled={!reason.trim()} onClick={apply}>Kirim pengajuan</Button>
                    </div>
                  ) : null}
                  <details className="mt-4 text-sm text-ink-2"><summary className="min-h-8 font-semibold text-brand-deep">Cara dapat poin</summary><ul className="mt-1 list-disc space-y-1 pl-5"><li>Kirim laporan: tambah 3</li><li>Laporan diverifikasi: tambah 3</li><li>Laporan disetujui warga: tambah 1</li><li>Laporan ditolak: kurang 3</li></ul></details>
                </ReputationCard>
              </div>
            ) : null}
          </div>
          {user.role === "warrior" ? (
            <Card tint="lilac" art="toa" title="Kabar yang kamu terbitkan"><NewsManager news={data.warriorNews || []} onChanged={done} onError={notice.fail} /></Card>
          ) : user.role === "traveler" ? (
            <Card tint="sun" art="pin" title="Laporan kamu" description="Laporan yang masih menunggu bisa diedit atau dihapus.">
              <Chips label="Status laporan" value={filter} onChange={setFilter} options={STATUS_FILTERS} className="mb-5" />
              <ReportFeed
                reports={data.reports.filter((report) => filter === "all" || report.status === filter)}
                showStatus
                emptyTitle="Belum ada laporan"
                emptyText="Laporan yang kamu kirim akan muncul di sini."
                onEdit={async (id, draft) => { const { message } = await api(`/api/reports/${id}`, { method: "PATCH", body: draft }); done(message || "Laporan diperbarui."); }}
                onDelete={async (id) => { try { await api(`/api/reports/${id}`, { method: "DELETE" }); done("Laporan dihapus."); } catch (error) { notice.fail(error); } }}
              />
            </Card>
          ) : null}
        </div>
      </Sheet>
      {notice.view}
    </>
  );
}

export default function ProfilePage() {
  return <RoleGate>{(user) => <ProfileView key={user.id} />}</RoleGate>;
}
