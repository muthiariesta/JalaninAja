import crypto from "crypto";
import type { Client } from "@libsql/client";
import { getClient, queryAll, queryOne, run, runBatch, scalar } from "@/lib/db-client";
import { SEED_REPORTS } from "@/lib/seed-reports";
import { coreAccounts, demoEnabled } from "@/lib/accounts";

export type ReportType =
  | "macet"
  | "banjir"
  | "tutup"
  | "longsor"
  | "kecelakaan";
export type ReportSeverity = "baik" | "sedang" | "buruk";
export type ReportStatus = "pending" | "verified" | "rejected" | "resolved";
export type UserRole = "superadmin" | "warrior" | "traveler";
export type UserStatus = "pending" | "active" | "rejected" | "deleted";
export type WarriorApplicationStatus = "pending" | "approved" | "rejected";

export interface User {
  id: number;
  username: string;
  avatar: number;
  name: string;
  email: string;
  city: string | null;
  role: UserRole;
  status: UserStatus;
  reputation: number;
  created_at: string;
  approved_at: string | null;
  city_changed_at: string | null;
}

export interface Report {
  id: number;
  city: string;
  type: ReportType;
  location: string;
  district: string | null;
  description: string;
  severity: ReportSeverity;
  status: ReportStatus;
  reported_at: string;
  upvotes: number;
  downvotes: number;
  latitude: number | null;
  longitude: number | null;
  photo_url: string | null;
  source: "community" | "weather_auto";
  auto_detected: number;
  user_id: number | null;
  validation_note: string | null;
  moderated_at: string | null;
  moderated_by: number | null;
  reporter_name?: string | null;
  reporter_role?: UserRole | null;
  moderator_name?: string | null;
  moderator_role?: UserRole | null;
  penalty_applied?: number;
}

export interface FavoriteCity {
  id: number;
  user_id: number;
  city: string;
  province: string;
  added_at: string;
}

export interface WarriorCity {
  id: number;
  user_id: number;
  city: string;
  province: string;
  added_at: string;
}

export interface TravelPlan {
  id: number;
  user_id: number;
  origin_city: string;
  destination_city: string;
  departure_at: string;
  note: string | null;
  created_at: string;
}

export interface WarriorApplication {
  id: number;
  user_id: number;
  name: string;
  email: string;
  reason: string;
  status: WarriorApplicationStatus;
  created_at: string;
  reviewed_at: string | null;
}

export interface WarriorNews {
  id: number;
  user_id: number;
  city: string;
  title: string;
  body: string;
  created_at: string;
  deleted_at?: string | null;
  author_name?: string | null;
  author_avatar?: number | null;
}

export interface NewReportInput {
  city: string;
  type: ReportType;
  location: string;
  description: string;
  severity: ReportSeverity;
  latitude?: number | null;
  longitude?: number | null;
  district?: string | null;
  photoUrl?: string | null;
  source?: "community" | "weather_auto";
  autoDetected?: boolean;
  userId?: number | null;
  userRole?: UserRole | null;
}


// Disimpan di globalThis karena Next bisa memuat modul ini lebih dari sekali dalam satu proses.
const shared = globalThis as typeof globalThis & { jalaninajaDb?: Promise<Client> };

function getDb(): Promise<Client> {
  if (!shared.jalaninajaDb) {
    const ready = (async () => {
      const db = getClient();
      await initializeSchema(db);
      await syncCoreAccounts(db);
      if (demoEnabled()) {
        await seedUsers(db);
        await seedReports(db);
        await refreshDemo(db);
      }
      await backfillUsernames(db);
      await normalizeVerifiedReportValidation(db);
      return db;
    })();
    // Koneksi yang gagal tidak boleh tersimpan; permintaan berikutnya mencoba lagi.
    ready.catch(() => { shared.jalaninajaDb = undefined; });
    shared.jalaninajaDb = ready;
  }
  return shared.jalaninajaDb;
}

async function tableColumns(db: Client, table: string): Promise<string[]> {
  return (await queryAll<{ name: string }>(db, `PRAGMA table_info(${table})`)).map((row) => row.name);
}

async function hasTable(db: Client, table: string): Promise<boolean> {
  return !!await queryOne<{ name: string }>(
    db,
    "SELECT name FROM sqlite_master WHERE type = 'table' AND name = ?",
    [table],
  );
}

