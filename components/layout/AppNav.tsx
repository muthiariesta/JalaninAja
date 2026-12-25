"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Art from "@/components/ui/Art";
import Avatar from "@/components/ui/Avatar";
import Button, { ButtonLink } from "@/components/ui/Button";
import { LogOut } from "@/components/ui/icons";
import Logo from "@/components/layout/Logo";
import { LOGIN_TAB, linksFor, type NavLink } from "@/components/layout/nav-links";
import { useSession } from "@/hooks/useSession";
import { api } from "@/lib/api";
import { clearStoredAuth } from "@/lib/client-auth";
import { cn } from "@/lib/cn";
import type { User } from "@/lib/db";
import { ROLE_HOME, ROLE_LABEL } from "@/lib/roles";

function NavArt({ art, user, className }: { art: NavLink["art"]; user: User | null; className: string }) {
  return art === "ava" ? <Avatar avatar={user?.avatar} className={className} /> : <Art name={art} sizes="64px" className={className} />;
}

/** Bar atas di semua layar, ditambah tab bar bawah khusus HP. */
export default function AppNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, ready } = useSession();
  const links = linksFor(user?.role);
  const tabs = user ? links : [...links, LOGIN_TAB];

  const logout = async () => {
    await api("/api/auth/me", { method: "DELETE" }).catch(() => null);
    clearStoredAuth();
    router.push("/");
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-surface">
        <div className="page flex h-16 items-center justify-between gap-4">
          <Link href={user ? ROLE_HOME[user.role] : "/"} className="rounded-control"><Logo /></Link>
          <nav aria-label="Menu utama" className="hidden items-center gap-1 md:flex">
            {ready ? links.map(({ href, label, art }) => {
              const active = pathname === href;
              return (
                <Link key={href} href={href} aria-current={active ? "page" : undefined} className={cn("flex min-h-12 items-center gap-1.5 rounded-full py-1 pr-4 pl-2 text-[0.9375rem] font-semibold transition-colors", active ? "bg-[#ffe19a] text-ink" : "text-ink-2 hover:bg-canvas hover:text-ink")}>
                  <NavArt art={art} user={user} className="size-9" />{label}
                </Link>
              );
            }) : null}
          </nav>
          <div className="flex min-w-24 items-center justify-end gap-2">
            {!ready ? null : user ? (
              <>
                <Avatar avatar={user.avatar} className="size-11" />
                <div className="hidden leading-tight lg:block"><b className="block max-w-36 truncate text-sm">{user.name}</b><span className="text-xs text-ink-2">{ROLE_LABEL[user.role]}</span></div>
                <Button variant="ghost" size="icon" onClick={logout} aria-label="Keluar dari akun" title="Keluar" icon={<LogOut size={20} />} />
              </>
            ) : (
              <>
                <span className="hidden md:block"><ButtonLink href="/login" variant="ghost">Masuk</ButtonLink></span>
                <ButtonLink href="/register">Daftar</ButtonLink>
              </>
            )}
          </div>
        </div>
      </header>

      <nav aria-label="Menu bawah" className="fixed inset-x-0 bottom-0 z-40 rounded-t-[1.75rem] bg-surface pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_28px_-12px_rgb(22_35_74/0.25)] md:hidden">
        <ul className="mx-auto flex max-w-md px-2">
          {ready ? tabs.map(({ href, tab, art }) => {
            const active = pathname === href;
            return (
              <li key={href} className="flex-1">
                <Link href={href} aria-current={active ? "page" : undefined} className={cn("relative flex h-17 flex-col items-center justify-end gap-0.5 pb-2 text-xs font-semibold", active ? "text-ink" : "text-ink-3")}>
                  <span className={cn("absolute left-1/2 grid -translate-x-1/2 place-items-center rounded-full transition-all duration-200", active ? "-top-5 size-16 bg-surface" : "top-1.5 size-10")}>
                    <NavArt art={art} user={user} className={active ? "size-13" : "size-9 opacity-75"} />
                  </span>
                  {tab}
                </Link>
              </li>
            );
          }) : <li className="h-17" />}
        </ul>
      </nav>
    </>
  );
}
