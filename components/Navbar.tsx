"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Award, Home, LogIn, Map, MapPin, Menu, MonitorCog, Route, ShieldCheck, UserCircle, Users, X } from "lucide-react";
import { authHeaders, clearStoredAuth, getStoredAuth } from "@/lib/client-auth";
import type { User, UserRole } from "@/lib/db";

const ROLE_LABEL: Record<UserRole, string> = {
  superadmin: "Superadmin",
  warrior: "Road Warrior",
  traveler: "Traveler",
};

const ROLE_ICON: Record<UserRole, React.ReactNode> = {
  superadmin: <ShieldCheck size={13} />,
  warrior: <Award size={13} />,
  traveler: <UserCircle size={13} />,
};

function isActive(pathname: string, href: string) {
  if (href.includes("#")) return pathname === href.split("#")[0];
  return pathname === href;
}

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const sync = () => setUser(getStoredAuth()?.user || null);
    sync();
    window.addEventListener("jalaninaja-auth-change", sync);
    return () => window.removeEventListener("jalaninaja-auth-change", sync);
  }, []);

  const links = useMemo(() => {
    if (!user) {
      return [
        { href: "/", label: "Beranda", icon: <Home size={16} /> },
        { href: "/dashboard", label: "Pantau Kota", icon: <MapPin size={16} /> },
      ];
    }

    if (user.role === "superadmin") {
      return [
        { href: "/admin", label: "Pusat Admin", icon: <MonitorCog size={16} /> },
        { href: "/admin/users", label: "Data Pengguna", icon: <Users size={16} /> },
        { href: "/admin/warriors", label: "Data Warrior", icon: <Award size={16} /> },
        { href: "/map", label: "Peta Laporan", icon: <Map size={16} /> },
      ];
    }

    if (user.role === "warrior") {
      return [
        { href: "/warrior", label: "Posko Warrior", icon: <Award size={16} /> },
        { href: "/reports", label: "Verifikasi", icon: <ShieldCheck size={16} /> },
        { href: "/map", label: "Peta Laporan", icon: <Map size={16} /> },
        { href: "/profile", label: "Profil", icon: <UserCircle size={16} /> },
      ];
    }

    return [
      { href: "/home", label: "Beranda Saya", icon: <Home size={16} /> },
      { href: "/dashboard", label: "Pantau Kota", icon: <MapPin size={16} /> },
      { href: "/map", label: "Peta Laporan", icon: <Map size={16} /> },
      { href: "/profile", label: "Profil", icon: <UserCircle size={16} /> },
    ];
  }, [user]);

  const logout = async () => {
    await fetch("/api/auth/me", { method: "DELETE", headers: authHeaders() });
    clearStoredAuth();
    setUser(null);
    setMenuOpen(false);
    router.push("/");
  };

  const homeHref = user?.role === "superadmin" ? "/admin" : user?.role === "warrior" ? "/warrior" : user ? "/home" : "/";

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-blue-950/55 backdrop-blur-xl border-b border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href={homeHref} className="flex items-center gap-2 group">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-500/20 transition-all group-hover:scale-105 group-hover:shadow-blue-500/40">
              <Route size={20} strokeWidth={2.4} />
            </span>
            <span className="text-white font-bold text-lg tracking-tight">
              Jalanin<span className="text-blue-400">Aja</span>
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-1">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  isActive(pathname, link.href)
                    ? "bg-blue-500/20 text-blue-300 border border-blue-500/30"
                    : "text-slate-400 hover:text-white hover:bg-white/5"
                }`}
              >
                {link.icon}
                {link.label}
              </Link>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-2">
            {user ? (
              <>
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs font-medium">
                  {ROLE_ICON[user.role]}
                  {ROLE_LABEL[user.role]}
                </div>
                <button onClick={logout} className="px-3 py-1.5 rounded-full bg-red-500/10 border border-red-500/20 text-red-200 text-xs font-semibold hover:bg-red-500/20">Keluar</button>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/login" className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-600 text-white text-xs font-medium hover:bg-blue-500"><LogIn size={13} />Masuk</Link>
                <Link href="/register" className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-blue-100 text-xs font-medium hover:bg-white/10"><Users size={13} />Daftar</Link>
              </div>
            )}
          </div>

          <button
            className="md:hidden text-slate-400 hover:text-white p-2 rounded-lg hover:bg-white/5 transition-all"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Buka navigasi"
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {menuOpen && (
          <div className="md:hidden py-3 pb-4 border-t border-white/5 space-y-1">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className={`flex items-center gap-2 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                  isActive(pathname, link.href)
                    ? "bg-blue-500/20 text-blue-300"
                    : "text-slate-400 hover:text-white hover:bg-white/5"
                }`}
              >
                {link.icon}
                {link.label}
              </Link>
            ))}
            {user ? (
              <button onClick={logout} className="mt-2 flex w-full items-center justify-center rounded-xl border border-red-400/25 bg-red-600 px-4 py-3 text-sm font-semibold text-white hover:bg-red-500">Keluar</button>
            ) : (
              <div className="grid grid-cols-2 gap-2 px-2 pt-2">
                <Link href="/login" onClick={() => setMenuOpen(false)} className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-medium text-white"><LogIn size={16} />Masuk</Link>
                <Link href="/register" onClick={() => setMenuOpen(false)} className="flex items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-blue-100"><Users size={16} />Daftar</Link>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
