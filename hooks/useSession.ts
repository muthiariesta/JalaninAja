"use client";

import { useSyncExternalStore } from "react";
import { getStoredAuth } from "@/lib/client-auth";
import type { User } from "@/lib/db";

const subscribe = (notify: () => void) => {
  window.addEventListener("jalaninaja-auth-change", notify);
  return () => window.removeEventListener("jalaninaja-auth-change", notify);
};
const noop = () => () => {};

/** ready=false selama render server, agar halaman tidak sempat menampilkan status yang salah. */
export function useSession(): { user: User | null; ready: boolean } {
  const user = useSyncExternalStore(subscribe, () => getStoredAuth()?.user ?? null, () => null);
  const ready = useSyncExternalStore(noop, () => true, () => false);
  return { user, ready };
}
