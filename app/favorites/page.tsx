"use client";

import { useCallback } from "react";
import { MapPin, Trash2 } from "@/components/ui/icons";
import PageHeader, { Sheet } from "@/components/layout/PageHeader";
import RoleGate from "@/components/layout/RoleGate";
import Button, { ButtonLink } from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import Skeleton from "@/components/ui/Skeleton";
import { useLoad } from "@/hooks/useLoad";
import { useNotice } from "@/hooks/useNotice";
import { api } from "@/lib/api";
import type { FavoriteCity } from "@/lib/db";

function Favorites() {
  const notice = useNotice();
  const loader = useCallback(() => api<{ data: FavoriteCity[] }>("/api/favorites").then((result) => result.data), []);
  const { data, loading, reload } = useLoad(loader, notice.fail);
  const remove = async (city: string) => {
    try { await api(`/api/favorites?city=${encodeURIComponent(city)}`, { method: "DELETE" }); notice.ok(`${city} dihapus dari favorit.`); await reload(); } catch (error) { notice.fail(error); }
  };
  return (
    <>
      <PageHeader tint="sun" art={["bintang", "rumah", "pin"]} title="Kota favorit" description="Kota yang paling sering kamu cek." />
      <Sheet>
        <Card className="mx-auto max-w-3xl">
          {loading ? <Skeleton className="h-48" /> : data?.length ? (
            <ul className="divide-y divide-line">
              {data.map((item) => (
                <li key={item.id} className="flex items-center gap-4 py-4 first:pt-0 last:pb-0">
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-brand-soft text-brand"><MapPin size={20} /></span>
                  <div className="min-w-0 flex-1"><b className="block truncate">{item.city}</b><span className="text-sm text-ink-2">{item.province}</span></div>
                  <ButtonLink href={`/dashboard?city=${encodeURIComponent(item.city)}`} variant="soft">Cek</ButtonLink>
                  <Button variant="ghost" size="icon" onClick={() => remove(item.city)} aria-label={`Hapus ${item.city} dari favorit`} icon={<Trash2 size={18} />} />
                </li>
              ))}
            </ul>
          ) : <EmptyState art="favorit" title="Belum ada kota favorit" action={<ButtonLink href="/dashboard">Buka Pantau Kota</ButtonLink>}>Cari kota, lalu tekan tombol bintang.</EmptyState>}
        </Card>
      </Sheet>
      {notice.view}
    </>
  );
}

export default function FavoritesPage() {
  return <RoleGate allow={["traveler"]}>{() => <Favorites />}</RoleGate>;
}
