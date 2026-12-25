"use client";

import { useMemo, useState } from "react";
import PersonRow from "@/components/admin/PersonRow";
import { useReview } from "@/components/admin/useReview";
import BarList from "@/components/charts/BarList";
import PageHeader, { Sheet } from "@/components/layout/PageHeader";
import RoleGate from "@/components/layout/RoleGate";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import { Field, Input, Select } from "@/components/ui/Field";
import Pager, { pageOf } from "@/components/ui/Pager";
import { PageSkeleton } from "@/components/ui/Skeleton";
import { useLoad } from "@/hooks/useLoad";
import { useNotice } from "@/hooks/useNotice";
import { api } from "@/lib/api";
import type { User, UserStatus } from "@/lib/db";
import { countBy, formatDate } from "@/lib/format";
import { USER_STATUS } from "@/lib/roles";

const SIZE = 8;
const STATUSES = Object.keys(USER_STATUS) as UserStatus[];
const SORT = {
  pending: (a: User, b: User) => Number(b.status === "pending") - Number(a.status === "pending") || b.created_at.localeCompare(a.created_at),
  reputation: (a: User, b: User) => b.reputation - a.reputation,
  name: (a: User, b: User) => a.name.localeCompare(b.name),
};
const loadTravelers = () => api<{ data: User[] }>("/api/admin/users?status=all").then(({ data }) => data.filter((user) => user.role === "traveler"));

function Travelers() {
  const notice = useNotice();
  const { data, loading, reload } = useLoad(loadTravelers, notice.fail);
  const review = useReview(notice, reload);
  const [filter, setFilter] = useState({ search: "", status: "all" as UserStatus | "all", sort: "pending" as keyof typeof SORT });
  const [page, setPage] = useState(1);
  const users = useMemo(() => data || [], [data]);
  const list = useMemo(() => {
    const keyword = filter.search.trim().toLowerCase();
    return users.filter((user) => (filter.status === "all" || user.status === filter.status) && `${user.name} ${user.username} ${user.email} ${user.city}`.toLowerCase().includes(keyword)).sort(SORT[filter.sort]);
  }, [users, filter]);
  const change = (patch: Partial<typeof filter>) => { setFilter({ ...filter, ...patch }); setPage(1); };

  if (loading) return <PageSkeleton />;
  return (
    <>
      <PageHeader tint="coral" art={["orang", "centang", "pintu"]} title="Traveler" description="Setujui pendaftar baru dan kelola akses akun." />
      <Sheet>
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <Card tint="coral" art="orang" title="Daftar Traveler">
            <div className="mb-6 grid gap-3 md:grid-cols-[minmax(0,1fr)_11rem_13rem]">
              <Field label="Cari"><Input type="search" value={filter.search} onChange={(event) => change({ search: event.target.value })} placeholder="Nama, email, atau kota" /></Field>
              <Field label="Status"><Select value={filter.status} onChange={(event) => change({ status: event.target.value as UserStatus | "all" })}><option value="all">Semua</option>{STATUSES.map((status) => <option key={status} value={status}>{USER_STATUS[status].label}</option>)}</Select></Field>
              <Field label="Urutkan"><Select value={filter.sort} onChange={(event) => change({ sort: event.target.value as keyof typeof SORT })}><option value="pending">Menunggu dulu</option><option value="reputation">Reputasi tertinggi</option><option value="name">Nama A sampai Z</option></Select></Field>
            </div>
            {list.length ? (
              <ul className="divide-y divide-line">
                {pageOf(list, page, SIZE).map((user) => (
                  <PersonRow key={user.id} name={user.name} avatar={user.avatar} badge={<Badge tone={USER_STATUS[user.status].tone}>{USER_STATUS[user.status].label}</Badge>} meta={<>@{user.username}, {user.email}<br />{user.city || "Kota belum diisi"}, {user.reputation} poin, daftar {formatDate(user.created_at)}</>}>
                    {user.status === "pending" ? review.review("/api/admin/users", user.id, user.name) : user.status === "active" ? <Button variant="danger-soft" onClick={() => review.revoke(user.id, user.name)}>Cabut akses</Button> : null}
                  </PersonRow>
                ))}
              </ul>
            ) : <EmptyState art="peta" title="Tidak ada yang cocok" action={<Button variant="soft" onClick={() => change({ search: "", status: "all" })}>Hapus filter</Button>}>Coba kata kunci atau status lain.</EmptyState>}
            <Pager page={page} total={list.length} size={SIZE} onChange={setPage} />
          </Card>
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-1">
            <Card tint="lilac" title="Status akun"><BarList items={STATUSES.map((status) => ({ label: USER_STATUS[status].label, value: users.filter((user) => user.status === status).length }))} /></Card>
            <Card tint="mint" art="rumah" title="Domisili"><BarList items={countBy(users, (user) => user.city || "Belum diisi").slice(0, 6)} /></Card>
          </div>
        </div>
      </Sheet>
      {review.view}
      {notice.view}
    </>
  );
}

export default function AdminUsersPage() {
  return <RoleGate allow={["superadmin"]}>{() => <Travelers />}</RoleGate>;
}
