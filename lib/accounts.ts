import type { UserRole } from "@/lib/db";

/** Akun bawaan. Kata sandinya mengikuti env setiap server jalan, jadi mengganti env berarti mengganti kata sandi. */
export type CoreAccount = { username: string; password: string; name: string; email: string; role: UserRole; city: string; reputation: number; avatar: number };

const DEFAULT_PASSWORD = "jalanaja";
const env = (name: string) => process.env[name]?.trim() || "";

export const hasOwnAdmin = () => Boolean(env("SUPERADMIN_PASSWORD"));
export const demoEnabled = () => env("SEED_DEMO") !== "false";

export function coreAccounts(): CoreAccount[] {
  const demo = env("DEMO_PASSWORD") || DEFAULT_PASSWORD;
  const admin: CoreAccount = { username: (env("SUPERADMIN_USERNAME") || "admin").toLowerCase(), password: env("SUPERADMIN_PASSWORD") || demo, name: "Admin JalaninAja", email: "superadmin@jalaninaja.local", role: "superadmin", city: "Jakarta", reputation: 100, avatar: 4 };
  if (!demoEnabled()) return hasOwnAdmin() ? [admin] : [];
  return [
    admin,
    { username: "warrior", password: demo, name: "Raka Warrior", email: "warrior@jalaninaja.local", role: "warrior", city: "Bandung", reputation: 72, avatar: 6 },
    { username: "traveler", password: demo, name: "Tari Traveler", email: "traveler@jalaninaja.local", role: "traveler", city: "Bandung", reputation: 24, avatar: 2 },
  ];
}

/** Akun yang boleh diisi otomatis di halaman Masuk. Superadmin asli hanya muncul saat development di laptop sendiri. */
export function quickLogins() {
  if (!demoEnabled()) return [];
  return coreAccounts()
    .filter((account) => account.role !== "superadmin" || !hasOwnAdmin() || process.env.NODE_ENV === "development")
    .map(({ username, password, role, avatar }) => ({ username, password, role, avatar }));
}

export const USERNAME_PATTERN = /^[a-z0-9._]{3,20}$/;
