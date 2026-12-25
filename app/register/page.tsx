"use client";

import Link from "next/link";
import { useState } from "react";
import { UserPlus } from "lucide-react";
import CityPicker from "@/components/CityPicker";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [city, setCity] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");
    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password, city }),
    });
    const payload = await response.json();
    setLoading(false);
    if (!response.ok) {
      setError(payload.error || "Gagal mendaftar.");
      return;
    }
    setMessage(payload.message || "Pendaftaran berhasil dan menunggu persetujuan.");
    setName("");
    setEmail("");
    setPassword("");
    setCity("");
  };

  return (
    <div className="min-h-screen bg-city-grid px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-md rounded-3xl border border-white/10 bg-white/[0.06] p-6 shadow-2xl backdrop-blur-sm">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-violet-400/20 bg-violet-500/15">
            <UserPlus size={20} className="text-violet-200" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Daftar</h1>
            <p className="text-sm text-blue-100/60">Akun baru perlu disetujui superadmin.</p>
          </div>
        </div>

        {error ? <div className="mb-4 rounded-xl border border-red-400/20 bg-red-500/10 p-3 text-sm text-red-100">{error}</div> : null}
        {message ? <div className="mb-4 rounded-xl border border-emerald-400/20 bg-emerald-500/10 p-3 text-sm text-emerald-100">{message}</div> : null}

        <form onSubmit={submit} className="space-y-3">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nama" className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none transition focus:border-blue-400/40" />
          <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="Email" className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none transition focus:border-blue-400/40" />
          <CityPicker value={city} onChange={(next) => setCity(next)} placeholder="Kota domisili" />
          <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" placeholder="Kata sandi (min. 6)" className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none transition focus:border-blue-400/40" />
          <button disabled={loading} className="w-full rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:opacity-50">
            {loading ? "Mendaftar..." : "Daftar"}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-blue-100/65">
          Sudah punya akun? <Link href="/login" className="text-blue-200 underline">Masuk</Link>
        </p>
      </div>
    </div>
  );
}
