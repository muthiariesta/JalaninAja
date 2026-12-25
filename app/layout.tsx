import type { Metadata } from "next";
import "./globals.css";
import "leaflet/dist/leaflet.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "JalaninAja – Platform Kondisi Perjalanan Kota Indonesia",
  description: "Pantauan kondisi perjalanan kota Indonesia secara real-time.",
  icons: {
    icon: [{ url: "/jalaninaja-logo.svg", type: "image/svg+xml" }],
    shortcut: "/jalaninaja-logo.svg",
    apple: "/jalaninaja-logo.svg",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 pt-16">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
