"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LogIn, ShieldCheck } from "lucide-react";
import { setStoredAuth } from "@/lib/client-auth";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("traveler@jalaninaja.local");
  const [password, setPassword] = useState("traveler123");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const payload = await response.json();
    setLoading(false);
    if (!response.ok) {
      setError(payload.error || "Gagal masuk.");
      return;
    }
    setStoredAuth({ token: payload.token, user: payload.user });
    router.push(payload.user?.role === "superadmin" ? "/admin" : payload.user?.role === "warrior" ? "/warrior" : "/home");
  };

  return (
    <div className="min-h-screen bg-city-grid px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-md rounded-3xl border border-white/10 bg-white/[0.06] p-6 shadow-2xl backdrop-blur-sm">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-blue-400/20 bg-blue-500/15">
            <LogIn size={20} className="text-blue-200" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Masuk</h1>
            <p className="text-sm text-blue-100/60">Masuk untuk memberi suara, membuat laporan, menyimpan favorit, dan menyusun rencana.</p>
          </div>
        </div>

        {error ? <div className="mb-4 rounded-xl border border-red-400/20 bg-red-500/10 p-3 text-sm text-red-100">{error}</div> : null}

        <form onSubmit={submit} className="space-y-3">
          <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="Email" className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none transition focus:border-blue-400/40" />
          <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" placeholder="Kata sandi" className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none transition focus:border-blue-400/40" />
          <button disabled={loading} className="w-full rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:opacity-50">
            {loading ? "Memproses..." : "Masuk"}
          </button>
        </form>

        <div className="mt-5 rounded-2xl border border-white/10 bg-slate-950/30 p-4 text-xs text-blue-100/70">
          <div className="mb-2 flex items-center gap-2 font-semibold text-blue-100"><ShieldCheck size={14} /> Akun demo</div>
          <p>Superadmin: superadmin@jalaninaja.local / admin123</p>
          <p>Warrior: warrior@jalaninaja.local / warrior123</p>
          <p>Traveler: traveler@jalaninaja.local / traveler123</p>
        </div>

        <p className="mt-5 text-center text-sm text-blue-100/65">
          Belum punya akun? <Link href="/register" className="text-blue-200 underline">Daftar</Link>
        </p>
      </div>
    </div>
  );
}
