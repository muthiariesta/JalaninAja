"use client";

import { Check, X } from "@/components/ui/icons";
import Button from "@/components/ui/Button";
import { useConfirm } from "@/hooks/useConfirm";
import { api } from "@/lib/api";

type Notice = { ok: (message: string) => void; fail: (error: unknown) => void };

/** Aksi admin atas akun dan pengajuan, dengan konfirmasi untuk yang mencabut akses. */
export function useReview(notice: Notice, reload: () => Promise<unknown>) {
  const confirm = useConfirm();
  const act = async (request: () => Promise<unknown>, message: string) => {
    try { await request(); notice.ok(message); await reload(); } catch (error) { notice.fail(error); }
  };
  const review = (url: string, id: number, name: string) => (
    <>
      <Button variant="danger-soft" icon={<X size={17} />} onClick={() => confirm.ask({ title: `Tolak ${name}?`, message: "Pengajuan ini akan ditandai ditolak.", action: "Tolak", tone: "danger", run: () => act(() => api(url, { method: "PATCH", body: { id, action: "reject" } }), `${name} ditolak.`) })}>Tolak</Button>
      <Button variant="success" icon={<Check size={17} />} onClick={() => act(() => api(url, { method: "PATCH", body: { id, action: "approve" } }), `${name} disetujui.`)}>Setujui</Button>
    </>
  );
  const revoke = (id: number, name: string) => confirm.ask({ title: `Cabut akses ${name}?`, message: "Akun ini langsung keluar dan tidak bisa masuk lagi.", action: "Cabut akses", tone: "danger", run: () => act(() => api(`/api/admin/users?id=${id}`, { method: "DELETE" }), `Akses ${name} dicabut.`) });
  return { review, revoke, act, view: confirm.view };
}
