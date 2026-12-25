"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { AvatarPicker } from "@/components/ui/Avatar";
import Button, { ButtonLink } from "@/components/ui/Button";
import CityCombobox from "@/components/forms/CityCombobox";
import { Field, Input, PasswordInput } from "@/components/ui/Field";
import { api, errorText } from "@/lib/api";

export default function RegisterForm() {
  const [form, setForm] = useState({ avatar: 6, name: "", username: "", email: "", city: "", password: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try { await api("/api/auth/register", { method: "POST", body: form }); setDone(true); } catch (reason) { setError(errorText(reason)); } finally { setBusy(false); }
  };

  if (done) {
    return (
      <div role="status" className="space-y-5">
        <p className="rounded-tile bg-leaf-soft p-4 text-leaf-ink"><b className="block">Pendaftaran terkirim</b>Superadmin akan memeriksa akun @{form.username.toLowerCase()}. Kamu bisa masuk setelah disetujui.</p>
        <ButtonLink href="/dashboard" size="lg" className="w-full">Lihat Pantau Kota dulu</ButtonLink>
      </div>
    );
  }
  return (
    <>
      <form onSubmit={submit} className="space-y-4">
        <AvatarPicker value={form.avatar} onChange={(avatar) => setForm({ ...form, avatar })} />
        <Field label="Nama"><Input autoComplete="name" required minLength={2} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></Field>
        <Field label="Username" hint="Dipakai untuk masuk. Huruf kecil, angka, titik, atau garis bawah."><Input autoComplete="username" autoCapitalize="none" spellCheck={false} required minLength={3} maxLength={20} value={form.username} onChange={(event) => setForm({ ...form, username: event.target.value.toLowerCase().replace(/[^a-z0-9._]/g, "") })} /></Field>
        <Field label="Email"><Input type="email" autoComplete="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></Field>
        <div>
          <label htmlFor="register-city" className="mb-1.5 block text-sm font-semibold">Kota domisili</label>
          <CityCombobox id="register-city" value={form.city} onChange={(city) => setForm((current) => ({ ...current, city }))} />
          <p className="mt-1.5 text-xs text-ink-3">Kamu bisa mengirim laporan untuk kota ini.</p>
        </div>
        <Field label="Kata sandi" hint="Minimal 6 karakter."><PasswordInput autoComplete="new-password" required minLength={6} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} /></Field>
        {error ? <p role="alert" className="rounded-control bg-coral-soft px-4 py-3 text-sm text-coral-ink">{error}</p> : null}
        <Button type="submit" size="lg" className="w-full" loading={busy}>Daftar</Button>
      </form>
      <p className="mt-6 text-center text-ink-2">Sudah punya akun? <Link href="/login" className="font-semibold text-brand-deep hover:underline">Masuk</Link></p>
    </>
  );
}
