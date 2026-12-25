"use client";

import { useCallback, useEffect, useState } from "react";

/** Ambil data saat halaman dibuka, simpan data lama saat memuat ulang. loader harus stabil (useCallback / fungsi modul). */
export function useLoad<T>(loader: () => Promise<T>, onError: (error: unknown) => void) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const reload = useCallback(() => loader().then(setData, onError).finally(() => setLoading(false)), [loader, onError]);
  useEffect(() => { void reload(); }, [reload]);
  return { data, loading, reload };
}
