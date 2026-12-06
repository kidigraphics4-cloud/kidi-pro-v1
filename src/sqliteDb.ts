import { DatabaseSync, type SQLInputValue } from "node:sqlite";

export interface SqliteRunResult {
  lastID: number;
  changes: number;
}

export interface SqliteDatabase {
  exec(sql: string): Promise<void>;
  get<T = any>(sql: string, params?: unknown[]): Promise<T | undefined>;
  all<T = any>(sql: string, params?: unknown[]): Promise<T[]>;
  run(sql: string, params?: unknown[]): Promise<SqliteRunResult>;
  close(): Promise<void>;
}

function normalizeParam(value: unknown): SQLInputValue {
  if (value === undefined || value === null) return null;
  if (typeof value === "boolean") return value ? 1 : 0;
  return value as SQLInputValue;
}

function normalizeParams(params?: unknown[]): SQLInputValue[] {
  if (!params || params.length === 0) return [];
  return params.map(normalizeParam);
}

/**
 * Lightweight async-compatible SQLite wrapper backed by Node's built-in
 * `node:sqlite` (`DatabaseSync`), avoiding native `sqlite3` addon GLIBC mismatches.
 */
export function openSqliteDatabase(filename: string): SqliteDatabase {
  const raw = new DatabaseSync(filename);

  return {
    async exec(sql: string) {
      raw.exec(sql);
    },
    async get<T = any>(sql: string, params?: unknown[]) {
      const stmt = raw.prepare(sql);
      const row = stmt.get(...normalizeParams(params));
      return row ? ({ ...row } as T) : undefined;
    },
    async all<T = any>(sql: string, params?: unknown[]) {
      const stmt = raw.prepare(sql);
      const rows = stmt.all(...normalizeParams(params));
      return rows.map((row) => ({ ...row }) as T);
    },
    async run(sql: string, params?: unknown[]) {
      const stmt = raw.prepare(sql);
      const result = stmt.run(...normalizeParams(params));
      return {
        lastID: Number(result.lastInsertRowid),
        changes: Number(result.changes),
      };
    },
    async close() {
      raw.close();
    },
  };
}
