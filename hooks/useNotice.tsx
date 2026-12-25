"use client";

import { useCallback, useMemo, useState } from "react";
import { errorText } from "@/lib/api";
import Toast, { type Notice } from "@/components/ui/Toast";

/** Notifikasi per halaman: notice.ok("..."), notice.fail(error), lalu render notice.view. */
export function useNotice() {
  const [notice, setNotice] = useState<Notice | null>(null);
  const ok = useCallback((text: string) => setNotice({ text, tone: "ok", id: Date.now() }), []);
  const fail = useCallback((error: unknown) => setNotice({ text: typeof error === "string" ? error : errorText(error), tone: "error", id: Date.now() }), []);
  const close = useCallback(() => setNotice(null), []);
  return useMemo(() => ({ ok, fail, view: <Toast notice={notice} onClose={close} /> }), [ok, fail, close, notice]);
}
