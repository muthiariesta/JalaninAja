"use client";

import type { ReactNode } from "react";
import { ButtonLink } from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import { PageSkeleton } from "@/components/ui/Skeleton";
import { useSession } from "@/hooks/useSession";
import type { User, UserRole } from "@/lib/db";
import { ROLE_HOME, ROLE_LABEL } from "@/lib/roles";

/** Membungkus halaman yang butuh login. children menerima user yang sudah pasti ada. */
export default function RoleGate({ allow, children }: { allow?: UserRole[]; children: (user: User) => ReactNode }) {
  const { user, ready } = useSession();
  if (!ready) return <PageSkeleton />;
  if (!user) {
    return (
      <EmptyState art="kunci" title="Masuk dulu untuk membuka halaman ini" className="py-16" action={<><ButtonLink href="/login">Masuk</ButtonLink><ButtonLink href="/register" variant="outline">Daftar akun</ButtonLink></>}>
        Laporan, peta, dan rencana perjalanan tersimpan di akun kamu.
      </EmptyState>
    );
  }
  if (allow && !allow.includes(user.role)) {
    return (
      <EmptyState art="kunci" title={`Halaman ini khusus ${allow.map((role) => ROLE_LABEL[role]).join(" dan ")}`} className="py-16" action={<ButtonLink href={ROLE_HOME[user.role]}>Kembali ke beranda</ButtonLink>}>
        Kamu sedang masuk sebagai {ROLE_LABEL[user.role]}.
      </EmptyState>
    );
  }
  return children(user);
}
