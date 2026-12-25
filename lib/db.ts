import fs from "fs";
import path from "path";
import initSqlJs from "sql.js";
import crypto from "crypto";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "jalaninaja.sqlite");

type SqlDatabase = any;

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

type SeedReport = NewReportInput & {
  status?: ReportStatus;
  upvotes?: number;
  downvotes?: number;
  minutesAgo?: number;
};

let cachedDb: SqlDatabase | null = null;
let loadingDb: Promise<SqlDatabase> | null = null;

function r(
  city: string,
  type: ReportType,
  location: string,
  description: string,
  severity: ReportSeverity,
  status: ReportStatus,
  upvotes: number,
  downvotes: number,
  minutesAgo: number,
): SeedReport {
  return {
    city,
    type,
    location,
    description,
    severity,
    status,
    upvotes,
    downvotes,
    minutesAgo,
  };
}

const SEED_REPORTS: SeedReport[] = [
  r(
    "Bandung",
    "macet",
    "Asia Afrika",
    "Arus padat di pusat kota. Banyak kendaraan wisata dan parkir sekitar kawasan penuh.",
    "buruk",
    "verified",
    18,
    1,
    18,
  ),
  r(
    "Bandung",
    "macet",
    "Dago",
    "Kepadatan meningkat di simpang utama. Kendaraan bergerak perlahan.",
    "sedang",
    "verified",
    13,
    0,
    28,
  ),
  r(
    "Bandung",
    "macet",
    "Pasteur",
    "Antrean panjang menuju akses tol. Waktu tempuh bertambah sekitar 20 menit.",
    "buruk",
    "verified",
    15,
    1,
    36,
  ),
  r(
    "Bandung",
    "macet",
    "Buah Batu",
    "Arus padat karena volume kendaraan naik setelah hujan.",
    "sedang",
    "verified",
    10,
    0,
    44,
  ),
  r(
    "Bandung",
    "macet",
    "Soekarno Hatta",
    "Kepadatan di beberapa simpang besar. Pengendara perlu menambah waktu perjalanan.",
    "buruk",
    "verified",
    16,
    2,
    52,
  ),
  r(
    "Bandung",
    "macet",
    "Cihampelas",
    "Kendaraan wisata dan angkot membuat laju tersendat.",
    "sedang",
    "verified",
    9,
    0,
    61,
  ),
  r(
    "Bandung",
    "banjir",
    "Buah Batu",
    "Genangan sedang setelah hujan deras. Motor perlu mengurangi kecepatan.",
    "sedang",
    "verified",
    11,
    0,
    74,
  ),
  r(
    "Bandung",
    "banjir",
    "Gedebage",
    "Ada genangan pada ruas rendah. Lajur kiri lebih lambat.",
    "buruk",
    "verified",
    14,
    1,
    83,
  ),
  r(
    "Bandung",
    "tutup",
    "Kiaracondong",
    "Sebagian akses dibatasi karena pekerjaan utilitas.",
    "sedang",
    "verified",
    8,
    1,
    92,
  ),
  r(
    "Bandung",
    "kecelakaan",
    "Sukajadi",
    "Insiden ringan membuat kendaraan melambat. Petugas sudah berada di lokasi.",
    "sedang",
    "pending",
    2,
    0,
    25,
  ),
  r(
    "Bandung",
    "macet",
    "Antapani",
    "Laporan kepadatan belum kuat karena hanya satu pengguna yang mengonfirmasi.",
    "sedang",
    "pending",
    1,
    0,
    39,
  ),
  r(
    "Bandung",
    "banjir",
    "Cibiru",
    "Laporan genangan tidak sesuai kondisi terbaru menurut beberapa pengguna.",
    "sedang",
    "rejected",
    1,
    5,
    70,
  ),
  r(
    "Bandung",
    "macet",
    "Cimahi arah Bandung",
    "Laporan lama, banyak pengguna menandai tidak valid.",
    "buruk",
    "rejected",
    0,
    6,
    130,
  ),

  r(
    "Jakarta",
    "macet",
    "Semanggi",
    "Antrean panjang arah Cawang. Perjalanan lebih lambat dari kondisi normal.",
    "buruk",
    "verified",
    24,
    1,
    12,
  ),
  r(
    "Jakarta",
    "macet",
    "Kuningan",
    "Kepadatan tinggi di area perkantoran. Kendaraan bergerak pelan.",
    "buruk",
    "verified",
    21,
    1,
    19,
  ),
  r(
    "Jakarta",
    "macet",
    "Thamrin",
    "Arus padat karena pembatasan lajur dan volume kendaraan tinggi.",
    "sedang",
    "verified",
    14,
    0,
    31,
  ),
  r(
    "Jakarta",
    "macet",
    "TB Simatupang",
    "Kepadatan menuju Fatmawati. Waktu tempuh meningkat.",
    "sedang",
    "verified",
    12,
    0,
    48,
  ),
  r(
    "Jakarta",
    "macet",
    "Kelapa Gading",
    "Kendaraan padat di akses pusat belanja dan area permukiman.",
    "sedang",
    "verified",
    10,
    0,
    55,
  ),
  r(
    "Jakarta",
    "macet",
    "Pancoran",
    "Kepadatan di simpang utama dan akses jalan layang.",
    "buruk",
    "verified",
    17,
    1,
    63,
  ),
  r(
    "Jakarta",
    "banjir",
    "Kemang",
    "Genangan cukup tinggi di beberapa titik rendah. Motor disarankan memilih rute lain.",
    "buruk",
    "verified",
    19,
    2,
    71,
  ),
  r(
    "Jakarta",
    "banjir",
    "Pluit",
    "Genangan sedang setelah hujan. Kendaraan kecil masih bisa melintas perlahan.",
    "sedang",
    "verified",
    9,
    0,
    88,
  ),
  r(
    "Jakarta",
    "tutup",
    "Menteng",
    "Lajur kanan dibatasi sementara karena pekerjaan jalan.",
    "sedang",
    "pending",
    2,
    0,
    35,
  ),
  r(
    "Jakarta",
    "macet",
    "Pasar Minggu",
    "Laporan kepadatan belum cukup kuat untuk tampil di dashboard.",
    "sedang",
    "pending",
    1,
    0,
    43,
  ),
  r(
    "Jakarta",
    "banjir",
    "Cakung",
    "Laporan genangan ditolak karena tidak sesuai update pengguna lain.",
    "buruk",
    "rejected",
    0,
    7,
    95,
  ),
  r(
    "Jakarta",
    "kecelakaan",
    "Rawamangun",
    "Laporan insiden ditandai tidak valid oleh komunitas.",
    "sedang",
    "rejected",
    1,
    4,
    116,
  ),

  r(
    "Semarang",
    "banjir",
    "Kaligawe",
    "Genangan sedang di ruas rendah. Kendaraan berat masih bisa melintas.",
    "buruk",
    "verified",
    16,
    1,
    42,
  ),
  r(
    "Semarang",
    "macet",
    "Simpang Lima",
    "Kepadatan di pusat kota dan area parkir penuh.",
    "sedang",
    "verified",
    10,
    0,
    50,
  ),
  r(
    "Semarang",
    "banjir",
    "Banjir Kanal Barat",
    "Potensi luapan setelah hujan intensitas tinggi.",
    "buruk",
    "verified",
    13,
    1,
    79,
  ),
  r(
    "Semarang",
    "tutup",
    "Pandanaran",
    "Sebagian lajur ditutup sementara karena perbaikan drainase.",
    "sedang",
    "pending",
    2,
    0,
    66,
  ),
  r(
    "Semarang",
    "macet",
    "Tembalang",
    "Laporan macet belum tervalidasi cukup pengguna.",
    "sedang",
    "pending",
    1,
    0,
    28,
  ),
  r(
    "Semarang",
    "banjir",
    "Pedurungan",
    "Laporan genangan sudah ditandai tidak valid oleh komunitas.",
    "sedang",
    "rejected",
    1,
    4,
    121,
  ),

  r(
    "Yogyakarta",
    "macet",
    "Malioboro",
    "Arus wisatawan meningkat. Parkir sekitar kawasan mulai penuh.",
    "sedang",
    "verified",
    14,
    0,
    20,
  ),
  r(
    "Yogyakarta",
    "macet",
    "Kaliurang",
    "Kendaraan padat ke arah kampus dan kawasan kuliner.",
    "sedang",
    "verified",
    8,
    0,
    73,
  ),
  r(
    "Yogyakarta",
    "kecelakaan",
    "Ring Road Utara",
    "Laju kendaraan melambat karena penanganan insiden ringan.",
    "sedang",
    "pending",
    2,
    0,
    19,
  ),
  r(
    "Yogyakarta",
    "banjir",
    "Kotagede",
    "Laporan genangan ditolak karena tidak sesuai kondisi lapangan terbaru.",
    "sedang",
    "rejected",
    0,
    4,
    93,
  ),

  r(
    "Surabaya",
    "macet",
    "Basuki Rahmat",
    "Arus padat di kawasan perkantoran. Waktu tempuh bertambah sekitar 15 menit.",
    "sedang",
    "verified",
    12,
    0,
    29,
  ),
  r(
    "Surabaya",
    "tutup",
    "Ahmad Yani",
    "Satu lajur ditutup karena perbaikan jalan. Gunakan lajur lambat.",
    "sedang",
    "verified",
    11,
    1,
    44,
  ),
  r(
    "Surabaya",
    "macet",
    "Darmo",
    "Kepadatan meningkat setelah hujan ringan. Kendaraan bergerak pelan.",
    "sedang",
    "verified",
    9,
    0,
    51,
  ),
  r(
    "Surabaya",
    "banjir",
    "Mayjen Sungkono",
    "Genangan ringan setelah hujan. Lajur kiri lebih lambat.",
    "sedang",
    "pending",
    2,
    0,
    33,
  ),
  r(
    "Surabaya",
    "macet",
    "Kenjeran",
    "Laporan macet ditolak karena kondisi sudah kembali normal.",
    "sedang",
    "rejected",
    1,
    5,
    122,
  ),

  r(
    "Denpasar",
    "macet",
    "Bypass Ngurah Rai",
    "Antrean kendaraan menuju bandara. Berangkat lebih awal disarankan.",
    "buruk",
    "verified",
    17,
    0,
    62,
  ),
  r(
    "Denpasar",
    "macet",
    "Sunset Road",
    "Kepadatan sedang arah Legian. Banyak kendaraan wisata dan logistik.",
    "sedang",
    "verified",
    10,
    0,
    54,
  ),
  r(
    "Denpasar",
    "banjir",
    "Renon",
    "Genangan ringan setelah hujan. Kondisi masih bisa dilalui.",
    "sedang",
    "pending",
    1,
    0,
    42,
  ),
  r(
    "Denpasar",
    "macet",
    "Sanur",
    "Laporan kepadatan ditolak karena rute sudah lancar.",
    "sedang",
    "rejected",
    0,
    4,
    80,
  ),

  r(
    "Makassar",
    "macet",
    "AP Pettarani",
    "Kepadatan pada simpang utama. Laju kendaraan tersendat saat jam pulang kerja.",
    "buruk",
    "verified",
    15,
    1,
    38,
  ),
  r(
    "Makassar",
    "banjir",
    "Urip Sumoharjo",
    "Genangan sedang di beberapa titik setelah hujan. Pengendara motor perlu waspada.",
    "sedang",
    "verified",
    9,
    0,
    86,
  ),
  r(
    "Makassar",
    "macet",
    "Perintis Kemerdekaan",
    "Arus padat arah kampus dan bandara.",
    "sedang",
    "pending",
    1,
    0,
    40,
  ),
  r(
    "Makassar",
    "kecelakaan",
    "Panakkukang",
    "Laporan insiden ditolak karena tidak ditemukan hambatan terbaru.",
    "sedang",
    "rejected",
    0,
    4,
    99,
  ),

  r(
    "Medan",
    "macet",
    "Gatot Subroto",
    "Arus padat ke arah pusat kota. Banyak kendaraan berhenti di simpang.",
    "sedang",
    "verified",
    9,
    0,
    67,
  ),
  r(
    "Medan",
    "banjir",
    "Ring Road",
    "Genangan sedang setelah hujan deras. Kendaraan kecil melambat.",
    "sedang",
    "pending",
    2,
    0,
    81,
  ),
  r(
    "Medan",
    "macet",
    "Sisingamangaraja",
    "Laporan macet ditolak karena sudah tidak relevan.",
    "sedang",
    "rejected",
    1,
    4,
    140,
  ),

  r(
    "Palembang",
    "banjir",
    "Kolonel H. Burlian",
    "Genangan sedang di sisi kiri jalan. Perjalanan motor melambat.",
    "sedang",
    "verified",
    7,
    0,
    95,
  ),
  r(
    "Palembang",
    "macet",
    "Jembatan Ampera",
    "Kepadatan arah pusat kota saat volume kendaraan meningkat.",
    "sedang",
    "verified",
    8,
    0,
    44,
  ),
  r(
    "Palembang",
    "macet",
    "Sudirman",
    "Laporan kepadatan belum mendapat cukup persetujuan.",
    "sedang",
    "pending",
    1,
    0,
    72,
  ),

  r(
    "Pekanbaru",
    "macet",
    "Jenderal Sudirman",
    "Kepadatan sedang di area perkantoran dan pusat belanja.",
    "sedang",
    "verified",
    6,
    0,
    120,
  ),
  r(
    "Pekanbaru",
    "banjir",
    "HR Soebrantas",
    "Genangan ringan setelah hujan. Motor perlu waspada.",
    "sedang",
    "pending",
    2,
    0,
    68,
  ),

  r(
    "Malang",
    "macet",
    "Soekarno Hatta",
    "Kepadatan sekitar kampus dan pusat kuliner. Kendaraan bergerak lambat.",
    "sedang",
    "verified",
    8,
    0,
    36,
  ),
  r(
    "Malang",
    "macet",
    "Ijen",
    "Arus padat di area wisata dan kuliner.",
    "sedang",
    "verified",
    7,
    0,
    58,
  ),
  r(
    "Malang",
    "banjir",
    "Blimbing",
    "Laporan genangan belum tervalidasi komunitas.",
    "sedang",
    "pending",
    1,
    0,
    48,
  ),

  r(
    "Bekasi",
    "macet",
    "Ahmad Yani",
    "Kepadatan arah Summarecon dan pintu tol. Waktu tempuh meningkat.",
    "buruk",
    "verified",
    12,
    1,
    42,
  ),
  r(
    "Bekasi",
    "macet",
    "Kalimalang",
    "Arus padat menuju Jakarta. Kendaraan bergerak perlahan.",
    "buruk",
    "verified",
    14,
    0,
    55,
  ),
  r(
    "Bekasi",
    "banjir",
    "Pondok Gede",
    "Genangan ringan dilaporkan, menunggu konfirmasi pengguna lain.",
    "sedang",
    "pending",
    2,
    0,
    64,
  ),

  r(
    "Depok",
    "macet",
    "Margonda",
    "Kepadatan tinggi di sekitar kampus dan pusat belanja.",
    "buruk",
    "verified",
    11,
    0,
    18,
  ),
  r(
    "Depok",
    "macet",
    "Cimanggis",
    "Arus padat menuju akses tol dan kawasan permukiman.",
    "sedang",
    "verified",
    9,
    0,
    57,
  ),
  r(
    "Depok",
    "kecelakaan",
    "Sawangan",
    "Laporan insiden ringan belum mendapat konfirmasi cukup.",
    "sedang",
    "pending",
    1,
    0,
    74,
  ),

  r(
    "Bogor",
    "macet",
    "Baranangsiang",
    "Arus menuju terminal dan tol tersendat. Hindari jam sibuk.",
    "sedang",
    "verified",
    10,
    0,
    47,
  ),
  r(
    "Bogor",
    "banjir",
    "Tanah Sareal",
    "Genangan sedang setelah hujan. Pengendara motor disarankan waspada.",
    "sedang",
    "verified",
    8,
    0,
    88,
  ),
  r(
    "Bogor",
    "longsor",
    "Puncak",
    "Laporan longsor kecil belum tervalidasi komunitas.",
    "buruk",
    "pending",
    2,
    0,
    99,
  ),

  r(
    "Mataram",
    "macet",
    "Cakranegara",
    "Arus ramai lancar, hanya melambat di sekitar pusat belanja.",
    "baik",
    "verified",
    5,
    0,
    76,
  ),
  r(
    "Kupang",
    "macet",
    "El Tari",
    "Arus kendaraan relatif lancar. Hambatan hanya di simpang tertentu.",
    "baik",
    "verified",
    4,
    0,
    105,
  ),
  r(
    "Manado",
    "banjir",
    "Malalayang",
    "Genangan ringan di beberapa titik setelah hujan.",
    "sedang",
    "pending",
    1,
    0,
    85,
  ),
  r(
    "Jayapura",
    "macet",
    "Abepura",
    "Kepadatan sedang di akses utama permukiman dan kampus.",
    "sedang",
    "verified",
    6,
    0,
    112,
  ),
];

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
}