async function addColumnIfMissing(db: Client, table: string, column: string, definition: string) {
  const columns = await tableColumns(db, table);
  if (!columns.includes(column)) await run(db, `ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
}

function createPasswordHash(password: string, salt = crypto.randomBytes(16).toString("hex")): string {
  const hash = crypto.pbkdf2Sync(password, salt, 120000, 32, "sha256").toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, hash] = storedHash.split(":");
  if (!salt || !hash) return false;
  const next = crypto.pbkdf2Sync(password, salt, 120000, 32, "sha256").toString("hex");
  return crypto.timingSafeEqual(Buffer.from(hash), Buffer.from(next));
}

function publicUserColumns(prefix = "") {
  const p = prefix ? `${prefix}.` : "";
  return `${p}id, ${p}username, ${p}avatar, ${p}name, ${p}email, ${p}city, ${p}role, ${p}status, ${p}reputation, ${p}created_at, ${p}approved_at, ${p}city_changed_at`;
}

function reportSelectSql(where = "", order = "ORDER BY datetime(r.reported_at) DESC") {
  return `
    SELECT r.id, r.city, r.type, r.location, r.district, r.description, r.severity, r.status,
           r.reported_at, r.upvotes, r.downvotes, r.latitude, r.longitude, r.photo_url,
           r.source, r.auto_detected, r.user_id, r.validation_note, r.moderated_at, r.moderated_by, r.penalty_applied,
           u.name AS reporter_name, u.role AS reporter_role,
           m.name AS moderator_name, m.role AS moderator_role
    FROM reports r
    LEFT JOIN users u ON u.id = r.user_id
    LEFT JOIN users m ON m.id = r.moderated_by
    ${where}
    ${order}
  `;
}

async function initializeSchema(db: Client) {
  await db.executeMultiple(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      city TEXT,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'traveler',
      status TEXT NOT NULL DEFAULT 'pending',
      reputation INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      approved_at TEXT,
      approved_by INTEGER
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      token TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL,
      expires_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS warrior_applications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      reason TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      created_at TEXT NOT NULL,
      reviewed_at TEXT,
      reviewed_by INTEGER
    );

    CREATE TABLE IF NOT EXISTS travel_plans (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      origin_city TEXT NOT NULL,
      destination_city TEXT NOT NULL,
      departure_at TEXT NOT NULL,
      note TEXT,
      created_at TEXT NOT NULL,
      deleted_at TEXT
    );

    CREATE TABLE IF NOT EXISTS reports (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      city TEXT NOT NULL,
      type TEXT NOT NULL,
      location TEXT NOT NULL,
      district TEXT,
      description TEXT NOT NULL,
      severity TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      reported_at TEXT NOT NULL,
      upvotes INTEGER NOT NULL DEFAULT 0,
      downvotes INTEGER NOT NULL DEFAULT 0,
      latitude REAL,
      longitude REAL,
      photo_url TEXT,
      source TEXT NOT NULL DEFAULT 'community',
      auto_detected INTEGER NOT NULL DEFAULT 0,
      user_id INTEGER,
      validation_note TEXT,
      moderated_at TEXT,
      moderated_by INTEGER,
      penalty_applied INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS warrior_news (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      city TEXT NOT NULL,
      title TEXT NOT NULL,
      body TEXT NOT NULL,
      created_at TEXT NOT NULL,
      deleted_at TEXT
    );

    CREATE TABLE IF NOT EXISTS favorite_cities (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      city TEXT NOT NULL,
      province TEXT NOT NULL,
      added_at TEXT NOT NULL,
      UNIQUE(user_id, city)
    );

    CREATE TABLE IF NOT EXISTS warrior_cities (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      city TEXT NOT NULL,
      province TEXT NOT NULL,
      added_at TEXT NOT NULL,
      UNIQUE(user_id, city)
    );

    CREATE TABLE IF NOT EXISTS report_votes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      report_id INTEGER NOT NULL,
      voter_id TEXT NOT NULL,
      vote TEXT NOT NULL,
      voted_at TEXT NOT NULL,
      UNIQUE(report_id, voter_id)
    );
  `);

  await addColumnIfMissing(db, "reports", "district", "TEXT");
  await addColumnIfMissing(db, "reports", "photo_url", "TEXT");
  await addColumnIfMissing(db, "reports", "source", "TEXT NOT NULL DEFAULT 'community'");
  await addColumnIfMissing(db, "reports", "auto_detected", "INTEGER NOT NULL DEFAULT 0");
  await addColumnIfMissing(db, "reports", "user_id", "INTEGER");
  await addColumnIfMissing(db, "reports", "validation_note", "TEXT");
  await addColumnIfMissing(db, "reports", "moderated_at", "TEXT");
  await addColumnIfMissing(db, "reports", "moderated_by", "INTEGER");
  await addColumnIfMissing(db, "reports", "penalty_applied", "INTEGER NOT NULL DEFAULT 0");
  await addColumnIfMissing(db, "users", "city", "TEXT");
  await addColumnIfMissing(db, "warrior_news", "deleted_at", "TEXT");
  await addColumnIfMissing(db, "report_votes", "user_id", "INTEGER");
  await addColumnIfMissing(db, "users", "city_changed_at", "TEXT");
  await addColumnIfMissing(db, "users", "username", "TEXT");
  await addColumnIfMissing(db, "users", "avatar", "INTEGER NOT NULL DEFAULT 6");
  await run(db, "CREATE UNIQUE INDEX IF NOT EXISTS users_username ON users (username)");

  const favoriteColumns = await tableColumns(db, "favorite_cities");
  if (await hasTable(db, "favorite_cities") && !favoriteColumns.includes("user_id")) {
    await run(db, "ALTER TABLE favorite_cities RENAME TO favorite_cities_old");
    await run(db, `
      CREATE TABLE favorite_cities (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        city TEXT NOT NULL,
        province TEXT NOT NULL,
        added_at TEXT NOT NULL,
        UNIQUE(user_id, city)
      )
    `);
    await run(db, `
      INSERT OR IGNORE INTO favorite_cities (user_id, city, province, added_at)
      SELECT 1, city, province, added_at FROM favorite_cities_old
    `);
    await run(db, "DROP TABLE favorite_cities_old");
  }

  await run(db, "UPDATE reports SET severity = 'baik' WHERE severity = 'rendah'");
  await run(db, "UPDATE reports SET severity = 'buruk' WHERE severity = 'tinggi'");
  await run(db, "UPDATE reports SET status = 'pending' WHERE status NOT IN ('pending', 'verified', 'rejected', 'resolved')");
  await run(db, "UPDATE reports SET source = 'community' WHERE source IS NULL OR source = ''");
  await run(db, "UPDATE reports SET auto_detected = 0 WHERE auto_detected IS NULL");

}

/** Membuat akun bawaan dan menyamakan kata sandinya dengan env. */
async function syncCoreAccounts(db: Client) {
  const now = new Date().toISOString();
  for (const account of coreAccounts()) {
    const existing = await queryOne<{ id: number; username: string | null; password_hash: string }>(db, "SELECT id, username, password_hash FROM users WHERE LOWER(email) = ?", [account.email]);
    if (!existing) {
      await run(
        db,
        "INSERT INTO users (username, avatar, name, email, city, password_hash, role, status, reputation, created_at, approved_at) VALUES (?, ?, ?, ?, ?, ?, ?, 'active', ?, ?, ?)",
        [account.username, account.avatar, account.name, account.email, account.city, createPasswordHash(account.password), account.role, account.reputation, now, now],
      );
      continue;
    }
    if (existing.username !== account.username) await run(db, "UPDATE users SET username = ?, avatar = ? WHERE id = ?", [account.username, account.avatar, existing.id]);
    if (!verifyPassword(account.password, existing.password_hash)) await run(db, "UPDATE users SET password_hash = ? WHERE id = ?", [createPasswordHash(account.password), existing.id]);
  }
}

/** Akun dari versi lama belum punya username: ambil dari bagian depan emailnya. */
async function backfillUsernames(db: Client) {
  const rows = await queryAll<{ id: number; email: string }>(db, "SELECT id, email FROM users WHERE username IS NULL OR username = ''");
  for (const { id, email } of rows) {
    const base = email.split("@")[0].toLowerCase().replace(/[^a-z0-9._]/g, "").slice(0, 16).padEnd(3, "0");
    const taken = await queryOne(db, "SELECT id FROM users WHERE username = ?", [base]);
    await run(db, "UPDATE users SET username = ? WHERE id = ?", [taken ? `${base}${id}` : base, id]);
  }
}

/** Laporan dan kabar demo digeser ke waktu sekarang kalau sudah basi, supaya demonya tidak kosong. Data buatan pengguna tidak disentuh. */
async function refreshDemo(db: Client) {
  const DAY = 24 * 60 * 60 * 1000;
  const seeds = new Set(SEED_REPORTS.map((report) => `${report.city}|${report.location}|${report.description}`));
  const rows = (await queryAll<{ id: number; city: string; location: string; description: string; reported_at: string; moderated_at: string | null }>(db, "SELECT id, city, location, description, reported_at, moderated_at FROM reports WHERE source = 'community'"))
    .filter((row) => seeds.has(`${row.city}|${row.location}|${row.description}`));
  if (!rows.length) return;
  const newest = Math.max(...rows.map((row) => new Date(row.reported_at).getTime()));
  const shift = Date.now() - 12 * 60 * 1000 - newest;
  if (shift < DAY) return;
  const move = (value: string) => new Date(new Date(value).getTime() + shift).toISOString();
  await runBatch(db, rows.map((row) => ({ sql: "UPDATE reports SET reported_at = ?, moderated_at = ? WHERE id = ?", params: [move(row.reported_at), row.moderated_at && move(row.moderated_at), row.id] })));
  await runBatch(db, DEMO_NEWS.map(([city, title, , hoursAgo]) => ({ sql: "UPDATE warrior_news SET created_at = ? WHERE city = ? AND title = ?", params: [new Date(Date.now() - hoursAgo * 60 * 60 * 1000).toISOString(), city, title] })));
}

