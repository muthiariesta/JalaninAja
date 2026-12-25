import type { Metadata } from "next";
import AuthLayout from "@/components/account/AuthLayout";
import LoginForm, { type DemoAccount } from "@/components/account/LoginForm";

export const metadata: Metadata = { title: "Masuk" };
export const dynamic = "force-dynamic"; // env dibaca saat server jalan, bukan saat build

const DEMO: DemoAccount[] = [
  { label: "Traveler", email: "traveler@jalaninaja.local", password: "traveler123" },
  { label: "Road Warrior", email: "warrior@jalaninaja.local", password: "warrior123" },
  { label: "Superadmin", email: "superadmin@jalaninaja.local", password: "admin123" },
];

export default function LoginPage() {
  const hasOwnAdmin = Boolean(process.env.SUPERADMIN_EMAIL && process.env.SUPERADMIN_PASSWORD);
  const demo = process.env.SEED_DEMO === "false" ? [] : DEMO.filter((account) => !hasOwnAdmin || account.label !== "Superadmin");
  return (
    <AuthLayout art="masuk" title="Masuk" description="Lanjutkan perjalanan kamu.">
      <LoginForm demo={demo} />
    </AuthLayout>
  );
}
