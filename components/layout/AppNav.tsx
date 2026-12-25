"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import Avatar from "@/components/ui/Avatar";
import Button, { ButtonLink } from "@/components/ui/Button";
import Logo from "@/components/layout/Logo";
import { LOGIN_TAB, linksFor } from "@/components/layout/nav-links";
import { useSession } from "@/hooks/useSession";
import { api } from "@/lib/api";
import { clearStoredAuth } from "@/lib/client-auth";
import { cn } from "@/lib/cn";
import { ROLE_HOME, ROLE_LABEL } from "@/lib/roles";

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
      <header className="sticky top-0 z-40 border-b border-line bg-surface">
        <div className="page flex h-16 items-center justify-between gap-4">
          <Link href={user ? ROLE_HOME[user.role] : "/"} aria-label="JalaninAja, ke beranda" className="rounded-control"><Logo /></Link>
          <nav aria-label="Menu utama" className="hidden items-center gap-1 md:flex">
            {ready ? links.map((link) => (
              <Link key={link.href} href={link.href} aria-current={pathname === link.href ? "page" : undefined} className={cn("flex min-h-11 items-center rounded-full px-4 text-[0.9375rem] font-semibold transition-colors", pathname === link.href ? "bg-brand-soft text-brand-deep" : "text-ink-2 hover:text-ink")}>{link.label}</Link>
            )) : null}
          </nav>
          <div className="flex min-w-24 items-center justify-end gap-2">
            {!ready ? null : user ? (
              <>
                <Avatar name={user.name} className="size-10" />
                <div className="hidden leading-tight lg:block"><b className="block max-w-36 truncate text-sm">{user.name}</b><span className="text-xs text-ink-2">{ROLE_LABEL[user.role]}</span></div>
                <Button variant="ghost" size="icon" onClick={logout} aria-label="Keluar dari akun" title="Keluar" icon={<LogOut size={18} />} />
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

      <nav aria-label="Menu bawah" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:hidden">
        <ul className="mx-auto flex max-w-md">
          {ready ? tabs.map(({ href, tab, icon: Icon }) => {
            const active = pathname === href;
            return (
              <li key={href} className="flex-1">
                <Link href={href} aria-current={active ? "page" : undefined} className={cn("flex h-17 flex-col items-center justify-center gap-1 text-xs font-semibold", active ? "text-brand-deep" : "text-ink-3")}>
                  <span className={cn("grid h-8 w-14 place-items-center rounded-full transition-colors", active && "bg-brand-soft")}><Icon size={21} strokeWidth={active ? 2.4 : 2} /></span>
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