async function seedUsers(db: Client) {
  const now = new Date().toISOString();
  const seeds = [
    { avatar: 4, name: "Nadia Pratama", email: "nadia@jalaninaja.local", role: "traveler" as UserRole, status: "active" as UserStatus, reputation: 34, city: "Jakarta" },
    { avatar: 1, name: "Bima Setiawan", email: "bima@jalaninaja.local", role: "traveler" as UserRole, status: "pending" as UserStatus, reputation: 0, city: "Surabaya" },
    { avatar: 2, name: "Citra Laras", email: "citra@jalaninaja.local", role: "traveler" as UserRole, status: "rejected" as UserStatus, reputation: 0, city: "Yogyakarta" },
    { avatar: 3, name: "Dewa Warrior", email: "dewa@jalaninaja.local", role: "warrior" as UserRole, status: "active" as UserStatus, reputation: 64, city: "Jakarta" },
    { avatar: 2, name: "Maya Warrior", email: "maya@jalaninaja.local", role: "warrior" as UserRole, status: "active" as UserStatus, reputation: 58, city: "Surabaya" },
    { avatar: 4, name: "Tara Utami", email: "tara@jalaninaja.local", role: "traveler" as UserRole, status: "pending" as UserStatus, reputation: 0, city: "Bandung" },
    { avatar: 5, name: "Ilham Ramadhan", email: "ilham@jalaninaja.local", role: "traveler" as UserRole, status: "active" as UserStatus, reputation: 18, city: "Semarang" },
    { avatar: 4, name: "Salsa Wijaya", email: "salsa@jalaninaja.local", role: "traveler" as UserRole, status: "active" as UserStatus, reputation: 28, city: "Denpasar" },
  ];

  const password = createPasswordHash(crypto.randomBytes(18).toString("hex"));
  for (const seed of seeds) {
    const existing = await queryOne<{ id: number }>(db, "SELECT id FROM users WHERE LOWER(email) = LOWER(?)", [seed.email]);
    if (existing) {
      await run(db, "UPDATE users SET city = COALESCE(city, ?), avatar = CASE WHEN avatar = 6 THEN ? ELSE avatar END WHERE id = ?", [seed.city, seed.avatar, existing.id]);
      continue;
    }
    await run(db, "INSERT INTO users (username, avatar, name, email, city, password_hash, role, status, reputation, created_at, approved_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
      [seed.email.split("@")[0], seed.avatar, seed.name, seed.email.toLowerCase(), seed.city, password, seed.role, seed.status, seed.reputation, now, seed.status === "active" ? now : null],
    );
  }

  const hasApps = (await scalar<number>(db, "SELECT COUNT(*) AS count FROM warrior_applications")) || 0;
  if (hasApps === 0) {
    const appUser = await queryOne<{ id: number }>(db, "SELECT id FROM users WHERE email = ?", ["nadia@jalaninaja.local"]);
    if (appUser) await run(db, "INSERT INTO warrior_applications (user_id, reason, status, created_at) VALUES (?, ?, 'pending', ?)", [appUser.id, "Saya sering memantau rute Kuningan dan Semanggi saat pulang kerja.", now]);
  }
}


const CITY_CENTER: Record<string, { lat: number; lon: number }> = {
  Jakarta: { lat: -6.2088, lon: 106.8456 }, Bandung: { lat: -6.9175, lon: 107.6191 }, Surabaya: { lat: -7.2575, lon: 112.7521 },
  Yogyakarta: { lat: -7.7956, lon: 110.3695 }, Semarang: { lat: -6.9932, lon: 110.4203 }, Denpasar: { lat: -8.6705, lon: 115.2126 },
  Makassar: { lat: -5.1477, lon: 119.4327 }, Medan: { lat: 3.5952, lon: 98.6722 }, Palembang: { lat: -2.9761, lon: 104.7754 },
  Pekanbaru: { lat: 0.5071, lon: 101.4478 }, Malang: { lat: -7.9797, lon: 112.6304 }, Bekasi: { lat: -6.2383, lon: 106.9756 },
  Depok: { lat: -6.4025, lon: 106.7942 }, Bogor: { lat: -6.5971, lon: 106.8060 }, Mataram: { lat: -8.5833, lon: 116.1167 },
  Kupang: { lat: -10.1772, lon: 123.6070 }, Manado: { lat: 1.4748, lon: 124.8421 }, Jayapura: { lat: -2.5337, lon: 140.7181 },
};

function hashText(text: string): number {
  return text.split("").reduce((sum, char) => sum + char.charCodeAt(0), 0);
}

function demoPoint(city: string, location: string, index: number) {
  const base = CITY_CENTER[city] || { lat: -6.2, lon: 106.8 };
  const hash = hashText(`${city}-${location}-${index}`);
  const angle = ((hash % 360) * Math.PI) / 180;
  const radius = 0.006 + (hash % 5) * 0.002;
  return { lat: Number((base.lat + Math.sin(angle) * radius).toFixed(6)), lon: Number((base.lon + Math.cos(angle) * radius).toFixed(6)) };
}

function verificationTimestampFromReportedAt(reportedAt: string, offsetMinutes = 10) {
  const reportedTime = new Date(reportedAt).getTime();
  const base = Number.isFinite(reportedTime) ? reportedTime : Date.now();
  return new Date(base + offsetMinutes * 60 * 1000).toISOString();
}

function defaultValidationNote(type: ReportType, source: "community" | "weather_auto" = "community") {
  if (source === "weather_auto") {
    return "Validasi otomatis: kondisi cuaca berisiko terdeteksi dari data cuaca dan layak ditampilkan sebagai peringatan perjalanan.";
  }
  const notes: Record<ReportType, string> = {
    macet: "Validasi Road Warrior: kepadatan lalu lintas sesuai laporan lapangan dan layak ditampilkan pada peta serta dashboard.",
    banjir: "Validasi Road Warrior: genangan terkonfirmasi di sekitar lokasi sehingga laporan layak ditampilkan kepada pengguna.",
    tutup: "Validasi Road Warrior: pembatasan atau penutupan akses terkonfirmasi dan relevan untuk informasi perjalanan.",
    longsor: "Validasi Road Warrior: hambatan longsor terkonfirmasi di area laporan dan perlu ditampilkan sebagai peringatan rute.",
    kecelakaan: "Validasi Road Warrior: insiden lalu lintas terkonfirmasi di sekitar lokasi dan masih relevan untuk kewaspadaan pengguna.",
  };
  return notes[type];
}

function moderatorIdForCity(city: string) {
  if (city === "Jakarta") return 7;
  if (city === "Surabaya") return 8;
  return 2;
}

async function normalizeVerifiedReportValidation(db: Client) {
  const rows = await queryAll<{
    id: number;
    city: string;
    type: ReportType;
    source: "community" | "weather_auto";
    reported_at: string;
    validation_note: string | null;
    moderated_by: number | null;
  }>(
    db,
    "SELECT id, city, type, source, reported_at, validation_note, moderated_by FROM reports WHERE status = 'verified'",
  );

  const updates = rows.flatMap((report) => {
    const genericNote = "Sudah ditinjau oleh Road Warrior kota terkait.";
    const needsNote = !report.validation_note?.trim() || report.validation_note.trim() === genericNote;
    const needsModerator = report.source === "community" && report.moderated_by === null;
    if (!needsNote && !needsModerator) return [];
    return [{
      sql: "UPDATE reports SET validation_note = ?, moderated_at = ?, moderated_by = ? WHERE id = ?",
      params: [
        needsNote ? defaultValidationNote(report.type, report.source) : report.validation_note,
        verificationTimestampFromReportedAt(report.reported_at),
        needsModerator ? moderatorIdForCity(report.city) : report.moderated_by,
        report.id,
      ],
    }];
  });
  await runBatch(db, updates);
}

const DEMO_NEWS: Array<[city: string, title: string, body: string, hoursAgo: number]> = [
  ["Bandung", "Pantauan Dago dan Pasteur", "Road Warrior melaporkan arus wisata mulai padat. Hindari jam pulang kerja jika menuju pusat kota.", 3],
  ["Jakarta", "Kuningan mulai padat", "Kepadatan naik di akses perkantoran. Gunakan rute alternatif bila menuju Semanggi.", 5],
  ["Surabaya", "Akses Ahmad Yani dipantau", "Satu lajur masih melambat karena pekerjaan jalan. Kurangi kecepatan di area penyempitan.", 8],
];

