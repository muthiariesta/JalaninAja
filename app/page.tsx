import Link from "next/link";
import { Shield, MapPin, CloudRain, TrendingUp, ArrowRight, CheckCircle2, Zap, Users, Wind, RadioTower, Vote } from "lucide-react";
import CitySearch from "@/components/CitySearch";
import Reveal from "@/components/Reveal";

const POPULAR_CITIES = [
  { name: "Bandung", province: "Jawa Barat" },
  { name: "Jakarta", province: "DKI Jakarta" },
  { name: "Surabaya", province: "Jawa Timur" },
  { name: "Yogyakarta", province: "DI Yogyakarta" },
  { name: "Semarang", province: "Jawa Tengah" },
  { name: "Denpasar", province: "Bali" },
];

const FEATURES = [
  {
    icon: <CloudRain className="text-blue-400" size={20} />,
    title: "Cuaca Realtime",
    desc: "Open-Meteo untuk suhu, kelembapan, angin, presipitasi, UV, dan visibilitas.",
    color: "from-blue-500/10 to-blue-600/5 border-blue-500/20",
  },
  {
    icon: <Wind className="text-cyan-400" size={20} />,
    title: "Kualitas Udara",
    desc: "AQI, PM2.5, dan PM10 untuk membantu pengendara motor menilai risiko paparan udara.",
    color: "from-cyan-500/10 to-cyan-600/5 border-cyan-500/20",
  },
  {
    icon: <RadioTower className="text-red-400" size={20} />,
    title: "Warning BMKG",
    desc: "Peringatan cuaca ekstrem dan gempa terbaru dari BMKG Open Data.",
    color: "from-red-500/10 to-red-600/5 border-red-500/20",
  },
  {
    icon: <Vote className="text-emerald-400" size={20} />,
    title: "Validasi Komunitas",
    desc: "Traveler dapat memberi laporan awal, lalu Road Warrior atau Superadmin memverifikasi data resmi.",
    color: "from-emerald-500/10 to-emerald-600/5 border-emerald-500/20",
  },
  {
    icon: <Shield className="text-violet-400" size={20} />,
    title: "Safety Score",
    desc: "Skor perjalanan dari cuaca, kualitas udara, laporan komunitas, dan warning BMKG.",
    color: "from-violet-500/10 to-violet-600/5 border-violet-500/20",
  },
  {
    icon: <TrendingUp className="text-orange-400" size={20} />,
    title: "Rekomendasi Berangkat",
    desc: "Rule-based insight untuk estimasi jam terbaik sebelum potensi hujan atau jam macet.",
    color: "from-orange-500/10 to-orange-600/5 border-orange-500/20",
  },
];

export default function HomePage() {
  return (
    <div className="bg-city-grid">
      <section className="relative min-h-[90vh] flex flex-col items-center justify-center text-center px-4 py-20">
        <Reveal>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500/10 border border-blue-500/20 mb-8">
            <Zap size={12} className="text-blue-400" />
            <span className="text-blue-300 text-xs font-medium tracking-wide uppercase">
              Smart City & Mobility Platform
            </span>
          </div>
        </Reveal>

        <Reveal delay={80}>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-white max-w-3xl leading-tight mb-6">
            Perjalanan Lebih{" "}
            <span className="bg-gradient-to-r from-blue-400 to-violet-300 bg-clip-text text-transparent">
              Aman
            </span>{" "}
            dengan Data Realtime
          </h1>
        </Reveal>

        <Reveal delay={140}>
          <p className="text-slate-400 text-base sm:text-lg max-w-xl mb-10 leading-relaxed">
            Pantauan kondisi perjalanan kota Indonesia. Pantau cuaca, kualitas udara, gempa BMKG,
            laporan komunitas, dan rekomendasi waktu berangkat sebelum mulai perjalanan.
          </p>
        </Reveal>

        <Reveal delay={200} className="mx-auto w-full max-w-xl mb-12">
          <CitySearch />
        </Reveal>

        <Reveal delay={260}>
          <div className="flex flex-wrap justify-center gap-2">
            <span className="text-slate-500 text-sm my-auto">Kota populer:</span>
            {POPULAR_CITIES.map((city) => (
              <Link
                key={city.name}
                href={`/dashboard?city=${city.name}`}
                className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-slate-300 text-sm hover:bg-white/10 hover:text-white hover:-translate-y-0.5 transition-all"
              >
                <MapPin size={11} className="text-blue-400" />
                {city.name}
              </Link>
            ))}
          </div>
        </Reveal>
      </section>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <Reveal>
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3">
              Pantauan Ringkas untuk Mobilitas Kota
            </h2>
            <p className="text-slate-400 max-w-md mx-auto">
              Pantau cuaca, kualitas udara, warning BMKG, dan laporan komunitas dalam satu dashboard ringkas.
            </p>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {FEATURES.map((feature, index) => (
            <Reveal key={feature.title} delay={index * 70}>
              <div className={`rounded-2xl bg-gradient-to-br ${feature.color} border p-5 hover:-translate-y-1 hover:shadow-2xl hover:shadow-blue-950/20 transition-all duration-300 cursor-default h-full`}>
                <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center mb-4">
                  {feature.icon}
                </div>
                <h3 className="text-white font-semibold mb-2">{feature.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{feature.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 mb-10">
        <Reveal>
          <div className="rounded-2xl bg-gradient-to-r from-blue-600/15 to-violet-600/15 border border-white/10 p-8">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 text-center">
              {[
                { value: "Dinamis", label: "Nama kota Indonesia", icon: <MapPin size={16} className="text-blue-400" /> },
                { value: "Realtime", label: "Cuaca & Udara", icon: <CloudRain size={16} className="text-violet-400" /> },
                { value: "Aktif", label: "Validasi Komunitas", icon: <Users size={16} className="text-emerald-400" /> },
              ].map((stat) => (
                <div key={stat.label} className="flex flex-col items-center gap-2">
                  <div className="flex items-center gap-2">
                    {stat.icon}
                    <span className="text-3xl font-bold text-white">{stat.value}</span>
                  </div>
                  <span className="text-slate-400 text-sm">{stat.label}</span>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </section>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-24 text-center">
        <Reveal>
          <div className="rounded-3xl bg-gradient-to-br from-blue-600/20 to-violet-600/20 border border-blue-500/20 p-10 sm:p-16">
            <h2 className="text-2xl sm:text-3xl font-bold text-white mb-4">
              Butuh peta laporan terverifikasi?
            </h2>
            <p className="text-slate-400 mb-8 max-w-md mx-auto">
              Masuk untuk membuka peta laporan, titik radius 5 km, foto bukti, nama pelapor, dan catatan validasi.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                href="/login"
                className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-xl transition-all hover:-translate-y-0.5"
              >
                Masuk untuk lihat peta
                <ArrowRight size={16} />
              </Link>
              <Link
                href="/register"
                className="flex items-center gap-2 px-6 py-3 bg-white/5 hover:bg-white/10 border border-white/15 text-white font-medium rounded-xl transition-all hover:-translate-y-0.5"
              >
                <CheckCircle2 size={16} className="text-emerald-400" />
                Daftar akun
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
