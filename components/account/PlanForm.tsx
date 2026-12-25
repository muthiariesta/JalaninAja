"use client";

import { useState, type FormEvent } from "react";
import CityCombobox from "@/components/forms/CityCombobox";
import Button from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import { api, errorText } from "@/lib/api";
import type { TravelPlan } from "@/lib/db";
import { toDateInput, toTimeInput } from "@/lib/format";

export default function PlanForm({ plan, homeCity, onSaved }: { plan: TravelPlan | null; homeCity: string; onSaved: (message: string) => void }) {
  const [form, setForm] = useState(() => {
    const date = plan ? new Date(plan.departure_at) : new Date(Date.now() + 60 * 60 * 1000);
    return { originCity: plan?.origin_city || homeCity, destinationCity: plan?.destination_city || "", date: toDateInput(date), time: toTimeInput(date), note: plan?.note || "" };
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const set = (patch: Partial<typeof form>) => setForm((current) => ({ ...current, ...patch }));

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api("/api/travel-plans", { method: plan ? "PATCH" : "POST", body: { id: plan?.id, originCity: form.originCity, destinationCity: form.destinationCity, departureAt: `${form.date}T${form.time}`, note: form.note } });
      onSaved(plan ? "Rencana diperbarui." : "Rencana tersimpan.");
    } catch (reason) { setError(errorText(reason)); setBusy(false); }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <div><label htmlFor="plan-from" className="mb-1.5 block text-sm font-semibold">Dari</label><CityCombobox id="plan-from" value={form.originCity} onChange={(originCity) => set({ originCity })} /></div>
        <div><label htmlFor="plan-to" className="mb-1.5 block text-sm font-semibold">Ke</label><CityCombobox id="plan-to" value={form.destinationCity} onChange={(destinationCity) => set({ destinationCity })} /></div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Tanggal"><Input type="date" required value={form.date} onChange={(event) => set({ date: event.target.value })} /></Field>
        <Field label="Jam"><Input type="time" required value={form.time} onChange={(event) => set({ time: event.target.value })} /></Field>
      </div>
      <Field label="Catatan (boleh kosong)"><Input value={form.note} onChange={(event) => set({ note: event.target.value })} placeholder="Contoh: lewat tol, bawa jas hujan" /></Field>
      {error ? <p role="alert" className="rounded-control bg-coral-soft px-4 py-3 text-sm text-coral-ink">{error}</p> : null}
      <Button type="submit" size="lg" className="w-full" loading={busy}>{plan ? "Simpan perubahan" : "Simpan rencana"}</Button>
    </form>
  );
}