async function seedWarriorNews(db: Client) {
  const count = (await scalar<number>(db, "SELECT COUNT(*) AS count FROM warrior_news")) || 0;
  if (count > 0) return;
  const warrior = await queryOne<{ id: number }>(db, "SELECT id FROM users WHERE role = 'warrior' ORDER BY id LIMIT 1");
  if (!warrior) return;
  await runBatch(db, DEMO_NEWS.map(([city, title, body, hoursAgo]) => ({ sql: "INSERT INTO warrior_news (user_id, city, title, body, created_at) VALUES (?, ?, ?, ?, ?)", params: [warrior.id, city, title, body, new Date(Date.now() - hoursAgo * 60 * 60 * 1000).toISOString()] })));
}

async function seedReports(db: Client) {
  const count = (await scalar<number>(db, "SELECT COUNT(*) AS count FROM reports")) || 0;
  // Hanya mengisi database kosong. Laporan yang sudah ada tidak pernah dihapus.
  if (count > 0) return;

  const insertSql = `
    INSERT INTO reports
    (city, type, location, district, description, severity, status, reported_at, upvotes, downvotes, latitude, longitude, photo_url, source, auto_detected, user_id, validation_note, moderated_at, moderated_by)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  const inserts = SEED_REPORTS.map((report, index) => {
    const point = demoPoint(report.city, report.location, index);
    const userId = index % 7 === 0 ? 2 : index % 5 === 0 ? 3 : index % 11 === 0 ? 7 : null;
    const status = report.status || "verified";
    const spreadMinutesAgo = status === "verified" ? ((report.minutesAgo || 120) + (index % 42) * 60) : (report.minutesAgo || 120);
    const reportedAt = new Date(Date.now() - spreadMinutesAgo * 60 * 1000).toISOString();
    return { sql: insertSql, params: [
      report.city,
      report.type,
      report.location,
      report.district ?? null,
      report.description,
      report.severity,
      status,
      reportedAt,
      status === "pending" ? 0 : (report.upvotes ?? 3),
      status === "pending" ? 0 : (report.downvotes ?? 0),
      report.latitude ?? point.lat,
      report.longitude ?? point.lon,
      report.photoUrl ?? null,
      "community",
      0,
      userId,
      status === "verified" ? defaultValidationNote(report.type) : null,
      status === "verified" ? verificationTimestampFromReportedAt(reportedAt) : null,
      status === "verified" ? moderatorIdForCity(report.city) : null,
    ] };
  });

  await runBatch(db, inserts);
  await run(db, `
    UPDATE reports
    SET moderated_by = CASE
      WHEN moderated_by IS NOT NULL THEN moderated_by
      WHEN city = 'Jakarta' THEN 7
      WHEN city = 'Surabaya' THEN 8
      ELSE 2
    END,
    validation_note = CASE type
      WHEN 'macet' THEN 'Validasi Road Warrior: kepadatan lalu lintas sesuai laporan lapangan dan layak ditampilkan pada peta serta dashboard.'
      WHEN 'banjir' THEN 'Validasi Road Warrior: genangan terkonfirmasi di sekitar lokasi sehingga laporan layak ditampilkan kepada pengguna.'
      WHEN 'tutup' THEN 'Validasi Road Warrior: pembatasan atau penutupan akses terkonfirmasi dan relevan untuk informasi perjalanan.'
      WHEN 'longsor' THEN 'Validasi Road Warrior: hambatan longsor terkonfirmasi di area laporan dan perlu ditampilkan sebagai peringatan rute.'
      WHEN 'kecelakaan' THEN 'Validasi Road Warrior: insiden lalu lintas terkonfirmasi di sekitar lokasi dan masih relevan untuk kewaspadaan pengguna.'
      ELSE COALESCE(validation_note, 'Validasi Road Warrior: laporan terkonfirmasi dan layak ditampilkan kepada pengguna.')
    END
    WHERE status = 'verified' AND source = 'community' AND (validation_note IS NULL OR TRIM(validation_note) = '' OR moderated_by IS NULL)
  `);
  seedWarriorNews(db);
}

export async function getActiveUserCount(): Promise<number> {
  const db = await getDb();
  return (await scalar<number>(db, "SELECT COUNT(*) AS count FROM users WHERE status = 'active'")) || 0;
}

export async function getRequiredVotes(): Promise<number> {
  const activeUsers = await getActiveUserCount();
  if (activeUsers <= 5) return 1;
  if (activeUsers <= 20) return 3;
  return Math.min(10, Math.max(4, Math.ceil(activeUsers * 0.15)));
}

export async function getReports(
  city?: string,
  includeRejected = false,
  type?: ReportType | "all",
  status?: ReportStatus | "all",
  district?: string,
  recentDays?: number,
): Promise<Report[]> {
  const db = await getDb();
  const filters: string[] = [];
  const params: unknown[] = [];

  if (city) {
    filters.push("LOWER(r.city) LIKE LOWER(?)");
    params.push(`%${city}%`);
  }

  if (district) {
    filters.push("LOWER(COALESCE(r.district, r.location, '')) LIKE LOWER(?)");
    params.push(`%${district}%`);
  }

  if (type && type !== "all") {
    filters.push("r.type = ?");
    params.push(type);
  }

  if (status && status !== "all") {
    filters.push("r.status = ?");
    params.push(status);
  } else if (!includeRejected) {
    filters.push("r.status NOT IN ('rejected', 'resolved')");
  }

  if (recentDays && recentDays > 0) {
    const now = new Date();
    const cutoff = new Date(now.getTime() - recentDays * 24 * 60 * 60 * 1000);
    filters.push("datetime(r.reported_at) >= datetime(?)");
    params.push(cutoff.toISOString());
    filters.push("datetime(r.reported_at) <= datetime(?)");
    params.push(now.toISOString());
  }

  const where = filters.length ? `WHERE ${filters.join(" AND ")}` : "";
  return queryAll<Report>(db, reportSelectSql(where), params);
}

export async function getReportsByUser(userId: number): Promise<Report[]> {
  const db = await getDb();
  return queryAll<Report>(db, reportSelectSql("WHERE r.user_id = ?"), [userId]);
}

export async function getRecentReportStats(city?: string): Promise<Array<{ hour: string; count: number; rush_hour: number }>> {
  const db = await getDb();
  const HOUR = 60 * 60 * 1000;
  const currentHour = Math.floor(Date.now() / HOUR) * HOUR;
  const firstHour = currentHour - 47 * HOUR;
  const params: unknown[] = [new Date(firstHour).toISOString()];
  if (city) params.push(`%${city}%`);
  const rows = await queryAll<{ reported_at: string }>(
    db,
    `SELECT reported_at FROM reports WHERE status = 'verified' AND type = 'macet' AND datetime(reported_at) >= datetime(?)${city ? " AND LOWER(city) LIKE LOWER(?)" : ""}`,
    params,
  );
  const counts = new Map<number, number>();
  for (const row of rows) {
    const bucket = Math.floor(new Date(row.reported_at).getTime() / HOUR) * HOUR;
    counts.set(bucket, (counts.get(bucket) || 0) + 1);
  }
  return Array.from({ length: 48 }, (_, index) => {
    const start = firstHour + index * HOUR;
    const hour = new Date(start).getHours();
    const rush = (hour >= 6 && hour <= 9) || (hour >= 16 && hour <= 19);
    return { hour: new Date(start).toISOString(), count: counts.get(start) || 0, rush_hour: rush ? 1 : 0 };
  });
}

export async function addReport(input: NewReportInput): Promise<Report> {
  const db = await getDb();
  const source = input.source || "community";
  const trusted = input.userRole === "warrior" || source === "weather_auto";
  const status: ReportStatus = trusted ? "verified" : "pending";
  const upvotes = trusted ? 1 : 0;
  const reportedAt = new Date().toISOString();
  const validationNote = trusted ? defaultValidationNote(input.type, source) : null;
  const moderatedAt = trusted ? verificationTimestampFromReportedAt(reportedAt) : null;
  const moderatedBy = input.userRole === "warrior" && input.userId ? input.userId : null;
  const { id } = await run(
    db,
    `INSERT INTO reports (city, type, location, district, description, severity, status, reported_at, upvotes, downvotes, latitude, longitude, photo_url, source, auto_detected, user_id, validation_note, moderated_at, moderated_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
    input.city,
    input.type,
    input.location,
    input.district ?? null,
    input.description,
    input.severity,
    status,
    reportedAt,
    upvotes,
    input.latitude ?? null,
    input.longitude ?? null,
    input.photoUrl ?? null,
    source,
    input.autoDetected ? 1 : 0,
    input.userId ?? null,
    validationNote,
    moderatedAt,
    moderatedBy,
    ],
  );
  if (input.userId && source !== "weather_auto") {
    await run(db, "UPDATE users SET reputation = reputation + 3 WHERE id = ?", [input.userId]);
  }
  const report = await getReportById(id);
  if (!report) throw new Error("Gagal membuat laporan");
  return report;
}

