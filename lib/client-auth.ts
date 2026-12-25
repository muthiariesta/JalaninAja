import type { User } from "@/lib/db";

export type StoredAuth = {
  token: string;
  user: User;
};

const STORAGE_KEY = "jalaninaja_auth";
const LEGACY_STORAGE_KEY = "jalaninaja_auth";

let cachedRaw: string | null = null;
let cachedAuth: StoredAuth | null = null;

export function getStoredAuth(): StoredAuth | null {
  if (typeof window === "undefined") return null;
  try {
    // Sesi login sengaja disimpan di sessionStorage agar demo selalu mulai dari mode belum masuk
    // saat tab/browser baru dibuka. LocalStorage lama dari versi sebelumnya dibersihkan.
    window.localStorage.removeItem(LEGACY_STORAGE_KEY);
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    // Referensi yang sama selama isinya sama, supaya aman dipakai useSyncExternalStore.
    if (raw !== cachedRaw) {
      cachedRaw = raw;
      cachedAuth = raw ? JSON.parse(raw) as StoredAuth : null;
    }
    return cachedAuth;
  } catch {
    return null;
  }
}

export function setStoredAuth(auth: StoredAuth) {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(LEGACY_STORAGE_KEY);
  window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(auth));
  window.dispatchEvent(new Event("jalaninaja-auth-change"));
}

export function clearStoredAuth() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(LEGACY_STORAGE_KEY);
  window.sessionStorage.removeItem(STORAGE_KEY);
  window.dispatchEvent(new Event("jalaninaja-auth-change"));
}

export function authHeaders(extra?: HeadersInit): HeadersInit {
  const auth = getStoredAuth();
  return {
    ...(extra || {}),
    ...(auth?.token ? { Authorization: `Bearer ${auth.token}` } : {}),
  };
}

export function getClientVoterId() {
  if (typeof window === "undefined") return "server";
  const auth = getStoredAuth();
  if (auth?.user?.id) return `user-${auth.user.id}`;
  const existing = window.localStorage.getItem("jalaninaja_client_id");
  if (existing) return existing;
  const created = `ja-${crypto.randomUUID()}`;
  window.localStorage.setItem("jalaninaja_client_id", created);
  return created;
}