async function getDb(): Promise<SqlDatabase> {
  if (cachedDb) return cachedDb;
  if (loadingDb) return loadingDb;

  loadingDb = (async () => {
    ensureDataDir();
    const SQL = await initSqlJs({
      locateFile: (file: string) =>
        path.join(process.cwd(), "node_modules", "sql.js", "dist", file),
    });
    const fileBuffer = fs.existsSync(DB_FILE)
      ? fs.readFileSync(DB_FILE)
      : undefined;
    const db = fileBuffer ? new SQL.Database(fileBuffer) : new SQL.Database();
    initializeSchema(db);
    seedReports(db);
    normalizeVerifiedReportValidation(db);
    persistDb(db);
    cachedDb = db as SqlDatabase;
    return cachedDb;
  })();

  return loadingDb;
}

function tableColumns(db: SqlDatabase, table: string): string[] {
  try {
    const result = db.exec(`PRAGMA table_info(${table})`);
    if (!result?.[0]?.values) return [];
    const nameIndex = result[0].columns.indexOf("name");
    return result[0].values.map((row: unknown[]) => String(row[nameIndex]));
  } catch {
    return [];
  }
}

function hasTable(db: SqlDatabase, table: string): boolean {
  return !!queryOne<{ name: string }>(
    db,
    "SELECT name FROM sqlite_master WHERE type = 'table' AND name = ?",
    [table],
  );
}