export async function ensureAutoWeatherReport(city: string, rain: number, probability = 0): Promise<Report | null> {
  if (rain < 3 && probability < 75) return null;
  const db = await getDb();
  const existing = await queryOne<{ id: number }>(
    db,
    "SELECT id FROM reports WHERE city = ? AND source = 'weather_auto' AND datetime(reported_at) >= datetime(?) ORDER BY datetime(reported_at) DESC LIMIT 1",
    [city, new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()],
  );
  if (existing) return getReportById(existing.id);
  return addReport({
    city,
    type: "banjir",
    location: city,
    district: null,
    description: `Curah hujan terdeteksi tinggi oleh data cuaca. Pantau potensi genangan dan perlambatan arus di ruas rendah. Intensitas hujan saat ini ${rain.toFixed(1)} mm dengan peluang ${probability}%.`,
    severity: rain >= 8 ? "buruk" : "sedang",
    source: "weather_auto",
    autoDetected: true,
  });
}

export async function getReportById(id: number): Promise<Report | null> {
  const db = await getDb();
  return queryOne<Report>(db, reportSelectSql("WHERE r.id = ?", ""), [id]);
}

export async function updateReportStatus(
  id: number,
  status: ReportStatus,
  reviewerId?: number,
  note?: string,
  patch?: Partial<Pick<NewReportInput, "location" | "district" | "latitude" | "longitude">>,
): Promise<Report | null> {
  const db = await getDb();
  const report = await getReportById(id);
  if (!report) return null;
  const cleanedNote = note?.trim().slice(0, 600) || (status === "verified" ? defaultValidationNote(report.type, report.source) : "Laporan tidak lolos validasi karena kondisi lapangan tidak sesuai atau sudah tidak relevan.");
  const moderatedAt = verificationTimestampFromReportedAt(report.reported_at);
  const nextLocation = patch?.location?.trim() || report.location;
  const nextDistrict = patch?.district !== undefined ? patch.district?.trim() || null : report.district;
  const nextLat = typeof patch?.latitude === "number" ? patch.latitude : report.latitude;
  const nextLon = typeof patch?.longitude === "number" ? patch.longitude : report.longitude;
  await run(db, "UPDATE reports SET status = ?, location = ?, district = ?, latitude = ?, longitude = ?, validation_note = ?, moderated_at = ?, moderated_by = ? WHERE id = ?",
    [status, nextLocation, nextDistrict, nextLat, nextLon, cleanedNote, moderatedAt, reviewerId ?? null, id],
  );
  if (status === "verified" && report.user_id) await run(db, "UPDATE users SET reputation = reputation + 3 WHERE id = ?", [report.user_id]);
  if (status === "rejected" && report.user_id) await run(db, "UPDATE users SET reputation = MAX(0, reputation - 3) WHERE id = ?", [report.user_id]);
  if (reviewerId && (status === "verified" || status === "rejected")) await run(db, "UPDATE users SET reputation = reputation + 1 WHERE id = ?", [reviewerId]);
  return getReportById(id);
}

export async function updateOwnReport(
  user: User,
  id: number,
  input: Partial<Pick<NewReportInput, "type" | "location" | "district" | "description" | "severity" | "latitude" | "longitude" | "photoUrl">>,
): Promise<Report | null> {
  const db = await getDb();
  const report = await getReportById(id);
  if (!report) return null;
  if (report.user_id !== user.id) throw new Error("FORBIDDEN");
  if (user.role === "traveler" && report.status !== "pending") {
    throw new Error("Laporan Traveler hanya bisa diedit selama masih menunggu verifikasi.");
  }

  const nextType = input.type || report.type;
  const nextSeverity = input.severity || report.severity;
  const nextLocation = input.location?.trim() || report.location;
  const nextDistrict = input.district !== undefined ? input.district?.trim() || null : report.district;
  const nextDescription = input.description !== undefined ? (input.description.trim() || "Tidak ada deskripsi tambahan.") : report.description;
  const nextLat = typeof input.latitude === "number" ? input.latitude : report.latitude;
  const nextLon = typeof input.longitude === "number" ? input.longitude : report.longitude;
  const nextPhoto = input.photoUrl !== undefined ? input.photoUrl : report.photo_url;

  await run(db, `UPDATE reports
     SET type = ?, location = ?, district = ?, description = ?, severity = ?, latitude = ?, longitude = ?, photo_url = ?
     WHERE id = ?`,
    [nextType, nextLocation, nextDistrict, nextDescription, nextSeverity, nextLat, nextLon, nextPhoto, id],
  );
  return getReportById(id);
}

export async function deleteOwnReport(user: User, id: number): Promise<boolean> {
  const db = await getDb();
  const report = await getReportById(id);
  if (!report) return false;
  const ownsReport = report.user_id === user.id;
  if (!ownsReport && user.role !== "superadmin") throw new Error("FORBIDDEN");
  if (user.role === "traveler" && report.status === "verified") {
    throw new Error("Laporan terverifikasi tidak bisa dihapus langsung. Hubungi Road Warrior atau Superadmin untuk peninjauan.");
  }
  await run(db, "DELETE FROM report_votes WHERE report_id = ?", [id]);
  await run(db, "DELETE FROM reports WHERE id = ?", [id]);
  return true;
}

