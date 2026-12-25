import Logo from "@/components/layout/Logo";

export default function Footer() {
  return (
    <footer className="mt-10 border-t border-line bg-surface pb-24 md:pb-0">
      <div className="page flex flex-col gap-4 py-8 text-sm text-ink-2 md:flex-row md:items-center md:justify-between">
        <Logo />
        <p>Data cuaca dan udara dari Open-Meteo, gempa dan peringatan dari BMKG, peta dari OpenStreetMap.</p>
        <a href="mailto:halo@jalaninaja.id" className="font-semibold text-brand-deep hover:underline">halo@jalaninaja.id</a>
      </div>
    </footer>
  );
}
