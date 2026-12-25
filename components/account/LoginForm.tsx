"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import Button from "@/components/ui/Button";
import { Field, Input, PasswordInput } from "@/components/ui/Field";
import { api, errorText } from "@/lib/api";
import { setStoredAuth } from "@/lib/client-auth";
import type { User } from "@/lib/db";
import { ROLE_HOME } from "@/lib/roles";

export type DemoAccount = { label: string; email: string; password: string };

export default function LoginForm({ demo }: { demo: DemoAccount[] }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { token, user } = await api<{ token: string; user: User }>("/api/auth/login", { method: "POST", body: { email, password } });
      setStoredAuth({ token, user });
      router.push(ROLE_HOME[user.role]);
    } catch (reason) {
      setError(errorText(reason));
      setBusy(false);
    }
  };

  return (
    <>
      <form onSubmit={submit} className="space-y-4">
        <Field label="Email"><Input type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} /></Field>
        <Field label="Kata sandi"><PasswordInput autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} /></Field>
        {error ? <p role="alert" className="rounded-control bg-coral-soft px-4 py-3 text-sm text-coral-ink">{error}</p> : null}
        <Button type="submit" size="lg" className="w-full" loading={busy}>Masuk</Button>
      </form>
      {demo.length ? (
        <div className="mt-6 rounded-tile bg-canvas p-4">
          <p className="mb-2.5 text-sm font-semibold">Coba pakai akun demo</p>
          <div className="flex flex-wrap gap-2">
            {demo.map((account) => <Button key={account.email} variant="outline" className="px-4 text-sm" onClick={() => { setEmail(account.email); setPassword(account.password); setError(""); }}>{account.label}</Button>)}
          </div>
        </div>
      ) : null}
      <p className="mt-6 text-center text-ink-2">Belum punya akun? <Link href="/register" className="font-semibold text-brand-deep hover:underline">Daftar</Link></p>
    </>
  );
}
