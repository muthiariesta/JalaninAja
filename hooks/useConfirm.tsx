"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import Dialog from "@/components/ui/Dialog";

type Request = { title: string; message: string; action: string; tone?: "danger" | "primary"; run: () => void | Promise<void> };

export function useConfirm() {
  const [request, setRequest] = useState<Request | null>(null);
  const [busy, setBusy] = useState(false);
  const accept = async () => {
    if (!request) return;
    setBusy(true);
    try { await request.run(); } finally { setBusy(false); setRequest(null); }
  };
  const view = (
    <Dialog open={Boolean(request)} onClose={() => setRequest(null)} title={request?.title || ""} size="sm">
      <p className="text-ink-2">{request?.message}</p>
      <div className="mt-6 grid grid-cols-2 gap-3">
        <Button variant="soft" onClick={() => setRequest(null)}>Batal</Button>
        <Button variant={request?.tone || "primary"} loading={busy} onClick={accept}>{request?.action}</Button>
      </div>
    </Dialog>
  );
  return { ask: setRequest, view };
}
