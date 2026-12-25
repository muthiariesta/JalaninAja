import type { ArtName } from "@/components/ui/Art";
import type { UserRole } from "@/lib/db";

export type NavLink = { href: string; label: string; tab: string; art: ArtName | "ava" };

const GUEST: NavLink[] = [
  { href: "/", label: "Beranda", tab: "Beranda", art: "rumah" },
  { href: "/dashboard", label: "Pantau Kota", tab: "Pantau", art: "pin" },
];
const BY_ROLE: Record<UserRole, NavLink[]> = {
  traveler: [
    { href: "/home", label: "Beranda", tab: "Beranda", art: "rumah" },
    { href: "/dashboard", label: "Pantau Kota", tab: "Pantau", art: "pin" },
    { href: "/map", label: "Peta Laporan", tab: "Peta", art: "peta" },
    { href: "/profile", label: "Profil", tab: "Profil", art: "ava" },
  ],
  warrior: [
    { href: "/warrior", label: "Posko", tab: "Posko", art: "helm" },
    { href: "/reports", label: "Verifikasi", tab: "Verifikasi", art: "perisai" },
    { href: "/map", label: "Peta Laporan", tab: "Peta", art: "peta" },
    { href: "/profile", label: "Profil", tab: "Profil", art: "ava" },
  ],
  superadmin: [
    { href: "/admin", label: "Ringkasan", tab: "Ringkasan", art: "papan" },
    { href: "/admin/users", label: "Traveler", tab: "Traveler", art: "orang" },
    { href: "/admin/warriors", label: "Road Warrior", tab: "Warrior", art: "helm" },
    { href: "/map", label: "Peta Laporan", tab: "Peta", art: "peta" },
  ],
};

export const LOGIN_TAB: NavLink = { href: "/login", label: "Masuk", tab: "Masuk", art: "pintu" };
export const linksFor = (role?: UserRole) => (role ? BY_ROLE[role] : GUEST);
