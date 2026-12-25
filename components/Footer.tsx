import { Mail, Route } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-white/5 bg-blue-950/40 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
              <Route size={18} strokeWidth={2.4} />
            </span>
            <span className="font-semibold text-white">Jalanin<span className="text-blue-400">Aja</span></span>
          </div>

          <p className="text-center text-sm text-slate-500">
            Platform pemantauan mobilitas kota berbasis cuaca, peta, dan laporan komunitas.
          </p>

          <a href="mailto:halo@jalaninaja.id" className="inline-flex items-center gap-1 text-sm text-slate-400 hover:text-blue-200">
            <Mail size={13} className="text-blue-300" /> halo@jalaninaja.id
          </a>
        </div>
      </div>
    </footer>
  );
}
