import type { Metadata } from "next";
import AuthLayout from "@/components/account/AuthLayout";
import RegisterForm from "@/components/account/RegisterForm";

export const metadata: Metadata = { title: "Daftar" };

export default function RegisterPage() {
  return <AuthLayout art="daftar" title="Daftar" description="Gratis. Akun aktif setelah disetujui Superadmin."><RegisterForm /></AuthLayout>;
}
