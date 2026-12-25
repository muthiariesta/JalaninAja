"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Lock, MapPin, Star, Trash2 } from "lucide-react";
import { authHeaders, getStoredAuth } from "@/lib/client-auth";
import type { FavoriteCity, User } from "@/lib/db";

export default function FavoritesPage() {
  const [favorites, setFavorites] = useState<FavoriteCity[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);

  const fetchFavs = async () => {
    setLoading(true);
    const auth = getStoredAuth();
    setUser(auth?.user || null);
    if (!auth || auth.user.role === "superadmin") {
      setFavorites([]);
      setLoading(false);
      return;
    }
    const res = await fetch("/api/favorites", { headers: authHeaders() });
    const data = await res.json();
    setFavorites(data.data || []);
    setLoading(false);
  };

  useEffect(() => { fetchFavs(); }, []);

  const removeFav = async (city: string) => {
    await fetch(`/api/favorites?city=${encodeURIComponent(city)}`, { method: "DELETE", headers: authHeaders() });
    fetchFavs();
  };

  if (!loading && !user) {
    return (
      <div className="min-h-screen bg-city-grid px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-xl rounded-3xl border border-white/10 bg-white/[0.06] p-6 text-center backdrop-blur-sm">
          <Lock className="mx-auto mb-3 text-blue-200" />
          <h1 className="mb-2 text-2xl font-bold text-white">Favorit hanya untuk pengguna masuk</h1>
          <p className="mb-4 text-sm text-blue-100/65">Masuk sebagai Traveler atau Road Warrior untuk menyimpan kota favorit per akun.</p>
          <div className="flex justify-center gap-2">
            <Link href="/login" className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500">Masuk</Link>
            <Link href="/register" className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-blue-100 hover:bg-white/10">Daftar</Link>
          </div>
        </div>
      </div>
    );
  }

  if (!loading && user?.role === "superadmin") {
    return (
      <div className="min-h-screen bg-city-grid px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-xl rounded-3xl border border-white/10 bg-white/[0.06] p-6 text-center backdrop-blur-sm">
          <Star className="mx-auto mb-3 text-blue-200" />
          <h1 className="mb-2 text-2xl font-bold text-white">Favorit tidak tersedia untuk Superadmin</h1>
          <p className="mb-4 text-sm text-blue-100/65">Superadmin digunakan untuk pemantauan, approval, dan moderasi.</p>
          <Link href="/admin" className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500">Buka Pemantauan</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-city-grid px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8 rounded-3xl border border-white/10 bg-white/[0.06] p-6 backdrop-blur-sm">
          <div className="flex items-center gap-2 mb-1">
            <Star size={16} className="text-yellow-400" />
            <h1 className="text-white font-bold text-2xl">Kota Favorit</h1>
          </div>
          <p className="text-blue-100/65 text-sm ml-6">Favorit tersimpan per akun dan tidak bercampur dengan pengguna lain.</p>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-20 rounded-2xl bg-white/5 border border-white/10 animate-pulse" />
            ))}
          </div>
        ) : favorites.length === 0 ? (
          <div className="text-center py-16 rounded-3xl bg-white/[0.06] border border-white/10 backdrop-blur-sm">
            <div className="w-16 h-16 rounded-2xl bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center mx-auto mb-4">
              <Star size={24} className="text-yellow-400" />
            </div>
            <h3 className="text-white font-semibold mb-2">Belum ada kota favorit</h3>
            <p className="text-blue-100/60 text-sm mb-6 max-w-xs mx-auto">Tambahkan kota dari halaman Pantau Kota.</p>
            <Link href="/dashboard?city=Bandung" className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-xl transition-all">
              Pantau Kota
              <ArrowRight size={14} />
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {favorites.map((fav) => (
              <div key={fav.id} className="flex items-center justify-between p-5 rounded-2xl bg-white/[0.06] border border-white/10 hover:bg-white/[0.09] transition-all group backdrop-blur-sm">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500/20 to-violet-500/20 border border-blue-500/20 flex items-center justify-center">
                    <MapPin size={16} className="text-blue-400" />
                  </div>
                  <div>
                    <p className="text-white font-semibold">{fav.city}</p>
                    <p className="text-blue-100/50 text-sm">{fav.province}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Link href={`/dashboard?city=${encodeURIComponent(fav.city)}`} className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600/80 hover:bg-blue-600 text-white text-xs font-medium rounded-lg transition-all">
                    Cek
                    <ArrowRight size={12} />
                  </Link>
                  <button onClick={() => removeFav(fav.city)} className="p-2 rounded-lg text-slate-400 hover:text-red-300 hover:bg-red-500/10 transition-all" aria-label={`Hapus ${fav.city} dari favorit`}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