export async function voteReport(
  id: number,
  vote: "up" | "down",
  voterId: string,
  userId?: number | null,
): Promise<{ report: Report | null; alreadyVoted: boolean; message?: string }> {
  const db = await getDb();
  const existing = await getReportById(id);
  if (!existing) return { report: null, alreadyVoted: false };

  const safeVoterId = voterId.trim().slice(0, 80);
  if (!safeVoterId)
    return {
      report: existing,
      alreadyVoted: true,
      message: "Identitas perangkat tidak valid.",
    };

  const previousVote = await queryOne<{ vote: "up" | "down" }>(
    db,
    "SELECT vote FROM report_votes WHERE report_id = ? AND voter_id = ?",
    [id, safeVoterId],
  );
  if (previousVote) {
    return {
      report: existing,
      alreadyVoted: true,
      message:
        previousVote.vote === "up"
          ? "Perangkat ini sudah menyetujui laporan."
          : "Perangkat ini sudah menandai laporan tidak valid.",
    };
  }

  await run(db, "INSERT INTO report_votes (report_id, voter_id, vote, voted_at, user_id) VALUES (?, ?, ?, ?, ?)",
    [id, safeVoterId, vote, new Date().toISOString(), userId ?? null],
  );
  await run(db, vote === "up"
      ? "UPDATE reports SET upvotes = upvotes + 1 WHERE id = ?"
      : "UPDATE reports SET downvotes = downvotes + 1 WHERE id = ?",
    [id],
  );

  const updated = await getReportById(id);
  if (updated) {
    if (updated.user_id) {
      await run(db, vote === "up" ? "UPDATE users SET reputation = reputation + 1 WHERE id = ?" : "UPDATE users SET reputation = MAX(0, reputation - 1) WHERE id = ?", [updated.user_id]);
    }
  }

  return { report: await getReportById(id), alreadyVoted: false };
}

export async function registerUser(name: string, username: string, email: string, password: string, city: string, avatar: number): Promise<User> {
  const db = await getDb();
  const cleanEmail = email.trim().toLowerCase();
  const exists = await queryOne<{ id: number }>(db, "SELECT id FROM users WHERE LOWER(email) = LOWER(?)", [cleanEmail]);
  if (exists) throw new Error("Email sudah terdaftar.");
  if (await queryOne(db, "SELECT id FROM users WHERE username = ?", [username])) throw new Error("Username sudah dipakai. Coba yang lain.");
  const { id } = await run(db, "INSERT INTO users (username, avatar, name, email, city, password_hash, role, status, reputation, created_at) VALUES (?, ?, ?, ?, ?, ?, 'traveler', 'pending', 0, ?)",
    [username, avatar, name.trim(), cleanEmail, city.trim(), createPasswordHash(password), new Date().toISOString()],
  );
  const user = await getUserById(id);
  if (!user) throw new Error("Gagal membuat user.");
  return user;
}

export async function loginUser(login: string, password: string): Promise<{ user: User; token: string }> {
  const db = await getDb();
  const row = await queryOne<User & { password_hash: string }>(
    db,
    `SELECT ${publicUserColumns()}, password_hash FROM users WHERE username = ? OR LOWER(email) = ?`,
    [login.trim().toLowerCase(), login.trim().toLowerCase()],
  );
  if (!row || !verifyPassword(password, row.password_hash)) throw new Error("Username atau kata sandi salah.");
  if (row.status === "pending") throw new Error("Akun belum aktif. Tunggu persetujuan superadmin.");
  if (row.status === "deleted") throw new Error("Akses akun ini sudah dicabut oleh Superadmin.");
  if (row.status === "rejected") throw new Error("Pendaftaran akun ditolak.");
  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString();
  await run(db, "INSERT INTO sessions (user_id, token, created_at, expires_at) VALUES (?, ?, ?, ?)", [row.id, token, new Date().toISOString(), expiresAt]);
  const user: User = {
    id: row.id,
    username: row.username,
    avatar: row.avatar,
    name: row.name,
    email: row.email,
    city: row.city,
    role: row.role,
    status: row.status,
    reputation: row.reputation,
    created_at: row.created_at,
    approved_at: row.approved_at,
    city_changed_at: row.city_changed_at ?? null,
  };
  return { user, token };
}

export async function getUserById(id: number): Promise<User | null> {
  const db = await getDb();
  return queryOne<User>(db, `SELECT ${publicUserColumns()} FROM users WHERE id = ?`, [id]);
}

export async function getUserByToken(token: string): Promise<User | null> {
  const db = await getDb();
  const user = await queryOne<User>(
    db,
    `SELECT ${publicUserColumns("u")} FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token = ? AND datetime(s.expires_at) > datetime(?)`,
    [token, new Date().toISOString()],
  );
  return user?.status === "active" ? user : null;
}

export async function logoutToken(token: string): Promise<void> {
  const db = await getDb();
  await run(db, "DELETE FROM sessions WHERE token = ?", [token]);
}

export async function listUsers(status?: UserStatus | "all"): Promise<User[]> {
  const db = await getDb();
  const where = status && status !== "all" ? "WHERE status = ?" : "";
  const params = status && status !== "all" ? [status] : [];
  return queryAll<User>(db, `SELECT ${publicUserColumns()} FROM users ${where} ORDER BY CASE status WHEN 'pending' THEN 0 WHEN 'active' THEN 1 WHEN 'deleted' THEN 3 ELSE 2 END, datetime(created_at) DESC`, params);
}

export async function reviewUser(userId: number, action: "approve" | "reject", reviewerId: number): Promise<User | null> {
  const db = await getDb();
  const status: UserStatus = action === "approve" ? "active" : "rejected";
  await run(db, "UPDATE users SET status = ?, approved_at = ?, approved_by = ? WHERE id = ? AND role = 'traveler'", [status, new Date().toISOString(), reviewerId, userId]);
  return getUserById(userId);
}

export async function promoteUserToWarrior(userId: number, reviewerId: number): Promise<User | null> {
  const db = await getDb();
  await run(db, "UPDATE users SET role = 'warrior', reputation = reputation + 20, approved_by = ? WHERE id = ? AND status = 'active'", [reviewerId, userId]);
  return getUserById(userId);
}

export async function applyWarrior(userId: number, reason: string): Promise<WarriorApplication> {
  const db = await getDb();
  const existing = await queryOne<WarriorApplication>(db, "SELECT id, user_id, '' AS name, '' AS email, reason, status, created_at, reviewed_at FROM warrior_applications WHERE user_id = ? AND status = 'pending'", [userId]);
  if (existing) return existing;
  const { id } = await run(db, "INSERT INTO warrior_applications (user_id, reason, status, created_at) VALUES (?, ?, 'pending', ?)", [userId, reason.trim(), new Date().toISOString()]);
  const app = await getWarriorApplicationById(id);
  if (!app) throw new Error("Gagal membuat aplikasi Warrior.");
  return app;
}

export async function getWarriorApplicationById(id: number): Promise<WarriorApplication | null> {
  const db = await getDb();
  return queryOne<WarriorApplication>(
    db,
    "SELECT a.id, a.user_id, u.name, u.email, a.reason, a.status, a.created_at, a.reviewed_at FROM warrior_applications a JOIN users u ON u.id = a.user_id WHERE a.id = ?",
    [id],
  );
}

export async function listWarriorApplications(status?: WarriorApplicationStatus | "all"): Promise<WarriorApplication[]> {
  const db = await getDb();
  const where = status && status !== "all" ? "WHERE a.status = ?" : "";
  const params = status && status !== "all" ? [status] : [];
  return queryAll<WarriorApplication>(
    db,
    `SELECT a.id, a.user_id, u.name, u.email, a.reason, a.status, a.created_at, a.reviewed_at FROM warrior_applications a JOIN users u ON u.id = a.user_id ${where} ORDER BY CASE a.status WHEN 'pending' THEN 0 ELSE 1 END, datetime(a.created_at) DESC`,
    params,
  );
}

