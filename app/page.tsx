import Image from "next/image";
import Link from "next/link";
import Art, { type ArtName } from "@/components/ui/Art";
import { ButtonLink } from "@/components/ui/Button";
import CitySearch from "@/components/forms/CitySearch";
import WeatherDemo from "@/components/landing/WeatherDemo";
import ReportArt from "@/components/reports/ReportArt";
import { REPORT_TYPES, REPORT_TYPE_KEYS } from "@/lib/report-meta";
import { TINT, type Tint } from "@/lib/tint";
import { cn } from "@/lib/cn";

const CITIES = ["Bandung", "Jakarta", "Surabaya", "Yogyakarta", "Semarang", "Denpasar"];
const STEPS: Array<{ title: string; text: string; art: ArtName; tint: Tint }> = [
  { title: "Warga melapor", text: "Kirim foto, lokasi, dan tingkat keparahannya dari HP.", art: "toa", tint: "lilac" },
  { title: "Road Warrior memeriksa", text: "Relawan di kota yang sama mencocokkan foto dan titiknya.", art: "helm", tint: "sky" },
  { title: "Muncul di peta", text: "Laporan yang lolos ikut memengaruhi skor perjalanan.", art: "peta", tint: "mint" },
];
const TILES: Array<{ span: string; tint: Tint }> = [
  { span: "md:col-span-3", tint: "sun" }, { span: "md:col-span-3", tint: "sky" }, { span: "md:col-span-2", tint: "coral" }, { span: "md:col-span-2", tint: "mint" }, { span: "col-span-2 md:col-span-2", tint: "lilac" },
];

export default function LandingPage() {
  return (
    <>
      <section className="relative overflow-hidden bg-[linear-gradient(#b4dbfb,#d5ebfd_65%,transparent)]">
        <div className="page grid items-center pt-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:pt-4 lg:pb-4">
          <div className="relative z-20 lg:py-20">
            <h1 className="text-[3.1rem] leading-[0.98] md:text-7xl">Cek jalan dulu, baru berangkat.</h1>
            <p className="mt-5 max-w-md text-lg text-ink-2">Cuaca, udara, peringatan BMKG, dan laporan jalan dari warga, digabung jadi satu skor perjalanan untuk kotamu.</p>
            <CitySearch className="mt-7 max-w-lg" />
            <div className="mt-4 flex flex-wrap gap-2">
              {CITIES.map((city) => <Link key={city} href={`/dashboard?city=${city}`} className="flex min-h-11 items-center rounded-full bg-white/75 px-4 text-sm font-semibold hover:bg-sun">{city}</Link>)}
            </div>
          </div>
          <Image src="/ilustrasi/hero.webp" alt="Miniatur kota dengan Gedung Sate, angkot, bus, dan pengendara motor" width={1800} height={1400} priority sizes="(min-width: 1024px) 760px, 115vw" className="relative z-10 -mx-[9%] mt-2 h-auto w-[118%] max-w-none lg:mx-0 lg:mt-0 lg:-mr-6 lg:w-[calc(100%+1.5rem)]" />
        </div>
      </section>

      <section className="page py-12 md:py-20">
        <h2 className="max-w-2xl text-4xl leading-[1.05] md:text-5xl">Kota yang sama, saran yang berbeda tiap cuaca</h2>
        <p className="mt-3 mb-7 max-w-xl text-ink-2">Pilih cuacanya dan lihat jarum skornya bergerak.</p>
        <WeatherDemo />
      </section>

      <section className="page pb-12 md:pb-20">
        <h2 className="max-w-2xl text-4xl leading-[1.05] md:text-5xl">Lihat ini di jalan? Laporkan.</h2>
        <ul className="mt-12 grid grid-cols-2 gap-x-3 gap-y-10 md:mt-16 md:grid-cols-6 md:gap-x-5 md:gap-y-14">
          {REPORT_TYPE_KEYS.map((type, index) => (
            <li key={type} className={cn("tinted relative flex h-36 items-end rounded-[2.25rem] p-5 md:h-44", index % 2 ? "rounded-tl-[5rem]" : "rounded-tr-[5rem]", TINT[TILES[index].tint], TILES[index].span)}>
              <ReportArt type={type} sizes="240px" className={cn("absolute bottom-10 h-36 w-auto md:bottom-6 md:h-48", index % 2 ? "left-2 md:left-6" : "right-2 md:right-6")} />
              <b className={cn("font-display text-lg leading-none font-normal md:max-w-32 md:text-2xl", index % 2 ? "ml-auto text-right" : null)}>{REPORT_TYPES[type].label}</b>
            </li>
          ))}
        </ul>
      </section>

      <section className="page grid items-center gap-10 pb-12 md:grid-cols-2 md:pb-20">
        <Image src="/ilustrasi/daftar.webp" alt="Angkot hijau melintas di depan warung dan ruko" width={1200} height={1200} sizes="(min-width: 768px) 560px, 90vw" className="mx-auto h-auto w-full max-w-lg" />
        <div>
          <h2 className="text-4xl leading-[1.05] md:text-5xl">Dicek orang yang tahu jalannya</h2>
          <div className="relative mt-8">
            <span aria-hidden className="absolute top-8 bottom-8 left-[2.35rem] w-5 rounded-full bg-[#7382ab]"><span className="absolute inset-y-3 left-1/2 border-l-3 border-dashed border-[#fff3cf]" /></span>
          <ol className="space-y-5">
            {STEPS.map((step) => (
              <li key={step.title} className="relative flex items-center gap-4">
                <Art name={step.art} className="size-24 shrink-0" />
                <div className={cn("tinted flex-1 rounded-[1.75rem] rounded-bl-md p-4 md:p-5", TINT[step.tint])}><h3 className="font-display text-xl leading-tight">{step.title}</h3><p className="mt-1 text-[0.9375rem]">{step.text}</p></div>
              </li>
            ))}
          </ol>
          </div>
          <div className="mt-8 flex flex-wrap gap-3"><ButtonLink href="/register" size="lg">Daftar jadi Traveler</ButtonLink><ButtonLink href="/login" size="lg" variant="outline">Masuk</ButtonLink></div>
        </div>
      </section>
    </>
  );
}
