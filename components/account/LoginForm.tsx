"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import Avatar from "@/components/ui/Avatar";
import Button from "@/components/ui/Button";
import { Field, Input, PasswordInput } from "@/components/ui/Field";
import { api, errorText } from "@/lib/api";
import { setStoredAuth } from "@/lib/client-auth";
import type { User, UserRole } from "@/lib/db";
import { ROLE_HOME, ROLE_LABEL } from "@/lib/roles";

export type QuickLogin = { username: string; password: string; role: UserRole; avatar: number };

export default function LoginForm({ quick }: { quick: QuickLogin[] }) {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const enter = async (username: string, password: string) => {
    setBusy(true);
    setError("");
    try {
      const { token, user } = await api<{ token: string; user: User }>("/api/auth/login", { method: "POST", body: { username, password } });
      setStoredAuth({ token, user });
      router.push(ROLE_HOME[user.role]);
    } catch (reason) {
      setError(errorText(reason));
      setBusy(false);
    }
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    void enter(username, password);
  };

  return (
    <>
      <form onSubmit={submit} className="space-y-4">
        <Field label="Username"><Input autoComplete="username" autoCapitalize="none" spellCheck={false} required value={username} onChange={(event) => setUsername(event.target.value)} /></Field>
        <Field label="Kata sandi"><PasswordInput autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} /></Field>
        {error ? <p role="alert" className="rounded-control bg-coral-soft px-4 py-3 text-sm text-coral-ink">{error}</p> : null}
        <Button type="submit" size="lg" className="w-full" loading={busy}>Masuk</Button>
      </form>
      {quick.length ? (
        <div className="mt-7">
          <p className="mb-2.5 text-sm font-semibold">Langsung coba sebagai</p>
          <div className="grid grid-cols-3 gap-2">
            {quick.map((account) => (
              <button key={account.username} type="button" disabled={busy} onClick={() => enter(account.username, account.password)} className="flex flex-col items-center gap-1.5 rounded-[1.4rem] bg-canvas p-2.5 text-xs font-semibold transition-transform hover:-translate-y-0.5 disabled:opacity-50">
                <Avatar avatar={account.avatar} className="size-14" />{ROLE_LABEL[account.role]}
              </button>
            ))}
          </div>
        </div>
      ) : null}
      <p className="mt-6 text-center text-ink-2">Belum punya akun? <Link href="/register" className="font-semibold text-brand-deep hover:underline">Daftar</Link></p>
    </>
  );
}