export async function reviewWarriorApplication(id: number, action: "approve" | "reject", reviewerId: number): Promise<WarriorApplication | null> {
  const db = await getDb();
  const app = await getWarriorApplicationById(id);
  if (!app) return null;
  const status: WarriorApplicationStatus = action === "approve" ? "approved" : "rejected";
  await run(db, "UPDATE warrior_applications SET status = ?, reviewed_at = ?, reviewed_by = ? WHERE id = ?", [status, new Date().toISOString(), reviewerId, id]);
  if (action === "approve") await run(db, "UPDATE users SET role = 'warrior', reputation = reputation + 20 WHERE id = ?", [app.user_id]);
  return getWarriorApplicationById(id);
}

export async function getFavorites(userId = 1): Promise<FavoriteCity[]> {
  const db = await getDb();
  return queryAll<FavoriteCity>(
    db,
    "SELECT id, user_id, city, province, added_at FROM favorite_cities WHERE user_id = ? ORDER BY datetime(added_at) DESC",
    [userId],
  );
}

export async function addFavorite(
  city: string,
  province: string,
  userId = 1,
): Promise<FavoriteCity | null> {
  const db = await getDb();
  const exists = await queryOne<FavoriteCity>(
    db,
    "SELECT id, user_id, city, province, added_at FROM favorite_cities WHERE user_id = ? AND LOWER(city) = LOWER(?)",
    [userId, city],
  );
  if (exists) return null;
  await run(db, "INSERT INTO favorite_cities (user_id, city, province, added_at) VALUES (?, ?, ?, ?)",
    [userId, city, province, new Date().toISOString()],
  );
  const favorite = await queryOne<FavoriteCity>(
    db,
    "SELECT id, user_id, city, province, added_at FROM favorite_cities WHERE user_id = ? AND LOWER(city) = LOWER(?)",
    [userId, city],
  );
  return favorite;
}

export async function removeFavorite(city: string, userId = 1): Promise<boolean> {
  const db = await getDb();
  const before = (await scalar<number>(db, "SELECT COUNT(*) AS count FROM favorite_cities WHERE user_id = ?", [userId])) || 0;
  await run(db, "DELETE FROM favorite_cities WHERE user_id = ? AND LOWER(city) = LOWER(?)", [userId, city]);
  const after = (await scalar<number>(db, "SELECT COUNT(*) AS count FROM favorite_cities WHERE user_id = ?", [userId])) || 0;
  return after < before;
}

export async function addTravelPlan(userId: number, originCity: string, destinationCity: string, departureAt: string, note?: string): Promise<TravelPlan> {
  const db = await getDb();
  const { id } = await run(db, "INSERT INTO travel_plans (user_id, origin_city, destination_city, departure_at, note, created_at) VALUES (?, ?, ?, ?, ?, ?)",
    [userId, originCity, destinationCity, departureAt, note?.trim() || null, new Date().toISOString()],
  );
  const plan = await queryOne<TravelPlan>(db, "SELECT id, user_id, origin_city, destination_city, departure_at, note, created_at FROM travel_plans WHERE id = ?", [id]);
  if (!plan) throw new Error("Gagal membuat rencana perjalanan.");
  return plan;
}

export async function updateTravelPlan(userId: number, planId: number, originCity: string, destinationCity: string, departureAt: string, note?: string): Promise<TravelPlan | null> {
  const db = await getDb();
  await run(db, "UPDATE travel_plans SET origin_city = ?, destination_city = ?, departure_at = ?, note = ? WHERE user_id = ? AND id = ?",
    [originCity, destinationCity, departureAt, note?.trim() || null, userId, planId],
  );
  return queryOne<TravelPlan>(db, "SELECT id, user_id, origin_city, destination_city, departure_at, note, created_at FROM travel_plans WHERE user_id = ? AND id = ?", [userId, planId]);
}

export async function getTravelPlans(userId: number): Promise<TravelPlan[]> {
  const db = await getDb();
  return queryAll<TravelPlan>(
    db,
    "SELECT id, user_id, origin_city, destination_city, departure_at, note, created_at FROM travel_plans WHERE user_id = ? ORDER BY datetime(departure_at) ASC",
    [userId],
  );
}

export async function deleteTravelPlan(userId: number, planId: number): Promise<boolean> {
  const db = await getDb();
  const before = (await scalar<number>(db, "SELECT COUNT(*) AS count FROM travel_plans WHERE user_id = ?", [userId])) || 0;
  await run(db, "DELETE FROM travel_plans WHERE user_id = ? AND id = ?", [userId, planId]);
  const after = (await scalar<number>(db, "SELECT COUNT(*) AS count FROM travel_plans WHERE user_id = ?", [userId])) || 0;
  return after < before;
}

export async function listWarriorNews(city?: string): Promise<WarriorNews[]> {
  const db = await getDb();
  const params: unknown[] = [];
  const filters = ["n.deleted_at IS NULL"];
  if (city) {
    filters.push("LOWER(n.city) LIKE LOWER(?)");
    params.push(`%${city}%`);
  }
  return queryAll<WarriorNews>(
    db,
    `SELECT n.id, n.user_id, n.city, n.title, n.body, n.created_at, n.deleted_at, u.name AS author_name, u.avatar AS author_avatar FROM warrior_news n LEFT JOIN users u ON u.id = n.user_id WHERE ${filters.join(" AND ")} ORDER BY datetime(n.created_at) DESC LIMIT 10`,
    params,
  );
}

export async function listWarriorNewsByUser(userId: number, includeDeleted = true): Promise<WarriorNews[]> {
  const db = await getDb();
  const where = includeDeleted ? "WHERE n.user_id = ?" : "WHERE n.user_id = ? AND n.deleted_at IS NULL";
  return queryAll<WarriorNews>(
    db,
    `SELECT n.id, n.user_id, n.city, n.title, n.body, n.created_at, n.deleted_at, u.name AS author_name, u.avatar AS author_avatar FROM warrior_news n LEFT JOIN users u ON u.id = n.user_id ${where} ORDER BY datetime(n.created_at) DESC`,
    [userId],
  );
}

export async function addWarriorNews(userId: number, city: string, title: string, body: string): Promise<WarriorNews | null> {
  const db = await getDb();
  const { id } = await run(db, "INSERT INTO warrior_news (user_id, city, title, body, created_at) VALUES (?, ?, ?, ?, ?)", [userId, city.trim(), title.trim(), body.trim(), new Date().toISOString()]);
  return getWarriorNewsById(id);
}

export async function getWarriorNewsById(id: number): Promise<WarriorNews | null> {
  const db = await getDb();
  return queryOne<WarriorNews>(db, "SELECT n.id, n.user_id, n.city, n.title, n.body, n.created_at, n.deleted_at, u.name AS author_name, u.avatar AS author_avatar FROM warrior_news n LEFT JOIN users u ON u.id = n.user_id WHERE n.id = ?", [id]);
}

export async function updateWarriorNews(user: User, id: number, city: string, title: string, body: string): Promise<WarriorNews | null> {
  const db = await getDb();
  const item = await getWarriorNewsById(id);
  if (!item || item.deleted_at) return null;
  if (user.role !== "superadmin" && item.user_id !== user.id) throw new Error("FORBIDDEN");
  await run(db, "UPDATE warrior_news SET city = ?, title = ?, body = ? WHERE id = ?", [city.trim(), title.trim(), body.trim(), id]);
  return getWarriorNewsById(id);
}

