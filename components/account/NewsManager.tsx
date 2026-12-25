"use client";

import { useState, type FormEvent } from "react";
import { Pencil, Trash2 } from "@/components/ui/icons";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Dialog from "@/components/ui/Dialog";
import { Field, Input, Textarea } from "@/components/ui/Field";
import { useConfirm } from "@/hooks/useConfirm";
import { api, errorText } from "@/lib/api";
import type { WarriorNews } from "@/lib/db";
import { formatDateTime } from "@/lib/format";

/** Form berita, dipakai untuk membuat dan mengedit. */
export function NewsForm({ item, city, onSaved }: { item?: WarriorNews; city: string; onSaved: (message: string) => void }) {
  const [form, setForm] = useState({ title: item?.title || "", body: item?.body || "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api(item ? `/api/warrior-news/${item.id}` : "/api/warrior-news", { method: item ? "PATCH" : "POST", body: { ...form, city } });
      if (!item) setForm({ title: "", body: "" });
      onSaved(item ? "Kabar diperbarui." : `Kabar terbit di Pantau Kota ${city}.`);
    } catch (reason) { setError(errorText(reason)); } finally { setBusy(false); }
  };
  return (
    <form onSubmit={submit} className="space-y-4">
      <Field label="Judul"><Input required value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="Contoh: Pasteur mulai padat" /></Field>
      <Field label="Isi"><Textarea required value={form.body} onChange={(event) => setForm({ ...form, body: event.target.value })} placeholder="Apa yang terjadi dan apa yang sebaiknya dilakukan pengendara?" /></Field>
      {error ? <p role="alert" className="text-sm text-coral-ink">{error}</p> : null}
      <Button type="submit" className="w-full" loading={busy}>{item ? "Simpan perubahan" : "Terbitkan kabar"}</Button>
    </form>
  );
}

export default function NewsManager({ news, onChanged, onError }: { news: WarriorNews[]; onChanged: (message: string) => void; onError: (error: unknown) => void }) {
  const [editing, setEditing] = useState<WarriorNews | null>(null);
  const confirm = useConfirm();
  const remove = (item: WarriorNews) => confirm.ask({
    title: "Hapus kabar ini?", message: `"${item.title}" tidak akan tampil lagi di Pantau Kota.`, action: "Hapus kabar", tone: "danger",
    run: async () => { try { await api(`/api/warrior-news/${item.id}`, { method: "DELETE" }); onChanged("Kabar dihapus."); } catch (error) { onError(error); } },
  });
  if (!news.length) return <p className="text-ink-2">Belum ada kabar yang kamu terbitkan. Tulis yang pertama dari Posko.</p>;
  return (
    <>
      <ul className="divide-y divide-line">
        {news.map((item) => (
          <li key={item.id} className="flex items-start gap-3 py-4 first:pt-0 last:pb-0">
            <div className="min-w-0 flex-1"><p className="flex flex-wrap items-center gap-2 font-bold">{item.title}{item.deleted_at ? <Badge>Dihapus</Badge> : null}</p><p className="mt-1 text-sm text-ink-2">{item.body}</p><p className="mt-1 text-xs text-ink-3">{item.city}, {formatDateTime(item.created_at)}</p></div>
            {item.deleted_at ? null : <div className="flex"><Button variant="ghost" size="icon" aria-label={`Edit ${item.title}`} onClick={() => setEditing(item)} icon={<Pencil size={17} />} /><Button variant="ghost" size="icon" aria-label={`Hapus ${item.title}`} onClick={() => remove(item)} icon={<Trash2 size={17} />} /></div>}
          </li>
        ))}
      </ul>
      <Dialog open={Boolean(editing)} onClose={() => setEditing(null)} title="Edit kabar">{editing ? <NewsForm item={editing} city={editing.city} onSaved={(message) => { setEditing(null); onChanged(message); }} /> : null}</Dialog>
      {confirm.view}
    </>
  );
}
