import type { UserRole, UserStatus } from "@/lib/db";

export const ROLE_LABEL: Record<UserRole, string> = { superadmin: "Superadmin", warrior: "Road Warrior", traveler: "Traveler" };
export const ROLE_HOME: Record<UserRole, string> = { superadmin: "/admin", warrior: "/warrior", traveler: "/home" };
export const USER_STATUS: Record<UserStatus, { label: string; tone: "green" | "yellow" | "red" | "gray" }> = {
  active: { label: "Aktif", tone: "green" },
  pending: { label: "Menunggu", tone: "yellow" },
  rejected: { label: "Ditolak", tone: "red" },
  deleted: { label: "Akses dicabut", tone: "gray" },
};
export const MIN_WARRIOR_REPUTATION = 30;
