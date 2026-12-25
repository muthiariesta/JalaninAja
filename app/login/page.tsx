import type { Metadata } from "next";
import AuthLayout from "@/components/account/AuthLayout";
import LoginForm from "@/components/account/LoginForm";
import { quickLogins } from "@/lib/accounts";

export const metadata: Metadata = { title: "Masuk" };
export const dynamic = "force-dynamic"; // env dibaca saat server jalan, bukan saat build

export default function LoginPage() {
  return <AuthLayout art="masuk" title="Masuk" description="Lanjutkan perjalanan kamu."><LoginForm quick={quickLogins()} /></AuthLayout>;
}
