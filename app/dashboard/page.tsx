import type { Metadata } from "next";
import Dashboard from "@/components/dashboard/Dashboard";
import { findCity } from "@/lib/weather";

export const metadata: Metadata = { title: "Pantau Kota" };

/** Kota dibaca di server, supaya tiap ?city= punya halaman sendiri dan tidak tertukar oleh cache prefetch. */
export default async function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  const { city } = await searchParams;
  const requested = typeof city === "string" ? findCity(city)?.name || city : undefined;
  return <Dashboard requestedCity={requested} />;
}
