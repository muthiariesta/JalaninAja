import type { Metadata, Viewport } from "next";
import "@fontsource/bagel-fat-one/latin-400.css";
import "@fontsource-variable/parkinsans";
import "leaflet/dist/leaflet.css";
import "./globals.css";
import AppNav from "@/components/layout/AppNav";
import Footer from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: { default: "JalaninAja: cek jalan sebelum berangkat", template: "%s | JalaninAja" },
  description: "Cek cuaca, kualitas udara, peringatan BMKG, dan laporan jalan dari warga sebelum berangkat.",
};
export const viewport: Viewport = { themeColor: "#ffffff" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className="flex min-h-dvh flex-col">
        <AppNav />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
