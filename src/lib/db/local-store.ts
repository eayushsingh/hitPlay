import fs from "fs";
import path from "path";
import { createInitialSeedData } from "@/lib/db/seed-data";
import type { HitrideDatabase } from "@/types/domain";

const DATA_DIR = path.join(process.cwd(), ".hitride-data");
const DB_FILE = path.join(DATA_DIR, "db.json");

function ensureDbFile(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const initial = createInitialSeedData();
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), "utf8");
  }
}

export function readDb(): HitrideDatabase {
  ensureDbFile();
  const raw = fs.readFileSync(DB_FILE, "utf8");
  return JSON.parse(raw) as HitrideDatabase;
}

export function writeDb(data: HitrideDatabase): void {
  ensureDbFile();
  const tmpFile = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(data, null, 2), "utf8");
  fs.renameSync(tmpFile, DB_FILE);
}

export function updateDb<T>(updater: (db: HitrideDatabase) => T): T {
  const db = readDb();
  const result = updater(db);
  writeDb(db);
  return result;
}
