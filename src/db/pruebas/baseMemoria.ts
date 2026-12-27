import { DatabaseSync } from 'node:sqlite';
import type { SQLiteDatabase } from 'expo-sqlite';

import { MIGRACIONES } from '../schema';

/**
 * SQLite real en memoria (node:sqlite) con la misma interfaz asíncrona que usa expo-sqlite.
 * Solo para las pruebas (jest): nunca se importa desde la app. Con `migrar = false` queda vacía, como una
 * instalación limpia.
 */
export function baseEnMemoria(migrar = true): SQLiteDatabase {
  const d = new DatabaseSync(':memory:');
  d.exec('PRAGMA foreign_keys = ON');
  if (migrar) for (const m of MIGRACIONES) d.exec(m);
  const db = {
    execAsync: async (sql: string) => d.exec(sql),
    getAllAsync: async (sql: string, ...p: unknown[]) => d.prepare(sql).all(...(p as never[])),
    getFirstAsync: async (sql: string, ...p: unknown[]) => d.prepare(sql).get(...(p as never[])) ?? null,
    runAsync: async (sql: string, ...p: unknown[]) => {
      const r = d.prepare(sql).run(...(p as never[]));
      return { lastInsertRowId: Number(r.lastInsertRowid), changes: Number(r.changes) };
    },
    withTransactionAsync: async (fn: () => Promise<void>) => {
      d.exec('BEGIN');
      try {
        await fn();
        d.exec('COMMIT');
      } catch (e) {
        d.exec('ROLLBACK');
        throw e;
      }
    },
  };
  return db as unknown as SQLiteDatabase;
}