function addColumnIfMissing(db: SqlDatabase, table: string, column: string, definition: string) {
  const columns = tableColumns(db, table);
  if (!columns.includes(column)) db.run(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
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
  return `${p}id, ${p}name, ${p}email, ${p}city, ${p}role, ${p}status, ${p}reputation, ${p}created_at, ${p}approved_at, ${p}city_changed_at`;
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

function initializeSchema(db: SqlDatabase) {
  db.run(`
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

  addColumnIfMissing(db, "reports", "district", "TEXT");
  addColumnIfMissing(db, "reports", "photo_url", "TEXT");
  addColumnIfMissing(db, "reports", "source", "TEXT NOT NULL DEFAULT 'community'");
  addColumnIfMissing(db, "reports", "auto_detected", "INTEGER NOT NULL DEFAULT 0");
  addColumnIfMissing(db, "reports", "user_id", "INTEGER");
  addColumnIfMissing(db, "reports", "validation_note", "TEXT");
  addColumnIfMissing(db, "reports", "moderated_at", "TEXT");
  addColumnIfMissing(db, "reports", "moderated_by", "INTEGER");
  addColumnIfMissing(db, "reports", "penalty_applied", "INTEGER NOT NULL DEFAULT 0");
  addColumnIfMissing(db, "users", "city", "TEXT");
  addColumnIfMissing(db, "warrior_news", "deleted_at", "TEXT");
  addColumnIfMissing(db, "report_votes", "user_id", "INTEGER");
  addColumnIfMissing(db, "users", "city_changed_at", "TEXT");

  const favoriteColumns = tableColumns(db, "favorite_cities");
  if (hasTable(db, "favorite_cities") && !favoriteColumns.includes("user_id")) {
    db.run("ALTER TABLE favorite_cities RENAME TO favorite_cities_old");
    db.run(`
      CREATE TABLE favorite_cities (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        city TEXT NOT NULL,
        province TEXT NOT NULL,
        added_at TEXT NOT NULL,
        UNIQUE(user_id, city)
      )
    `);
    db.run(`
      INSERT OR IGNORE INTO favorite_cities (user_id, city, province, added_at)
      SELECT 1, city, province, added_at FROM favorite_cities_old
    `);
    db.run("DROP TABLE favorite_cities_old");
  }

  db.run("UPDATE reports SET severity = 'baik' WHERE severity = 'rendah'");
  db.run("UPDATE reports SET severity = 'buruk' WHERE severity = 'tinggi'");
  db.run("UPDATE reports SET status = 'pending' WHERE status NOT IN ('pending', 'verified', 'rejected', 'resolved')");
  db.run("UPDATE reports SET source = 'community' WHERE source IS NULL OR source = ''");
  db.run("UPDATE reports SET auto_detected = 0 WHERE auto_detected IS NULL");

  seedUsers(db);
}

function seedUsers(db: SqlDatabase) {
  const now = new Date().toISOString();
  const seeds = [
    { name: "Superadmin JalaninAja", email: "superadmin@jalaninaja.local", password: "admin123", role: "superadmin" as UserRole, status: "active" as UserStatus, reputation: 100, city: "Jakarta" },
    { name: "Raka Warrior", email: "warrior@jalaninaja.local", password: "warrior123", role: "warrior" as UserRole, status: "active" as UserStatus, reputation: 72, city: "Bandung" },
    { name: "Traveler Demo", email: "traveler@jalaninaja.local", password: "traveler123", role: "traveler" as UserRole, status: "active" as UserStatus, reputation: 24, city: "Bandung" },
    { name: "Nadia Pratama", email: "nadia@jalaninaja.local", password: "demo123", role: "traveler" as UserRole, status: "active" as UserStatus, reputation: 34, city: "Jakarta" },
    { name: "Bima Setiawan", email: "bima@jalaninaja.local", password: "demo123", role: "traveler" as UserRole, status: "pending" as UserStatus, reputation: 0, city: "Surabaya" },
    { name: "Citra Laras", email: "citra@jalaninaja.local", password: "demo123", role: "traveler" as UserRole, status: "rejected" as UserStatus, reputation: 0, city: "Yogyakarta" },
    { name: "Dewa Warrior", email: "dewa@jalaninaja.local", password: "demo123", role: "warrior" as UserRole, status: "active" as UserStatus, reputation: 64, city: "Jakarta" },
    { name: "Maya Warrior", email: "maya@jalaninaja.local", password: "demo123", role: "warrior" as UserRole, status: "active" as UserStatus, reputation: 58, city: "Surabaya" },
    { name: "Tara Utami", email: "tara@jalaninaja.local", password: "demo123", role: "traveler" as UserRole, status: "pending" as UserStatus, reputation: 0, city: "Bandung" },
    { name: "Ilham Ramadhan", email: "ilham@jalaninaja.local", password: "demo123", role: "traveler" as UserRole, status: "active" as UserStatus, reputation: 18, city: "Semarang" },
    { name: "Salsa Wijaya", email: "salsa@jalaninaja.local", password: "demo123", role: "traveler" as UserRole, status: "active" as UserStatus, reputation: 28, city: "Denpasar" },
  ];

  seeds.forEach((seed) => {
    const existing = queryOne<{ id: number }>(db, "SELECT id FROM users WHERE LOWER(email) = LOWER(?)", [seed.email]);
    if (existing) {
      db.run("UPDATE users SET city = COALESCE(city, ?) WHERE id = ?", [seed.city, existing.id]);
      return;
    }
    db.run(
      "INSERT INTO users (name, email, city, password_hash, role, status, reputation, created_at, approved_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
      [seed.name, seed.email.toLowerCase(), seed.city, createPasswordHash(seed.password), seed.role, seed.status, seed.reputation, now, seed.status === "active" ? now : null],
    );
  });

  const hasApps = scalar<number>(db, "SELECT COUNT(*) AS count FROM warrior_applications") || 0;
  if (hasApps === 0) {
    const appUser = queryOne<{ id: number }>(db, "SELECT id FROM users WHERE email = ?", ["nadia@jalaninaja.local"]);
    if (appUser) db.run("INSERT INTO warrior_applications (user_id, reason, status, created_at) VALUES (?, ?, 'pending', ?)", [appUser.id, "Saya sering memantau rute Kuningan dan Semanggi saat pulang kerja.", now]);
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

function demoPhoto(type: ReportType, severity: ReportSeverity, index: number) {
  const color = severity === "baik" ? "#16a34a" : severity === "buruk" ? "#dc2626" : "#f59e0b";
  const label = type === "macet" ? "MACET" : type === "banjir" ? "BANJIR" : type === "kecelakaan" ? "INSIDEN" : type === "tutup" ? "DITUTUP" : "LONGSOR";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420"><defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#0f172a"/><stop offset="1" stop-color="${color}"/></linearGradient></defs><rect width="640" height="420" fill="url(#g)"/><rect x="36" y="36" width="568" height="348" rx="32" fill="rgba(255,255,255,.10)" stroke="rgba(255,255,255,.28)"/><circle cx="105" cy="105" r="32" fill="rgba(255,255,255,.22)"/><path d="M70 306 C160 230 220 260 305 206 C388 152 468 174 570 104 L570 348 L70 348 Z" fill="rgba(255,255,255,.18)"/><text x="56" y="220" fill="white" font-size="56" font-family="Arial" font-weight="700">${label}</text><text x="58" y="260" fill="rgba(255,255,255,.78)" font-size="24" font-family="Arial">Foto laporan demo #${index + 1}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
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

function normalizeVerifiedReportValidation(db: SqlDatabase) {
  const rows = queryAll<{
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

  rows.forEach((report) => {
    const genericNote = "Sudah ditinjau oleh Road Warrior kota terkait.";
    const validationNote = !report.validation_note?.trim() || report.validation_note.trim() === genericNote
      ? defaultValidationNote(report.type, report.source)
      : report.validation_note;
    const moderatedBy = report.source === "community" ? report.moderated_by ?? moderatorIdForCity(report.city) : report.moderated_by;
    db.run(
      "UPDATE reports SET validation_note = ?, moderated_at = ?, moderated_by = ? WHERE id = ?",
      [validationNote, verificationTimestampFromReportedAt(report.reported_at), moderatedBy ?? null, report.id],
    );
  });
}

function seedWarriorNews(db: SqlDatabase) {
  const count = scalar<number>(db, "SELECT COUNT(*) AS count FROM warrior_news") || 0;
  if (count > 0) return;
  const warrior = queryOne<{ id: number }>(db, "SELECT id FROM users WHERE role = 'warrior' ORDER BY id LIMIT 1");
  if (!warrior) return;
  const now = new Date().toISOString();
  const d13 = "2026-06-13T08:30:00.000Z";
  const d14 = "2026-06-14T06:45:00.000Z";
  const items: [string, string, string, string][] = [
    ["Bandung", "Pantauan Dago dan Pasteur", "Road Warrior melaporkan arus wisata mulai padat. Hindari jam pulang kerja jika menuju pusat kota.", d14],
    ["Jakarta", "Kuningan mulai padat", "Kepadatan naik di akses perkantoran. Gunakan rute alternatif bila menuju Semanggi.", d13],
    ["Surabaya", "Akses Ahmad Yani dipantau", "Satu lajur masih melambat karena pekerjaan jalan. Kurangi kecepatan di area penyempitan.", d13],
  ];
  items.forEach((item) => db.run("INSERT INTO warrior_news (user_id, city, title, body, created_at) VALUES (?, ?, ?, ?, ?)", [warrior.id, item[0], item[1], item[2], item[3]]));
}

function seedReports(db: SqlDatabase) {
  const count = scalar<number>(db, "SELECT COUNT(*) AS count FROM reports") || 0;
  if (count >= 60) return;
  if (count > 0) {
    db.run("DELETE FROM report_votes");
    db.run("DELETE FROM reports");
  }

  const statement = db.prepare(`
    INSERT INTO reports
    (city, type, location, district, description, severity, status, reported_at, upvotes, downvotes, latitude, longitude, photo_url, source, auto_detected, user_id, validation_note, moderated_at, moderated_by)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  SEED_REPORTS.forEach((report, index) => {
    const point = demoPoint(report.city, report.location, index);
    const userId = index % 7 === 0 ? 2 : index % 5 === 0 ? 3 : index % 11 === 0 ? 7 : null;
    const status = report.status || "verified";
    const spreadMinutesAgo = status === "verified" ? ((report.minutesAgo || 120) + (index % 42) * 60) : (report.minutesAgo || 120);
    const reportedAt = new Date(Date.now() - spreadMinutesAgo * 60 * 1000).toISOString();
    statement.run([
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
      report.photoUrl ?? demoPhoto(report.type, report.severity, index),
      "community",
      0,
      userId,
      status === "verified" ? defaultValidationNote(report.type) : null,
      status === "verified" ? verificationTimestampFromReportedAt(reportedAt) : null,
      status === "verified" ? moderatorIdForCity(report.city) : null,
    ]);
  });

  statement.free();
  db.run(`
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

function persistDb(db: SqlDatabase) {
  ensureDataDir();
  const data = db.export();
  fs.writeFileSync(DB_FILE, Buffer.from(data));
}

function scalar<T>(
  db: SqlDatabase,
  sql: string,
  params: unknown[] = [],
): T | null {
  const statement = db.prepare(sql);
  statement.bind(params);
  const value = statement.step()
    ? (statement.getAsObject() as Record<string, unknown>)
    : null;
  statement.free();
  if (!value) return null;
  return Object.values(value)[0] as T;
}

function queryAll<T>(
  db: SqlDatabase,
  sql: string,
  params: unknown[] = [],
): T[] {
  const statement = db.prepare(sql);
  statement.bind(params);
  const rows: T[] = [];
  while (statement.step()) rows.push(statement.getAsObject() as T);
  statement.free();
  return rows;
}

function queryOne<T>(
  db: SqlDatabase,
  sql: string,
  params: unknown[] = [],
): T | null {
  const rows = queryAll<T>(db, sql, params);
  return rows[0] || null;
}

export async function getActiveUserCount(): Promise<number> {
  const db = await getDb();
  return scalar<number>(db, "SELECT COUNT(*) AS count FROM users WHERE status = 'active'") || 0;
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
  const now = new Date();
  const buckets: Array<{ hour: string; count: number; rush_hour: number }> = [];
  for (let i = 47; i >= 0; i--) {
    const start = new Date(now.getTime() - i * 60 * 60 * 1000);
    start.setMinutes(0, 0, 0);
    const end = new Date(start.getTime() + 60 * 60 * 1000);
    const hour = start.toISOString();
    const h = start.getHours();
    const rush = h >= 6 && h <= 9 || h >= 16 && h <= 19 ? 1 : 0;
    const params: unknown[] = [start.toISOString(), end.toISOString()];
    let cityFilter = "";
    if (city) {
      cityFilter = " AND LOWER(city) LIKE LOWER(?)";
      params.push(`%${city}%`);
    }
    const count = scalar<number>(db, `SELECT COUNT(*) AS count FROM reports WHERE status = 'verified' AND type = 'macet' AND datetime(reported_at) >= datetime(?) AND datetime(reported_at) < datetime(?)${cityFilter}`, params) || 0;
    buckets.push({ hour, count, rush_hour: rush });
  }
  return buckets;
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
  const statement = db.prepare(
    `INSERT INTO reports (city, type, location, district, description, severity, status, reported_at, upvotes, downvotes, latitude, longitude, photo_url, source, auto_detected, user_id, validation_note, moderated_at, moderated_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  );
  statement.run([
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
  ]);
  statement.free();
  const id = scalar<number>(db, "SELECT last_insert_rowid() AS id") || 0;
  if (input.userId && source !== "weather_auto") {
    db.run("UPDATE users SET reputation = reputation + 3 WHERE id = ?", [input.userId]);
  }
  persistDb(db);
  const report = await getReportById(id);
  if (!report) throw new Error("Gagal membuat laporan");
  return report;
}

export async function ensureAutoWeatherReport(city: string, rain: number, probability = 0): Promise<Report | null> {
  if (rain < 3 && probability < 75) return null;
  const db = await getDb();
  const existing = queryOne<{ id: number }>(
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
  db.run(
    "UPDATE reports SET status = ?, location = ?, district = ?, latitude = ?, longitude = ?, validation_note = ?, moderated_at = ?, moderated_by = ? WHERE id = ?",
    [status, nextLocation, nextDistrict, nextLat, nextLon, cleanedNote, moderatedAt, reviewerId ?? null, id],
  );
  if (status === "verified" && report.user_id) db.run("UPDATE users SET reputation = reputation + 3 WHERE id = ?", [report.user_id]);
  if (status === "rejected" && report.user_id) db.run("UPDATE users SET reputation = MAX(0, reputation - 3) WHERE id = ?", [report.user_id]);
  if (reviewerId && (status === "verified" || status === "rejected")) db.run("UPDATE users SET reputation = reputation + 1 WHERE id = ?", [reviewerId]);
  persistDb(db);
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

  db.run(
    `UPDATE reports
     SET type = ?, location = ?, district = ?, description = ?, severity = ?, latitude = ?, longitude = ?, photo_url = ?
     WHERE id = ?`,
    [nextType, nextLocation, nextDistrict, nextDescription, nextSeverity, nextLat, nextLon, nextPhoto, id],
  );
  persistDb(db);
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
  db.run("DELETE FROM report_votes WHERE report_id = ?", [id]);
  db.run("DELETE FROM reports WHERE id = ?", [id]);
  persistDb(db);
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

  const previousVote = queryOne<{ vote: "up" | "down" }>(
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

  db.run(
    "INSERT INTO report_votes (report_id, voter_id, vote, voted_at, user_id) VALUES (?, ?, ?, ?, ?)",
    [id, safeVoterId, vote, new Date().toISOString(), userId ?? null],
  );
  db.run(
    vote === "up"
      ? "UPDATE reports SET upvotes = upvotes + 1 WHERE id = ?"
      : "UPDATE reports SET downvotes = downvotes + 1 WHERE id = ?",
    [id],
  );

  const updated = await getReportById(id);
  if (updated) {
    if (updated.user_id) {
      db.run(vote === "up" ? "UPDATE users SET reputation = reputation + 1 WHERE id = ?" : "UPDATE users SET reputation = MAX(0, reputation - 1) WHERE id = ?", [updated.user_id]);
    }
  }

  persistDb(db);
  return { report: await getReportById(id), alreadyVoted: false };
}

export async function registerUser(name: string, email: string, password: string, city: string): Promise<User> {
  const db = await getDb();
  const cleanEmail = email.trim().toLowerCase();
  const exists = queryOne<{ id: number }>(db, "SELECT id FROM users WHERE LOWER(email) = LOWER(?)", [cleanEmail]);
  if (exists) throw new Error("Email sudah terdaftar.");
  db.run(
    "INSERT INTO users (name, email, city, password_hash, role, status, reputation, created_at) VALUES (?, ?, ?, ?, 'traveler', 'pending', 0, ?)",
    [name.trim(), cleanEmail, city.trim(), createPasswordHash(password), new Date().toISOString()],
  );
  const id = scalar<number>(db, "SELECT last_insert_rowid() AS id") || 0;
  persistDb(db);
  const user = await getUserById(id);
  if (!user) throw new Error("Gagal membuat user.");
  return user;
}

export async function loginUser(email: string, password: string): Promise<{ user: User; token: string }> {
  const db = await getDb();
  const row = queryOne<User & { password_hash: string }>(
    db,
    `SELECT ${publicUserColumns()}, password_hash FROM users WHERE LOWER(email) = LOWER(?)`,
    [email.trim().toLowerCase()],
  );
  if (!row || !verifyPassword(password, row.password_hash)) throw new Error("Email atau password salah.");
  if (row.status === "pending") throw new Error("Akun belum aktif. Tunggu persetujuan superadmin.");
  if (row.status === "rejected") throw new Error("Pendaftaran akun ditolak.");
  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString();
  db.run("INSERT INTO sessions (user_id, token, created_at, expires_at) VALUES (?, ?, ?, ?)", [row.id, token, new Date().toISOString(), expiresAt]);
  persistDb(db);
  const user: User = {
    id: row.id,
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
  const user = queryOne<User>(
    db,
    `SELECT ${publicUserColumns("u")} FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token = ? AND datetime(s.expires_at) > datetime(?)`,
    [token, new Date().toISOString()],
  );
  return user?.status === "active" ? user : null;
}

export async function logoutToken(token: string): Promise<void> {
  const db = await getDb();
  db.run("DELETE FROM sessions WHERE token = ?", [token]);
  persistDb(db);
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
  db.run("UPDATE users SET status = ?, approved_at = ?, approved_by = ? WHERE id = ? AND role = 'traveler'", [status, new Date().toISOString(), reviewerId, userId]);
  persistDb(db);
  return getUserById(userId);
}

export async function promoteUserToWarrior(userId: number, reviewerId: number): Promise<User | null> {
  const db = await getDb();
  db.run("UPDATE users SET role = 'warrior', reputation = reputation + 20, approved_by = ? WHERE id = ? AND status = 'active'", [reviewerId, userId]);
  persistDb(db);
  return getUserById(userId);
}

export async function applyWarrior(userId: number, reason: string): Promise<WarriorApplication> {
  const db = await getDb();
  const existing = queryOne<WarriorApplication>(db, "SELECT id, user_id, '' AS name, '' AS email, reason, status, created_at, reviewed_at FROM warrior_applications WHERE user_id = ? AND status = 'pending'", [userId]);
  if (existing) return existing;
  db.run("INSERT INTO warrior_applications (user_id, reason, status, created_at) VALUES (?, ?, 'pending', ?)", [userId, reason.trim(), new Date().toISOString()]);
  const id = scalar<number>(db, "SELECT last_insert_rowid() AS id") || 0;
  persistDb(db);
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
  db.run("UPDATE warrior_applications SET status = ?, reviewed_at = ?, reviewed_by = ? WHERE id = ?", [status, new Date().toISOString(), reviewerId, id]);
  if (action === "approve") db.run("UPDATE users SET role = 'warrior', reputation = reputation + 20 WHERE id = ?", [app.user_id]);
  persistDb(db);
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
  const exists = queryOne<FavoriteCity>(
    db,
    "SELECT id, user_id, city, province, added_at FROM favorite_cities WHERE user_id = ? AND LOWER(city) = LOWER(?)",
    [userId, city],
  );
  if (exists) return null;
  db.run(
    "INSERT INTO favorite_cities (user_id, city, province, added_at) VALUES (?, ?, ?, ?)",
    [userId, city, province, new Date().toISOString()],
  );
  const favorite = queryOne<FavoriteCity>(
    db,
    "SELECT id, user_id, city, province, added_at FROM favorite_cities WHERE user_id = ? AND LOWER(city) = LOWER(?)",
    [userId, city],
  );
  persistDb(db);
  return favorite;
}

export async function removeFavorite(city: string, userId = 1): Promise<boolean> {
  const db = await getDb();
  const before = scalar<number>(db, "SELECT COUNT(*) AS count FROM favorite_cities WHERE user_id = ?", [userId]) || 0;
  db.run("DELETE FROM favorite_cities WHERE user_id = ? AND LOWER(city) = LOWER(?)", [userId, city]);
  const after = scalar<number>(db, "SELECT COUNT(*) AS count FROM favorite_cities WHERE user_id = ?", [userId]) || 0;
  persistDb(db);
  return after < before;
}

export async function addTravelPlan(userId: number, originCity: string, destinationCity: string, departureAt: string, note?: string): Promise<TravelPlan> {
  const db = await getDb();
  db.run(
    "INSERT INTO travel_plans (user_id, origin_city, destination_city, departure_at, note, created_at) VALUES (?, ?, ?, ?, ?, ?)",
    [userId, originCity, destinationCity, departureAt, note?.trim() || null, new Date().toISOString()],
  );
  const id = scalar<number>(db, "SELECT last_insert_rowid() AS id") || 0;
  persistDb(db);
  const plan = queryOne<TravelPlan>(db, "SELECT id, user_id, origin_city, destination_city, departure_at, note, created_at FROM travel_plans WHERE id = ?", [id]);
  if (!plan) throw new Error("Gagal membuat rencana perjalanan.");
  return plan;
}

export async function updateTravelPlan(userId: number, planId: number, originCity: string, destinationCity: string, departureAt: string, note?: string): Promise<TravelPlan | null> {
  const db = await getDb();
  db.run(
    "UPDATE travel_plans SET origin_city = ?, destination_city = ?, departure_at = ?, note = ? WHERE user_id = ? AND id = ?",
    [originCity, destinationCity, departureAt, note?.trim() || null, userId, planId],
  );
  persistDb(db);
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
  const before = scalar<number>(db, "SELECT COUNT(*) AS count FROM travel_plans WHERE user_id = ?", [userId]) || 0;
  db.run("DELETE FROM travel_plans WHERE user_id = ? AND id = ?", [userId, planId]);
  const after = scalar<number>(db, "SELECT COUNT(*) AS count FROM travel_plans WHERE user_id = ?", [userId]) || 0;
  persistDb(db);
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
    `SELECT n.id, n.user_id, n.city, n.title, n.body, n.created_at, n.deleted_at, u.name AS author_name FROM warrior_news n LEFT JOIN users u ON u.id = n.user_id WHERE ${filters.join(" AND ")} ORDER BY datetime(n.created_at) DESC LIMIT 10`,
    params,
  );
}

export async function listWarriorNewsByUser(userId: number, includeDeleted = true): Promise<WarriorNews[]> {
  const db = await getDb();
  const where = includeDeleted ? "WHERE n.user_id = ?" : "WHERE n.user_id = ? AND n.deleted_at IS NULL";
  return queryAll<WarriorNews>(
    db,
    `SELECT n.id, n.user_id, n.city, n.title, n.body, n.created_at, n.deleted_at, u.name AS author_name FROM warrior_news n LEFT JOIN users u ON u.id = n.user_id ${where} ORDER BY datetime(n.created_at) DESC`,
    [userId],
  );
}

export async function addWarriorNews(userId: number, city: string, title: string, body: string): Promise<WarriorNews | null> {
  const db = await getDb();
  db.run("INSERT INTO warrior_news (user_id, city, title, body, created_at) VALUES (?, ?, ?, ?, ?)", [userId, city.trim(), title.trim(), body.trim(), new Date().toISOString()]);
  const id = scalar<number>(db, "SELECT last_insert_rowid() AS id") || 0;
  persistDb(db);
  return getWarriorNewsById(id);
}

export async function getWarriorNewsById(id: number): Promise<WarriorNews | null> {
  const db = await getDb();
  return queryOne<WarriorNews>(db, "SELECT n.id, n.user_id, n.city, n.title, n.body, n.created_at, n.deleted_at, u.name AS author_name FROM warrior_news n LEFT JOIN users u ON u.id = n.user_id WHERE n.id = ?", [id]);
}

export async function updateWarriorNews(user: User, id: number, city: string, title: string, body: string): Promise<WarriorNews | null> {
  const db = await getDb();
  const item = await getWarriorNewsById(id);
  if (!item || item.deleted_at) return null;
  if (user.role !== "superadmin" && item.user_id !== user.id) throw new Error("FORBIDDEN");
  db.run("UPDATE warrior_news SET city = ?, title = ?, body = ? WHERE id = ?", [city.trim(), title.trim(), body.trim(), id]);
  persistDb(db);
  return getWarriorNewsById(id);
}

export async function deleteWarriorNews(user: User, id: number): Promise<boolean> {
  const db = await getDb();
  const item = await getWarriorNewsById(id);
  if (!item || item.deleted_at) return false;
  if (user.role !== "superadmin" && item.user_id !== user.id) throw new Error("FORBIDDEN");
  db.run("UPDATE warrior_news SET deleted_at = ? WHERE id = ?", [new Date().toISOString(), id]);
  persistDb(db);
  return true;
}

export async function updateUserProfile(userId: number, name: string, email: string, city: string): Promise<User | null> {
  const db = await getDb();
  const cleanEmail = email.trim().toLowerCase();
  const duplicate = queryOne<{ id: number }>(db, "SELECT id FROM users WHERE LOWER(email) = LOWER(?) AND id != ?", [cleanEmail, userId]);
  if (duplicate) throw new Error("Email sudah digunakan akun lain.");
  db.run("UPDATE users SET name = ?, email = ?, city = ? WHERE id = ?", [name.trim(), cleanEmail, city.trim(), userId]);
  persistDb(db);
  return getUserById(userId);
}

export async function deleteUserByAdmin(userId: number): Promise<User | null> {
  const db = await getDb();
  db.run("UPDATE users SET status = 'deleted' WHERE id = ? AND role != 'superadmin'", [userId]);
  db.run("DELETE FROM sessions WHERE user_id = ?", [userId]);
  persistDb(db);
  return getUserById(userId);
}

export async function getWarriorCities(userId: number): Promise<WarriorCity[]> {
  const db = await getDb();
  const rows = queryAll<WarriorCity>(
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
  const count = scalar<number>(db, "SELECT COUNT(*) AS count FROM warrior_cities WHERE user_id = ?", [userId]) || 0;
  const exists = queryOne<WarriorCity>(db, "SELECT id, user_id, city, province, added_at FROM warrior_cities WHERE user_id = ? AND LOWER(city) = LOWER(?)", [userId, city]);
  if (exists) return exists;
  if (count >= 3) throw new Error("Road Warrior maksimal memiliki 3 kota tugas.");
  db.run("INSERT INTO warrior_cities (user_id, city, province, added_at) VALUES (?, ?, ?, ?)", [userId, city.trim(), province.trim() || "Indonesia", new Date().toISOString()]);
  if (count === 0) db.run("UPDATE users SET city = ? WHERE id = ?", [city.trim(), userId]);
  persistDb(db);
  const row = queryOne<WarriorCity>(db, "SELECT id, user_id, city, province, added_at FROM warrior_cities WHERE user_id = ? AND LOWER(city) = LOWER(?)", [userId, city]);
  if (!row) throw new Error("Gagal menyimpan kota tugas.");
  return row;
}

export async function removeWarriorCity(userId: number, city: string): Promise<boolean> {
  const db = await getDb();
  const before = scalar<number>(db, "SELECT COUNT(*) AS count FROM warrior_cities WHERE user_id = ?", [userId]) || 0;
  db.run("DELETE FROM warrior_cities WHERE user_id = ? AND LOWER(city) = LOWER(?)", [userId, city.trim()]);
  const after = scalar<number>(db, "SELECT COUNT(*) AS count FROM warrior_cities WHERE user_id = ?", [userId]) || 0;
  const first = queryOne<WarriorCity>(db, "SELECT id, user_id, city, province, added_at FROM warrior_cities WHERE user_id = ? ORDER BY datetime(added_at) ASC LIMIT 1", [userId]);
  if (first) db.run("UPDATE users SET city = ? WHERE id = ?", [first.city, userId]);
  persistDb(db);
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
  const warriorApplications = queryAll<WarriorApplication>(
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
  db.run("UPDATE users SET city = ?, city_changed_at = ? WHERE id = ?", [newCity, new Date().toISOString(), userId]);
  persistDb(db);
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
  db.run(
    "UPDATE users SET role = 'warrior', reputation = reputation + 20 WHERE id = ?",
    [userId]
  );
  // Auto-close any pending warrior application
  db.run(
    "UPDATE warrior_applications SET status = 'approved', reviewed_at = ?, reviewed_by = ? WHERE user_id = ? AND status = 'pending'",
    [new Date().toISOString(), adminId, userId]
  );
  persistDb(db);
  const updated = await getUserById(userId);
  return { success: true, user: updated ?? undefined };
}
