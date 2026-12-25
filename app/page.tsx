import Image from "next/image";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import CitySearch from "@/components/forms/CitySearch";
import WeatherDemo from "@/components/landing/WeatherDemo";
import ReportArt from "@/components/reports/ReportArt";
import { REPORT_TYPES, REPORT_TYPE_KEYS } from "@/lib/report-meta";

const CITIES = ["Bandung", "Jakarta", "Surabaya", "Yogyakarta", "Semarang", "Denpasar"];
const STEPS = [
  { title: "Warga melapor", text: "Traveler mengirim foto, lokasi, dan tingkat keparahan dari HP." },
  { title: "Road Warrior memeriksa", text: "Relawan di kota yang sama mencocokkan foto dan titiknya." },
  { title: "Muncul di peta", text: "Laporan yang lolos tampil di peta dan ikut memengaruhi skor perjalanan." },
];

export default function LandingPage() {
  return (
    <>
      <section className="relative overflow-hidden bg-[linear-gradient(#bfe0fb,#e6f4fe_70%,var(--color-canvas))]">
        <div className="page grid items-center pt-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:pt-4 lg:pb-4">
          <div className="relative z-20 lg:py-20">
            <h1 className="text-[2.6rem] leading-[1.05] font-extrabold md:text-6xl">Cek jalan dulu, baru berangkat.</h1>
            <p className="mt-4 max-w-md text-lg text-ink-2">Cuaca, udara, peringatan BMKG, dan laporan jalan dari warga, digabung jadi satu skor perjalanan untuk kotamu.</p>
            <CitySearch className="mt-7 max-w-lg" />
            <div className="mt-4 flex flex-wrap gap-2">
              {CITIES.map((city) => <Link key={city} href={`/dashboard?city=${city}`} className="flex min-h-11 items-center rounded-full bg-white/75 px-4 text-sm font-semibold hover:bg-white">{city}</Link>)}
            </div>
          </div>
          <Image src="/ilustrasi/hero.webp" alt="Miniatur kota dengan Gedung Sate, angkot, bus, dan pengendara motor" width={1800} height={1400} priority sizes="(min-width: 1024px) 760px, 115vw" className="relative z-10 -mx-[9%] mt-2 h-auto w-[118%] max-w-none lg:mx-0 lg:mt-0 lg:-mr-6 lg:w-[calc(100%+1.5rem)]" />
        </div>
      </section>

      <section className="page py-12 md:py-20">
        <h2 className="max-w-2xl text-3xl font-extrabold md:text-4xl">Kota yang sama, saran yang berbeda tiap cuaca</h2>
        <p className="mt-3 mb-7 max-w-xl text-ink-2">Pilih cuacanya dan lihat bagaimana skor perjalanan berubah.</p>
        <WeatherDemo />
      </section>

      <section className="bg-surface py-12 md:py-20">
        <div className="page">
          <h2 className="max-w-2xl text-3xl font-extrabold md:text-4xl">Lima kejadian yang bisa kamu laporkan</h2>
          <ul className="mt-6 flex flex-wrap justify-center gap-x-2 gap-y-6 md:mt-10 md:flex-nowrap md:justify-between">
            {REPORT_TYPE_KEYS.map((type) => (
              <li key={type} className="w-[47%] text-center md:w-auto md:flex-1">
                <ReportArt type={type} sizes="(min-width: 768px) 240px, 45vw" className="mx-auto w-full max-w-52" />
                <b className="mt-1 block">{REPORT_TYPES[type].label}</b>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="page grid items-center gap-8 py-12 md:grid-cols-2 md:py-20">
        <Image src="/ilustrasi/daftar.webp" alt="Angkot hijau melintas di depan warung dan ruko" width={1200} height={1200} sizes="(min-width: 768px) 560px, 90vw" className="mx-auto h-auto w-full max-w-lg" />
        <div>
          <h2 className="text-3xl font-extrabold md:text-4xl">Dicek orang yang tahu jalannya</h2>
          <ol className="mt-7 space-y-6">
            {STEPS.map((step, index) => (
              <li key={step.title} className="flex gap-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-sun font-extrabold">{index + 1}</span>
                <div><h3 className="text-lg font-bold">{step.title}</h3><p className="mt-0.5 text-ink-2">{step.text}</p></div>
              </li>
            ))}
          </ol>
          <div className="mt-8 flex flex-wrap gap-3"><ButtonLink href="/register" size="lg">Daftar jadi Traveler</ButtonLink><ButtonLink href="/login" size="lg" variant="outline">Masuk</ButtonLink></div>
        </div>
      </section>
    </>
  );
}