export async function deleteWarriorNews(user: User, id: number): Promise<boolean> {
  const db = await getDb();
  const item = await getWarriorNewsById(id);
  if (!item || item.deleted_at) return false;
  if (user.role !== "superadmin" && item.user_id !== user.id) throw new Error("FORBIDDEN");
  await run(db, "UPDATE warrior_news SET deleted_at = ? WHERE id = ?", [new Date().toISOString(), id]);
  return true;
}

export async function updateUserProfile(userId: number, name: string, email: string, city: string, avatar: number): Promise<User | null> {
  const db = await getDb();
  const cleanEmail = email.trim().toLowerCase();
  const duplicate = await queryOne<{ id: number }>(db, "SELECT id FROM users WHERE LOWER(email) = LOWER(?) AND id != ?", [cleanEmail, userId]);
  if (duplicate) throw new Error("Email sudah digunakan akun lain.");
  await run(db, "UPDATE users SET name = ?, email = ?, city = ?, avatar = ? WHERE id = ?", [name.trim(), cleanEmail, city.trim(), avatar, userId]);
  return getUserById(userId);
}

export async function deleteUserByAdmin(userId: number): Promise<User | null> {
  const db = await getDb();
  await run(db, "UPDATE users SET status = 'deleted' WHERE id = ? AND role != 'superadmin'", [userId]);
  await run(db, "DELETE FROM sessions WHERE user_id = ?", [userId]);
  return getUserById(userId);
}

export async function getWarriorCities(userId: number): Promise<WarriorCity[]> {
  const db = await getDb();
  const rows = await queryAll<WarriorCity>(
    db,
    "SELECT id, user_id, city, province, added_at FROM warrior_cities WHERE user_id = ? ORDER BY datetime(added_at) ASC",
    [userId],
  );
  if (rows.length > 0) return rows;
  const user = await getUserById(userId);
  if (user?.role === "warrior" && user.city) {
    return [{ id: 0, user_id: userId, city: user.city, province: "Indonesia", added_at: user.created_at }];
  }
  return [];
}

export async function addWarriorCity(userId: number, city: string, province: string): Promise<WarriorCity> {
  const db = await getDb();
  const count = (await scalar<number>(db, "SELECT COUNT(*) AS count FROM warrior_cities WHERE user_id = ?", [userId])) || 0;
  const exists = await queryOne<WarriorCity>(db, "SELECT id, user_id, city, province, added_at FROM warrior_cities WHERE user_id = ? AND LOWER(city) = LOWER(?)", [userId, city]);
  if (exists) return exists;
  if (count >= 3) throw new Error("Road Warrior maksimal memiliki 3 kota tugas.");
  await run(db, "INSERT INTO warrior_cities (user_id, city, province, added_at) VALUES (?, ?, ?, ?)", [userId, city.trim(), province.trim() || "Indonesia", new Date().toISOString()]);
  if (count === 0) await run(db, "UPDATE users SET city = ? WHERE id = ?", [city.trim(), userId]);
  const row = await queryOne<WarriorCity>(db, "SELECT id, user_id, city, province, added_at FROM warrior_cities WHERE user_id = ? AND LOWER(city) = LOWER(?)", [userId, city]);
  if (!row) throw new Error("Gagal menyimpan kota tugas.");
  return row;
}

export async function removeWarriorCity(userId: number, city: string): Promise<boolean> {
  const db = await getDb();
  const before = (await scalar<number>(db, "SELECT COUNT(*) AS count FROM warrior_cities WHERE user_id = ?", [userId])) || 0;
  await run(db, "DELETE FROM warrior_cities WHERE user_id = ? AND LOWER(city) = LOWER(?)", [userId, city.trim()]);
  const after = (await scalar<number>(db, "SELECT COUNT(*) AS count FROM warrior_cities WHERE user_id = ?", [userId])) || 0;
  const first = await queryOne<WarriorCity>(db, "SELECT id, user_id, city, province, added_at FROM warrior_cities WHERE user_id = ? ORDER BY datetime(added_at) ASC LIMIT 1", [userId]);
  if (first) await run(db, "UPDATE users SET city = ? WHERE id = ?", [first.city, userId]);
  return after < before;
}

export async function userCanModerateCity(userId: number, city: string): Promise<boolean> {
  const user = await getUserById(userId);
  if (!user) return false;
  if (user.role === "superadmin") return true;
  if (user.role !== "warrior") return false;
  const cities = await getWarriorCities(userId);
  return cities.some((item) => item.city.toLowerCase() === city.toLowerCase()) || (user.city || "").toLowerCase() === city.toLowerCase();
}

export async function getUserProfileBundle(userId: number) {
  const db = await getDb();
  const user = await getUserById(userId);
  const reports = await getReportsByUser(userId);
  const favorites = await getFavorites(userId);
  const travelPlans = await getTravelPlans(userId);
  const warriorNews = await listWarriorNewsByUser(userId);
  const warriorCities = await getWarriorCities(userId);
  const warriorApplications = await queryAll<WarriorApplication>(
    db,
    "SELECT a.id, a.user_id, u.name, u.email, a.reason, a.status, a.created_at, a.reviewed_at FROM warrior_applications a JOIN users u ON u.id = a.user_id WHERE a.user_id = ? ORDER BY datetime(a.created_at) DESC",
    [userId],
  );
  const stats = {
    reports: reports.length,
    verifiedReports: reports.filter((report) => report.status === "verified").length,
    favorites: favorites.length,
    reputation: user?.reputation || 0,
  };
  return { user, stats, reports, favorites, travelPlans, warriorApplications, warriorNews, warriorCities };
}

// Change user's city domisili (max 1x per 30 days)
export async function updateUserCity(userId: number, newCity: string): Promise<{ success: boolean; error?: string }> {
  const db = await getDb();
  const user = await getUserById(userId);
  if (!user) return { success: false, error: "Pengguna tidak ditemukan." };
  if (user.city_changed_at) {
    const lastChange = new Date(user.city_changed_at).getTime();
    const msSince = Date.now() - lastChange;
    const daysLeft = Math.ceil((30 * 24 * 60 * 60 * 1000 - msSince) / (24 * 60 * 60 * 1000));
    if (msSince < 30 * 24 * 60 * 60 * 1000) {
      return { success: false, error: `Kota domisili hanya bisa diubah 1 kali per 30 hari. Coba lagi dalam ${daysLeft} hari.` };
    }
  }
  await run(db, "UPDATE users SET city = ?, city_changed_at = ? WHERE id = ?", [newCity, new Date().toISOString(), userId]);
  return { success: true };
}

// Superadmin directly assigns warrior role to a user
export async function assignWarriorRole(userId: number, adminId: number): Promise<{ success: boolean; error?: string; user?: User }> {
  const db = await getDb();
  const user = await getUserById(userId);
  if (!user) return { success: false, error: "Pengguna tidak ditemukan." };
  if (user.role === "warrior") return { success: false, error: "Pengguna sudah berstatus Road Warrior." };
  if (user.role === "superadmin") return { success: false, error: "Tidak dapat mengubah role Superadmin." };
  if (user.status !== "active") return { success: false, error: "Akun harus aktif sebelum dapat diassign sebagai Road Warrior." };
  await run(db, "UPDATE users SET role = 'warrior', reputation = reputation + 20 WHERE id = ?",
    [userId]
  );
  // Auto-close any pending warrior application
  await run(db, "UPDATE warrior_applications SET status = 'approved', reviewed_at = ?, reviewed_by = ? WHERE user_id = ? AND status = 'pending'",
    [new Date().toISOString(), adminId, userId]
  );
  const updated = await getUserById(userId);
  return { success: true, user: updated ?? undefined };
}
