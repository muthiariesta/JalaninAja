import { Award, House, LogIn, Map, MapPin, MonitorCog, ShieldCheck, UserRound, Users, type LucideIcon } from "lucide-react";
import type { UserRole } from "@/lib/db";

export type NavLink = { href: string; label: string; tab: string; icon: LucideIcon };

const GUEST: NavLink[] = [
  { href: "/", label: "Beranda", tab: "Beranda", icon: House },
  { href: "/dashboard", label: "Pantau Kota", tab: "Pantau", icon: MapPin },
];
const BY_ROLE: Record<UserRole, NavLink[]> = {
  traveler: [
    { href: "/home", label: "Beranda", tab: "Beranda", icon: House },
    { href: "/dashboard", label: "Pantau Kota", tab: "Pantau", icon: MapPin },
    { href: "/map", label: "Peta Laporan", tab: "Peta", icon: Map },
    { href: "/profile", label: "Profil", tab: "Profil", icon: UserRound },
  ],
  warrior: [
    { href: "/warrior", label: "Posko", tab: "Posko", icon: Award },
    { href: "/reports", label: "Verifikasi", tab: "Verifikasi", icon: ShieldCheck },
    { href: "/map", label: "Peta Laporan", tab: "Peta", icon: Map },
    { href: "/profile", label: "Profil", tab: "Profil", icon: UserRound },
  ],
  superadmin: [
    { href: "/admin", label: "Ringkasan", tab: "Ringkasan", icon: MonitorCog },
    { href: "/admin/users", label: "Traveler", tab: "Traveler", icon: Users },
    { href: "/admin/warriors", label: "Road Warrior", tab: "Warrior", icon: Award },
    { href: "/map", label: "Peta Laporan", tab: "Peta", icon: Map },
  ],
};

export const LOGIN_TAB: NavLink = { href: "/login", label: "Masuk", tab: "Masuk", icon: LogIn };
export const linksFor = (role?: UserRole) => (role ? BY_ROLE[role] : GUEST);
