import type { NextRequest } from "next/server";
import { getUserByToken, type User, type UserRole } from "@/lib/db";

export function getBearerToken(request: NextRequest): string {
  const header = request.headers.get("authorization") || "";
  if (header.toLowerCase().startsWith("bearer ")) return header.slice(7).trim();
  return request.cookies.get("jalaninaja_token")?.value || "";
}

export async function getCurrentUser(request: NextRequest): Promise<User | null> {
  const token = getBearerToken(request);
  if (!token) return null;
  return getUserByToken(token);
}

export async function requireUser(request: NextRequest): Promise<User> {
  const user = await getCurrentUser(request);
  if (!user) throw new Error("UNAUTHORIZED");
  return user;
}

export async function requireRole(request: NextRequest, roles: UserRole[]): Promise<User> {
  const user = await requireUser(request);
  if (!roles.includes(user.role)) throw new Error("FORBIDDEN");
  return user;
}
