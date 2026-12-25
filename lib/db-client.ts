import fs from "fs";
import path from "path";
import { createClient, type Client, type InArgs, type InStatement } from "@libsql/client";

/**
 * Satu pintu ke database.
 * - Tanpa env: file SQLite lokal di data/jalaninaja.sqlite (laptop, Docker, VPS).
 * - Dengan DATABASE_URL=libsql://...: database Turso di cloud, untuk hosting tanpa disk permanen.
 */
const LOCAL_DIR = path.join(process.cwd(), "data");
const LOCAL_FILE = path.join(LOCAL_DIR, "jalaninaja.sqlite");

export type SqlParams = unknown[];
type Executor = Pick<Client, "execute">;

let client: Client | null = null;

export function getClient(): Client {
  if (client) return client;
  const url = process.env.DATABASE_URL?.trim();
  if (url) {
    client = createClient({ url, authToken: process.env.DATABASE_AUTH_TOKEN });
  } else {
    fs.mkdirSync(LOCAL_DIR, { recursive: true });
    client = createClient({ url: `file:${LOCAL_FILE}` });
  }
  return client;
}

export async function run(db: Executor, sql: string, params: SqlParams = []): Promise<{ id: number; changes: number }> {
  const result = await db.execute({ sql, args: params as InArgs });
  return { id: Number(result.lastInsertRowid ?? 0), changes: result.rowsAffected };
}

export async function queryAll<T>(db: Executor, sql: string, params: SqlParams = []): Promise<T[]> {
  const result = await db.execute({ sql, args: params as InArgs });
  return result.rows.map((row) => Object.fromEntries(result.columns.map((column, index) => [column, row[index]])) as T);
}

export async function queryOne<T>(db: Executor, sql: string, params: SqlParams = []): Promise<T | null> {
  return (await queryAll<T>(db, sql, params))[0] ?? null;
}

export async function scalar<T>(db: Executor, sql: string, params: SqlParams = []): Promise<T | null> {
  const row = await queryOne<Record<string, T>>(db, sql, params);
  return row ? Object.values(row)[0] : null;
}

/** Banyak tulis sekaligus dalam satu transaksi dan satu perjalanan jaringan. */
export async function runBatch(db: Client, statements: Array<{ sql: string; params?: SqlParams }>): Promise<void> {
  if (!statements.length) return;
  await db.batch(statements.map(({ sql, params = [] }): InStatement => ({ sql, args: params as InArgs })), "write");
}
