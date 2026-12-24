import fs from "fs";
import os from "os";
import path from "path";
import { createInitialSeedData } from "@/lib/db/seed-data";
import type { HitrideDatabase } from "@/types/domain";

const globalForDb = globalThis as unknown as {
  __hitrideDb?: HitrideDatabase;
};

function resolveDbFile(): string {
  // Vercel and serverless runtimes mount process.cwd() as read-only; /tmp is writable.
  const baseDir =
    process.env.VERCEL === "1" || process.env.AWS_LAMBDA_FUNCTION_NAME
      ? os.tmpdir()
      : process.cwd();
  return path.join(baseDir, ".hitride-data", "db.json");
}

function ensureDbFile(): string | null {
  const dbFile = resolveDbFile();
  const dataDir = path.dirname(dbFile);
  try {
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    if (!fs.existsSync(dbFile)) {
      const initial = globalForDb.__hitrideDb || createInitialSeedData();
      fs.writeFileSync(dbFile, JSON.stringify(initial, null, 2), "utf8");
    }
    return dbFile;
  } catch {
    return null;
  }
}

export function readDb(): HitrideDatabase {
  const dbFile = ensureDbFile();
  if (dbFile) {
    try {
      const raw = fs.readFileSync(dbFile, "utf8");
      const parsed = JSON.parse(raw) as HitrideDatabase;
      globalForDb.__hitrideDb = parsed;
      return parsed;
    } catch {
      // Fall through to in-memory seed
    }
  }
  if (!globalForDb.__hitrideDb) {
    globalForDb.__hitrideDb = createInitialSeedData();
  }
  return globalForDb.__hitrideDb;
}

export function writeDb(data: HitrideDatabase): void {
  globalForDb.__hitrideDb = data;
  const dbFile = ensureDbFile();
  if (!dbFile) return;
  try {
    const tmpFile = `${dbFile}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(data, null, 2), "utf8");
    fs.renameSync(tmpFile, dbFile);
  } catch {
    // Keep in-memory state if filesystem is unavailable
  }
}

export function updateDb<T>(updater: (db: HitrideDatabase) => T): T {
  const db = readDb();
  const result = updater(db);
  writeDb(db);
  return result;
}
