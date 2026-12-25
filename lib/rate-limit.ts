// Simple in-memory rate limiter: max 5 failed login attempts per email per 12 hours
const attempts = new Map<string, { count: number; firstAt: number }>();
const MAX = 5;
const WINDOW_MS = 12 * 60 * 60 * 1000;

export function checkLoginRateLimit(email: string): { allowed: boolean; remainingMs?: number } {
  const now = Date.now();
  const key = email.toLowerCase();
  const entry = attempts.get(key);
  if (entry && now - entry.firstAt < WINDOW_MS) {
    if (entry.count >= MAX) {
      return { allowed: false, remainingMs: WINDOW_MS - (now - entry.firstAt) };
    }
  } else if (entry && now - entry.firstAt >= WINDOW_MS) {
    attempts.delete(key);
  }
  return { allowed: true };
}

export function recordFailedLogin(email: string) {
  const now = Date.now();
  const key = email.toLowerCase();
  const entry = attempts.get(key);
  if (!entry || now - entry.firstAt >= WINDOW_MS) {
    attempts.set(key, { count: 1, firstAt: now });
  } else {
    entry.count++;
  }
}

export function resetLoginAttempts(email: string) {
  attempts.delete(email.toLowerCase());
}
