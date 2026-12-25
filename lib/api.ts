import { authHeaders } from "@/lib/client-auth";

type Options = { method?: "GET" | "POST" | "PATCH" | "DELETE"; body?: unknown; headers?: Record<string, string> };

/** Pemanggil API tunggal untuk browser. Melempar Error berisi pesan dari server. */
export async function api<T = Record<string, unknown>>(url: string, { method = "GET", body, headers }: Options = {}): Promise<T & { message?: string }> {
  const response = await fetch(url, {
    method,
    cache: "no-store",
    headers: authHeaders({ ...(body === undefined ? {} : { "Content-Type": "application/json" }), ...headers }),
    body: body === undefined ? undefined : JSON.stringify(body),
  }).catch(() => { throw new Error("Tidak bisa terhubung ke server. Cek koneksi internet kamu."); });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.error || "Permintaan gagal diproses. Coba lagi.");
  return payload;
}

export function errorText(error: unknown) {
  return error instanceof Error ? error.message : "Terjadi kesalahan. Coba lagi.";
}
