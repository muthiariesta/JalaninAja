"use client";

import { useState, type FormEvent } from "react";
import { Pencil } from "@/components/ui/icons";
import CityCombobox from "@/components/forms/CityCombobox";
import { AvatarPicker } from "@/components/ui/Avatar";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Dialog from "@/components/ui/Dialog";
import { Field, Input } from "@/components/ui/Field";
import { api, errorText } from "@/lib/api";
import { getStoredAuth, setStoredAuth } from "@/lib/client-auth";
import type { User } from "@/lib/db";

function AccountForm({ user, onSaved }: { user: User; onSaved: () => void }) {
  const [form, setForm] = useState({ name: user.name, email: user.email, city: user.city || "", avatar: user.avatar });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { data } = await api<{ data?: User }>("/api/profile", { method: "PATCH", body: form });
      const auth = getStoredAuth();
      onSaved();
      if (auth && data) setStoredAuth({ token: auth.token, user: data });
    } catch (reason) { setError(errorText(reason)); setBusy(false); }
  };
  return (
    <form onSubmit={submit} className="space-y-4">
      <AvatarPicker value={form.avatar} onChange={(avatar) => setForm({ ...form, avatar })} />
      <Field label="Nama"><Input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></Field>
      <Field label="Email"><Input type="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></Field>
      <div><label htmlFor="account-city" className="mb-1.5 block text-sm font-semibold">Kota domisili</label><CityCombobox id="account-city" value={form.city} onChange={(city) => setForm((current) => ({ ...current, city }))} /></div>
      {error ? <p role="alert" className="text-sm text-coral-ink">{error}</p> : null}
      <Button type="submit" size="lg" className="w-full" loading={busy}>Simpan profil</Button>
    </form>
  );
}

export default function AccountCard({ user, onSaved }: { user: User; onSaved: () => void }) {
  const [open, setOpen] = useState(false);
  const rows = [["Nama", user.name], ["Username", user.username], ["Email", user.email], [user.role === "warrior" ? "Kota tugas" : "Kota domisili", user.city || "Belum diisi"]];
  return (
    <Card tint="sky" art="rumah" title="Data akun" action={<Button variant="soft" onClick={() => setOpen(true)} icon={<Pencil size={16} />}>Edit</Button>}>
      <dl className="space-y-4">{rows.map(([label, value]) => <div key={label}><dt className="text-sm text-ink-2">{label}</dt><dd className="font-semibold break-words">{value}</dd></div>)}</dl>
      <Dialog open={open} onClose={() => setOpen(false)} title="Edit profil" size="sm"><AccountForm user={user} onSaved={() => { setOpen(false); onSaved(); }} /></Dialog>
    </Card>
  );
}
